import { AppLayout } from "@/app/layouts";
import { HomePage } from "@/pages/home";
import { ProfilePage } from "@/pages/profile";
import { ProgressPage } from "@/pages/progress";
import { WorkoutPage } from "@/pages/workout";
import { WorkoutsPage } from "@/pages/workouts";
import { routes } from "@/shared/config/routes";
import { Navigate, Route, Routes } from "react-router";

export function AppRouter() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<HomePage />} />
        <Route path={routes.progress} element={<ProgressPage />} />
        <Route path={routes.workouts} element={<WorkoutsPage />} />
        <Route path={routes.profile} element={<ProfilePage />} />
        <Route path="*" element={<Navigate to={routes.home} replace />} />
      </Route>
      <Route path={routes.workout} element={<WorkoutPage />} />
    </Routes>
  );
}
