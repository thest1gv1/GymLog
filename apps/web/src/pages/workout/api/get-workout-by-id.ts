import type { WorkoutDetails } from "./types";

export async function getWorkoutById(
  id: string,
): Promise<WorkoutDetails | null> {
  const response = await fetch(`/api/workouts/${id}`);

  if (response.status === 404) return null;

  if (!response.ok) {
    throw new Error(
      `Не удалось загрузить тренировку (HTTP ${response.status})`,
    );
  }

  return (await response.json()) as WorkoutDetails;
}
