import type { ActiveWorkout } from "./types";

export async function getActiveWorkout(): Promise<ActiveWorkout | null> {
  const response = await fetch("/api/workouts/active");

  if (response.status === 404) return null;

  if (!response.ok) {
    throw new Error(
      `Не удалось проверить активную тренировку (HTTP ${response.status})`,
    );
  }

  return (await response.json()) as ActiveWorkout;
}
