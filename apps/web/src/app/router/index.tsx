
import { HomePage } from "@/pages/home";
import { Route, Routes } from "react-router";


export function AppRouter() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
    </Routes>
  );
}
