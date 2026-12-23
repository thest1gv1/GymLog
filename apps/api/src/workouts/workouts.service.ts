import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { and, DrizzleQueryError, eq, inArray, isNull, max } from 'drizzle-orm';
import { DatabaseError } from 'pg';
import { DEV_USER_ID } from '../config/development.js';
import { workouts } from '../database/schema/workouts.js';
import { workoutExercises } from '../database/schema/workout-exercises.js';
import { workoutSets } from '../database/schema/workout-sets.js';
import type { relations } from '../database/relations.js';

@Injectable()
export class WorkoutsService {
  constructor(
    @InjectDrizzle() private readonly db: NodePgDatabase<typeof relations>,
  ) {}

  async findActiveWorkout(): Promise<typeof workouts.$inferSelect | undefined> {
    const [workout] = await this.db
      .select()
      .from(workouts)
      .where(
        and(
          eq(workouts.userId, DEV_USER_ID),
          inArray(workouts.status, ['in_progress', 'paused']),
        ),
      )
      .limit(1);

    return workout;
  }

  async findWorkoutById(id: string) {
    return this.db.query.workouts.findFirst({
      where: {
        id: { eq: id },
        userId: DEV_USER_ID,
        deletedAt: { isNull: true },
      },
      with: {
        exercises: {
          orderBy: {
            position: 'asc',
          },
          with: {
            sets: {
              orderBy: {
                position: 'asc',
              },
            },
          },
        },
      },
    });
  }

  async addExercise(workoutId: string) {
    return this.db.transaction(async (tx) => {
      const [workout] = await tx
        .select({ status: workouts.status })
        .from(workouts)
        .where(
          and(
            eq(workouts.id, workoutId),
            eq(workouts.userId, DEV_USER_ID),
            isNull(workouts.deletedAt),
          ),
        )
        .for('update');

      if (!workout) {
        throw new NotFoundException('Workout not found');
      }

      if (workout.status !== 'in_progress' && workout.status !== 'paused') {
        throw new ConflictException('Workout is not active');
      }

      const [result] = await tx
        .select({
          maxPosition: max(workoutExercises.position),
        })
        .from(workoutExercises)
        .where(eq(workoutExercises.workoutId, workoutId));

      const nextPosition = (result.maxPosition ?? 0) + 1;

      const [exercise] = await tx
        .insert(workoutExercises)
        .values({
          workoutId,
          position: nextPosition,
        })
        .returning();

      const [set] = await tx
        .insert(workoutSets)
        .values({
          workoutExerciseId: exercise.id,
          position: 1,
        })
        .returning();

      return { ...exercise, sets: [set] };
    });
  }

  async startWorkout() {
    const activeWorkout = await this.findActiveWorkout();

    if (activeWorkout) {
      return activeWorkout;
    }
    try {
      return await this.db.transaction(async (tx) => {
        const [workout] = await tx
          .insert(workouts)
          .values({ userId: DEV_USER_ID })
          .returning();

        const [exercise] = await tx
          .insert(workoutExercises)
          .values({
            workoutId: workout.id,
            position: 1,
          })
          .returning();

        await tx.insert(workoutSets).values({
          workoutExerciseId: exercise.id,

          position: 1,
        });

        return workout;
      });
    } catch (error) {
      const cause = error instanceof DrizzleQueryError ? error.cause : error;

      if (
        cause instanceof DatabaseError &&
        cause.code === '23505' &&
        cause.constraint === 'workouts_one_unfinished_per_user_idx'
      ) {
        const existingWorkout = await this.findActiveWorkout();

        if (existingWorkout) {
          return existingWorkout;
        }
      }

      throw error;
    }
  }
}
