import { BottomNavigation } from "@/widgets/bottom-navigation";
import { Outlet } from "react-router";

export function AppLayout() {
  return (
    <div className="min-h-dvh bg-background text-foreground">
      <main className="mx-auto min-h-dvh w-full max-w-page px-5 py-6 pb-32.25">
        <Outlet />
      </main>
      <BottomNavigation />
    </div>
  );
}
