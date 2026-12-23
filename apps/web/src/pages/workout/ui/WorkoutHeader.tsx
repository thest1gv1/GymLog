import Pencil from "@gravity-ui/icons/Pencil";
import Stopwatch from "@gravity-ui/icons/Stopwatch";
import { Button, Card } from "@heroui/react";
import { useEffect, useState } from "react";
import type { WorkoutDetails } from "../api/types";

type WorkoutHeaderProps = {
  workout: WorkoutDetails;
};

export function WorkoutHeader({ workout }: WorkoutHeaderProps) {
  const [now, setNow] = useState(Date.now);

  useEffect(() => {
    if (workout.status !== "in_progress") return;
    const interval = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(interval);
  }, [workout.status]);

  const stoppedAt =
    workout.completedAt ??
    workout.cancelledAt ??
    (workout.status === "paused" ? workout.pausedAt : null);
  const end = stoppedAt ? Date.parse(stoppedAt) : now;
  const elapsed = Math.max(
    0,
    Math.floor((end - Date.parse(workout.startedAt)) / 1000) -
      workout.pausedDurationSeconds,
  );
  const hours = Math.floor(elapsed / 3600);
  const minutes = (Math.floor(elapsed / 60) % 60).toString().padStart(2, "0");
  const seconds = (elapsed % 60).toString().padStart(2, "0");
  const time =
    hours > 0 ? `${hours}:${minutes}:${seconds}` : `${minutes}:${seconds}`;

  return (
    <header className="flex flex-col gap-5">
      <div className="flex min-h-11 items-center justify-between gap-2">
        <h1 className="min-w-0 text-2xl leading-tight font-bold wrap-break-word">
          {workout.title}
        </h1>
        <Button
          isIconOnly
          isDisabled
          variant="ghost"
          aria-label="Изменить название тренировки"
          className="size-11 shrink-0 text-muted"
        >
          <Pencil aria-hidden="true" className="size-4.75" />
        </Button>
      </div>
      <Card className="flex h-23 flex-row items-center justify-between rounded-[20px] p-5">
        <div className="flex flex-col gap-1">
          <span className="text-xs font-medium text-muted">
            Время тренировки
          </span>
          <span className="text-[30px] leading-[1.2] font-semibold tabular-nums">
            {time}
          </span>
        </div>
        <div className="flex size-11 shrink-0 items-center justify-center">
          <Stopwatch aria-hidden="true" className="size-6.25" />
        </div>
      </Card>
    </header>
  );
}
