import { PagePlaceholder } from "@/shared/ui/page-placeholder";
import { useParams } from "react-router";

export function WorkoutPage() {
  const { id } = useParams();

  return (
    <div className="min-h-dvh bg-background text-foreground">
      <main className="mx-auto min-h-dvh w-full max-w-98.25 px-5 py-6">
        <PagePlaceholder
          title="Тренировка"
          description={`Здесь появятся упражнения и подходы текущей тренировки. ${id}`}
        />
      </main>
    </div>
  );
}
