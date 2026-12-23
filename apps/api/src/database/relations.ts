import * as schema from './schema/index.js';
import { defineRelations } from 'drizzle-orm';

export const relations = defineRelations(schema, (r) => ({
  workouts: {
    exercises: r.many.workoutExercises({
      from: r.workouts.id,
      to: r.workoutExercises.workoutId,
    }),
  },
  workoutExercises: {
    sets: r.many.workoutSets({
      from: r.workoutExercises.id,
      to: r.workoutSets.workoutExerciseId,
    }),
  },
}));

// - workouts → workoutExercises
// - workoutExercises → workoutSets
