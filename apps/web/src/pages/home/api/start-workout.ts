import type { ActiveWorkout } from "./types";

export async function startWorkout(): Promise<ActiveWorkout> {
  const response = await fetch("/api/workouts/start", {
    method: "POST",
  });

  if (!response.ok) {
    throw new Error(
      `Не удалось начать тренировку (HTTP ${response.status})`,
    );
  }

  return (await response.json()) as ActiveWorkout;
}
