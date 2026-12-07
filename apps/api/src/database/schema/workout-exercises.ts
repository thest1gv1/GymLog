import { sql } from 'drizzle-orm';
import {
  check,
  integer,
  pgTable,
  timestamp,
  uniqueIndex,
  uuid,
  varchar,
} from 'drizzle-orm/pg-core';
import { workouts } from './workouts.js';

export const workoutExercises = pgTable(
  'workout_exercises',
  {
    id: uuid('id')
      .primaryKey()
      .default(sql`uuidv7()`),
    workoutId: uuid('workout_id')
      .notNull()
      .references(() => workouts.id, { onDelete: 'cascade' }),
    name: varchar('name', { length: 100 }),
    position: integer('position').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    uniqueIndex('workout_exercises_workout_position_idx').on(
      table.workoutId,
      table.position,
    ),
    check('workout_exercises_position_positive', sql`${table.position} >= 1`),
  ],
);
