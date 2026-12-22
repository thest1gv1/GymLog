import { Button, Skeleton, toast } from "@heroui/react";
import { Card } from "@heroui/react/card";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { getActiveWorkout } from "../api/get-active-workout";
import { generatePath, useNavigate } from "react-router";
import { routes } from "@/shared/config/routes";
import { startWorkout } from "../api/start-workout";

export function ActiveWorkoutCard() {
  const navigate = useNavigate();

  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: startWorkout,
    onSuccess: (workout) => {
      queryClient.setQueryData(["active-workout"], workout);
      void navigate(generatePath(routes.workout, { id: workout.id }));
    },
    onError: () => {
      toast.danger("Не удалось начать тренировку", {
        description: "Попробуй ещё раз.",
      });
    },
  });

  const { data, isPending, isError, errorUpdatedAt, isFetching, refetch } = useQuery({
    queryKey: ["active-workout"],
    queryFn: getActiveWorkout,
  });

  useEffect(() => {
    if (!isError) return;

    const toastId = toast.danger("Не удалось загрузить тренировку", {
      description: "Попробуй повторить запрос.",
    });

    return () => toast.close(toastId);
  }, [isError, errorUpdatedAt]);

  if (isPending) {
    return (
      <Card
        className="p-4.5 gap-4.5"
        aria-busy="true"
        aria-label="Загрузка тренировки"
      >
        <Card.Header className="gap-3.25">
          <Skeleton className="h-7 w-48 max-w-full rounded-lg" />
          <Skeleton className="h-5 w-full rounded-lg" />
        </Card.Header>
        <Card.Footer>
          <Skeleton className="h-10 w-full rounded-lg" />
        </Card.Footer>
      </Card>
    );
  }

  if (isError) {
    return (
      <Card className="p-4.5 gap-4.5">
        <Card.Footer>
          <Button
            className="w-full h-10 text-base"
            isPending={isFetching}
            onPress={() => void refetch()}
          >
            Повторить
          </Button>
        </Card.Footer>
      </Card>
    );
  }

  return (
    <Card className="p-4.5 gap-4.5">
      <Card.Header className="gap-3.25">
        <Card.Title className="text-xl font-bold">
          {data ? data.title : "Готов к тренировке?"}
        </Card.Title>
        <Card.Description>
          {data
            ? "Продолжи с того места, где остановился"
            : "Добавляй упражнения и подходы по ходу тренировки."}
        </Card.Description>
      </Card.Header>
      <Card.Footer>
        <Button
          isPending={mutation.isPending}
          onPress={() => {
            if (data) {
              void navigate(generatePath(routes.workout, { id: data.id }));
            } else {
              mutation.mutate();
            }
          }}
          className="w-full h-10 text-base"
        >
          {data ? "Продолжить тренировку" : "Начать тренировку"}
        </Button>
      </Card.Footer>
    </Card>
  );
}
