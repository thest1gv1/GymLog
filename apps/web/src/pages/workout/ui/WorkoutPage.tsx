import Plus from "@gravity-ui/icons/Plus";
import { Button, Card, Skeleton } from "@heroui/react";
import { skipToken, useQuery } from "@tanstack/react-query";
import { useParams } from "react-router";
import { getWorkoutById } from "../api/get-workout-by-id";
import { ExerciseCard } from "./ExerciseCard";
import { WorkoutHeader } from "./WorkoutHeader";

export function WorkoutPage() {
  const { id } = useParams();

  const { data, isPending, isError, isFetching, refetch } = useQuery({
    queryKey: ["get-workout-by-id", id],
    queryFn: id ? () => getWorkoutById(id) : skipToken,
  });

  return (
    <div className="min-h-dvh bg-background text-foreground">
      <main className="mx-auto flex min-h-dvh w-full max-w-page flex-col gap-6 px-5 pt-11 pb-28">
        {!id ? (
          <Card className="p-5">Тренировка не найдена</Card>
        ) : isPending ? (
          <div
            className="flex flex-col gap-6"
            aria-busy="true"
            aria-label="Загрузка тренировки"
          >
            <Skeleton className="h-11 w-64 max-w-full rounded-xl" />
            <Skeleton className="h-23 w-full rounded-[20px]" />
            <Skeleton className="h-56 w-full rounded-[20px]" />
          </div>
        ) : isError ? (
          <Card className="gap-4 p-5">
            <Card.Title>Не удалось загрузить тренировку</Card.Title>
            <Button isPending={isFetching} onPress={() => void refetch()}>
              Повторить
            </Button>
          </Card>
        ) : data ? (
          <>
            <WorkoutHeader workout={data} />
            <section
              className="flex flex-col gap-3"
              aria-labelledby="exercises-title"
            >
              <div className="flex items-center justify-between">
                <h2
                  id="exercises-title"
                  className="text-[15px] leading-5 font-bold"
                >
                  Упражнения
                </h2>
                <span className="text-xs font-semibold text-muted">
                  {data.exercises.length}
                </span>
              </div>
              {data.exercises.map((exercise) => (
                <ExerciseCard key={exercise.id} exercise={exercise} />
              ))}
              <Button
                variant="secondary"
                className="h-10 w-full text-foreground"
                isDisabled
              >
                <Plus aria-hidden="true" />
                Добавить упражнение
              </Button>
              <p className="text-xs leading-4.5 text-muted">
                Нажми на вес или повторы, чтобы изменить.
              </p>
            </section>
            <footer className="fixed inset-x-0 bottom-0 z-10 mx-auto w-full max-w-page border-t border-border bg-background px-5 pt-4 pb-[max(2.1875rem,env(safe-area-inset-bottom))]">
              <Button className="h-10 w-full" isDisabled>
                Завершить тренировку
              </Button>
            </footer>
          </>
        ) : (
          <Card className="p-5">Тренировка не найдена</Card>
        )}
      </main>
    </div>
  );
}
