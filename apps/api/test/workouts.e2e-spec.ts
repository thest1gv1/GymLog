import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { drizzle } from 'drizzle-orm/node-postgres';
import { migrate } from 'drizzle-orm/node-postgres/migrator';
import { randomUUID } from 'node:crypto';
import { resolve } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { Pool } from 'pg';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { DEV_USER_ID } from '../src/config/development.js';
import { WorkoutsService } from '../src/workouts/workouts.service.js';

const databaseUrl = process.env.WORKOUTS_E2E_DATABASE_URL;

describe.skipIf(!databaseUrl)('Workouts (e2e)', () => {
  const schema = `workouts_e2e_${randomUUID().replaceAll('-', '')}`;
  let admin: Pool | undefined;
  let database: Pool | undefined;
  let app: INestApplication<App> | undefined;

  beforeAll(async () => {
    if (!databaseUrl) throw new Error('Set WORKOUTS_E2E_DATABASE_URL');

    admin = new Pool({ connectionString: databaseUrl });
    await admin.query(`CREATE SCHEMA "${schema}"`);

    const isolatedUrl = new URL(databaseUrl);
    isolatedUrl.searchParams.set('options', `-c search_path=${schema}`);
    database = new Pool({ connectionString: isolatedUrl.href });
    await migrate(drizzle({ client: database }), {
      migrationsFolder: resolve(import.meta.dirname, '../drizzle'),
      migrationsSchema: schema,
    });
    await database.query('INSERT INTO users (id) VALUES ($1)', [DEV_USER_ID]);

    vi.stubEnv('DATABASE_URL', isolatedUrl.href);
    const { AppModule } = await import('../src/app.module.js');
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = moduleRef.createNestApplication<INestApplication<App>>({
      logger: false,
    });
    await app.listen(0, '127.0.0.1');
  }, 15_000);

  beforeEach(async () => {
    await database?.query(`DELETE FROM "${schema}".workouts`);
  });

  afterAll(async () => {
    try {
      await app?.close();
    } finally {
      vi.unstubAllEnvs();
      try {
        await database?.end();
        await admin?.query(`DROP SCHEMA IF EXISTS "${schema}" CASCADE`);
      } finally {
        await admin?.end();
      }
    }
  });

  it('returns 404 without creating a workout when none is active', async () => {
    if (!app || !database) throw new Error('Test app was not initialized');

    await request(app.getHttpServer()).get('/workouts/active').expect(404);

    const { rows } = await database.query('SELECT id FROM workouts');
    expect(rows).toEqual([]);
  });

  it.each(['in_progress', 'paused'])(
    'returns the %s workout',
    async (status) => {
      if (!app || !database) throw new Error('Test app was not initialized');

      const title = 'Силовая тренировка';
      const { rows } = await database.query<{ id: string }>(
        'INSERT INTO workouts (user_id, status, title) VALUES ($1, $2, $3) RETURNING id',
        [DEV_USER_ID, status, title],
      );
      const response = await request(app.getHttpServer())
        .get('/workouts/active')
        .expect(200);
      expect(response.body).toMatchObject({
        id: rows[0].id,
        userId: DEV_USER_ID,
        title,
        status,
      });
    },
  );

  it('returns the same workout for two concurrent starts', async () => {
    if (!app || !database) throw new Error('Test app was not initialized');

    const gate = await database.connect();
    const client = request(app.getHttpServer());
    const start = () => client.post('/workouts/start').timeout(8_000);

    let pending: Promise<PromiseSettledResult<request.Response>[]> | undefined;
    try {
      await gate.query('BEGIN');
      // Allow both searches to finish, but hold both INSERTs at the table lock.
      await gate.query('LOCK TABLE workouts IN SHARE MODE');
      pending = Promise.allSettled([start(), start()]);
      await waitForWorkoutInserts(database);
    } finally {
      try {
        await gate.query('ROLLBACK');
      } finally {
        gate.release();
        await pending;
      }
    }

    const { rows } = await database.query(`
      SELECT
        (SELECT count(*)::int FROM workouts) AS workouts,
        (SELECT count(*)::int FROM workout_exercises) AS exercises,
        (SELECT count(*)::int FROM workout_sets) AS sets
    `);
    expect(rows).toEqual([{ workouts: 1, exercises: 1, sets: 1 }]);

    const [first, second] = (await pending).map((response) => {
      if (response.status === 'rejected') throw response.reason;
      return response.value;
    });
    expect([first.status, second.status]).toEqual([201, 201]);
    expect(first.body).toMatchObject({ id: expect.any(String) });
    expect(second.body).toMatchObject({ id: first.body.id });
  }, 12_000);

  it.each(['in_progress', 'paused'])(
    'adds exercises with unique positions and a first set to a %s workout',
    async (status) => {
      if (!app || !database) throw new Error('Test app was not initialized');

      const service = app.get(WorkoutsService);
      const workout = await service.startWorkout();
      await database.query('UPDATE workouts SET status = $1 WHERE id = $2', [
        status,
        workout.id,
      ]);

      const client = request(app.getHttpServer());
      const path = `/workouts/${workout.id}/exercises`;
      const responses = await Promise.all([
        client.post(path).expect(201),
        client.post(path).expect(201),
      ]);

      expect(responses.map((response) => response.body.position)).toEqual(
        expect.arrayContaining([2, 3]),
      );
      for (const { body } of responses) {
        expect(body).toMatchObject({
          id: expect.any(String),
          workoutId: workout.id,
          sets: [
            { workoutExerciseId: body.id, position: 1, weight: 0, reps: 1 },
          ],
        });
      }

      const details = await service.findWorkoutById(workout.id);
      expect(details?.exercises.map((exercise) => exercise.position)).toEqual([
        1, 2, 3,
      ]);
      expect(
        details?.exercises.map((exercise) => exercise.sets.length),
      ).toEqual([1, 1, 1]);
    },
  );

  it('rejects adding exercises to missing, deleted, foreign or inactive workouts', async () => {
    if (!app || !database) throw new Error('Test app was not initialized');

    const service = app.get(WorkoutsService);
    const otherUserId = randomUUID();
    await database.query('INSERT INTO users (id) VALUES ($1)', [otherUserId]);
    const { rows } = await database.query<{ id: string }>(
      'INSERT INTO workouts (user_id, status) VALUES ($1, $2) RETURNING id',
      [otherUserId, 'in_progress'],
    );

    const client = request(app.getHttpServer());
    const addExercise = (id: string) =>
      client.post(`/workouts/${id}/exercises`);

    await addExercise('invalid').expect(400);
    await addExercise(randomUUID()).expect(404);
    await addExercise(rows[0].id).expect(404);

    const workout = await service.startWorkout();
    await database.query('UPDATE workouts SET status = $1 WHERE id = $2', [
      'completed',
      workout.id,
    ]);
    await addExercise(workout.id).expect(409);

    await database.query(
      'UPDATE workouts SET deleted_at = now() WHERE id = $1',
      [workout.id],
    );
    await addExercise(workout.id).expect(404);

    const counts = await database.query(
      'SELECT count(*)::int AS exercises FROM workout_exercises',
    );
    expect(counts.rows).toEqual([{ exercises: 1 }]);
  });
});

async function waitForWorkoutInserts(database: Pool) {
  const deadline = Date.now() + 4_000;

  while (Date.now() < deadline) {
    const { rows } = await database.query<{ waiting: number }>(`
      SELECT count(*)::int AS waiting
      FROM pg_locks
      WHERE relation = 'workouts'::regclass
        AND mode = 'RowExclusiveLock'
        AND NOT granted
    `);

    if (rows[0].waiting === 2) return;
    await delay(25);
  }

  throw new Error('Timed out waiting for both workout inserts');
}
