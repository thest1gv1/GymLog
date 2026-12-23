import Plus from "@gravity-ui/icons/Plus";
import TrashBin from "@gravity-ui/icons/TrashBin";
import Xmark from "@gravity-ui/icons/Xmark";
import { Button, Card, Input } from "@heroui/react";
import type { WorkoutExercise } from "../api/types";

type ExerciseCardProps = {
  exercise: WorkoutExercise;
};

export function ExerciseCard({ exercise }: ExerciseCardProps) {
  return (
    <Card className="gap-3 rounded-[20px] p-3">
      <Card.Header className="flex flex-row items-center justify-between gap-2 pl-1">
        <div className="min-w-0 flex-1">
          <Card.Title className="text-lg leading-snug font-bold wrap-break-word">
            {exercise.name ?? `Упражнение ${exercise.position}`}
          </Card.Title>
          <Card.Description className="mt-1 text-xs leading-[1.4] text-muted">
            Нажми на название, чтобы изменить
          </Card.Description>
        </div>
        <Button
          isIconOnly
          isDisabled
          variant="secondary"
          aria-label="Удалить упражнение"
          className="size-10 shrink-0 rounded-full text-foreground"
        >
          <Xmark aria-hidden="true" />
        </Button>
      </Card.Header>
      <div className="flex flex-col gap-1.5">
        <div className="grid h-6 grid-cols-[36px_minmax(0,1fr)_minmax(0,1fr)_40px] items-center gap-1.5 px-1.5 text-center text-[11px] font-medium text-muted min-[360px]:grid-cols-[43px_minmax(0,1fr)_minmax(0,1fr)_46px] min-[360px]:gap-2">
          <span className="text-[10px]">Подход</span>
          <span>Вес, кг</span>
          <span>Повторы</span>
          <span />
        </div>
        {exercise.sets.map((set) => (
          <div
            key={set.id}
            className="grid h-15 grid-cols-[36px_minmax(0,1fr)_minmax(0,1fr)_40px] items-center gap-1.5 rounded-[10px] p-1.5 min-[360px]:grid-cols-[43px_minmax(0,1fr)_minmax(0,1fr)_46px] min-[360px]:gap-2"
          >
            <span className="text-center text-base font-semibold">
              {set.position}
            </span>
            <Input
              readOnly
              value={String(set.weight)}
              aria-label={`Вес подхода ${set.position}, кг`}
              variant="secondary"
              className="h-11.5 min-w-0 rounded-full border border-border bg-surface px-1 text-center text-base font-semibold shadow-none min-[360px]:px-2 min-[360px]:text-lg"
            />
            <Input
              readOnly
              value={String(set.reps)}
              aria-label={`Повторы подхода ${set.position}`}
              variant="secondary"
              className="h-11.5 min-w-0 rounded-full border border-border bg-surface px-1 text-center text-base font-semibold shadow-none min-[360px]:px-2 min-[360px]:text-lg"
            />
            <Button
              isIconOnly
              isDisabled
              variant="outline"
              aria-label={`Удалить подход ${set.position}`}
              className="size-10 justify-self-center rounded-full"
            >
              <TrashBin aria-hidden="true" />
            </Button>
          </div>
        ))}
        <Button
          isDisabled
          variant="tertiary"
          className="h-12 w-full rounded-full bg-background text-foreground"
        >
          <Plus aria-hidden="true" />
          Добавить подход
        </Button>
      </div>
    </Card>
  );
}
