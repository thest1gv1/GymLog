import { sql } from 'drizzle-orm';
import {
  integer,
  pgEnum,
  pgTable,
  timestamp,
  uniqueIndex,
  uuid,
  varchar,
} from 'drizzle-orm/pg-core';
import { users } from './users.js';

export const workoutStatus = pgEnum('workout_status', [
  'in_progress',
  'paused',
  'completed',
  'cancelled',
]);

export const workouts = pgTable(
  'workouts',
  {
    id: uuid('id')
      .primaryKey()
      .default(sql`uuidv7()`),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id),
    title: varchar('title', { length: 100 })
      .notNull()
      .default('Новая тренировка'),
    status: workoutStatus('status').notNull().default('in_progress'),
    startedAt: timestamp('started_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
    pausedAt: timestamp('paused_at', { withTimezone: true }),
    pausedDurationSeconds: integer('paused_duration_seconds')
      .notNull()
      .default(0),
    completedAt: timestamp('completed_at', { withTimezone: true }),
    cancelledAt: timestamp('cancelled_at', { withTimezone: true }),
    deletedAt: timestamp('deleted_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    uniqueIndex('workouts_one_unfinished_per_user_idx')
      .on(table.userId)
      .where(sql`${table.status} in ('in_progress', 'paused')`),
  ],
);
