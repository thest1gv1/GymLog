import { Toast } from "@heroui/react";
import { BrowserRouter } from "react-router";
import { QueryProvider } from "./providers/query-provider.tsx";
import { AppRouter } from "./router/index.tsx";

export default function App() {
  return (
    <BrowserRouter>
      <QueryProvider>
        <AppRouter />
        <Toast.Provider placement="top" aria-label="Уведомления" />
      </QueryProvider>
    </BrowserRouter>
  );
}
