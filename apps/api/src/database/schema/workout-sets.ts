import { sql } from 'drizzle-orm';
import {
  check,
  integer,
  numeric,
  pgTable,
  timestamp,
  uniqueIndex,
  uuid,
} from 'drizzle-orm/pg-core';
import { workoutExercises } from './workout-exercises.js';

export const workoutSets = pgTable(
  'workout_sets',
  {
    id: uuid('id')
      .primaryKey()
      .default(sql`uuidv7()`),
    workoutExerciseId: uuid('workout_exercise_id')
      .notNull()
      .references(() => workoutExercises.id, { onDelete: 'cascade' }),
    weight: numeric('weight', { precision: 6, scale: 2, mode: 'number' })
      .notNull()
      .default(0),
    reps: integer('reps').notNull().default(1),
    position: integer('position').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    uniqueIndex('workout_sets_exercise_position_idx').on(
      table.workoutExerciseId,
      table.position,
    ),
    check(
      'workout_sets_weight_range',
      sql`${table.weight} between 0 and 9999.99`,
    ),
    check('workout_sets_reps_range', sql`${table.reps} between 1 and 999`),
    check('workout_sets_position_positive', sql`${table.position} >= 1`),
  ],
);
