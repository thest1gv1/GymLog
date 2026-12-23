export type WorkoutSet = {
  id: string;
  workoutExerciseId: string;
  weight: number;
  reps: number;
  position: number;
  createdAt: string;
  updatedAt: string;
};

export type WorkoutExercise = {
  id: string;
  workoutId: string;
  name: string | null;
  position: number;
  createdAt: string;
  updatedAt: string;
  sets: WorkoutSet[];
};

export type WorkoutDetails = {
  id: string;
  userId: string;
  title: string;
  status: "in_progress" | "paused" | "completed" | "cancelled";
  startedAt: string;
  pausedAt: string | null;
  pausedDurationSeconds: number;
  completedAt: string | null;
  cancelledAt: string | null;
  deletedAt: string | null;
  createdAt: string;
  updatedAt: string;
  exercises: WorkoutExercise[];
};
