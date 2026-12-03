import ChartColumn from "@gravity-ui/icons/ChartColumn";
import House from "@gravity-ui/icons/House";
import Person from "@gravity-ui/icons/Person";
import Pulse from "@gravity-ui/icons/Pulse";
import type { ComponentType, SVGProps } from "react";
import { NavLink } from "react-router";
import { routes } from "@/shared/config/routes";

interface NavigationItem {
  label: string;
  to: string;
  icon: ComponentType<SVGProps<SVGSVGElement>>;
  end?: boolean;
}

const navigationItems: NavigationItem[] = [
  { label: "Главная", to: routes.home, icon: House, end: true },
  { label: "Прогресс", to: routes.progress, icon: ChartColumn },
  { label: "Тренировки", to: routes.workouts, icon: Pulse },
  { label: "Профиль", to: routes.profile, icon: Person },
];

export function BottomNavigation() {
  return (
    <div className="fixed inset-x-0 bottom-0 z-50 mx-auto flex h-26.25 w-full max-w-98.25 flex-col gap-2 bg-background px-4 py-2">
      <nav
        aria-label="Основная навигация"
        className="flex h-17 shrink-0 gap-1 rounded-full bg-surface p-1.5 shadow-surface"
      >
        {navigationItems.map(({ label, to, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            aria-label={label}
            className={({ isActive }) =>
              [
                "flex h-14 min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-full py-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                isActive
                  ? "bg-accent text-accent-foreground hover:bg-accent-hover active:bg-accent-hover"
                  : "text-muted hover:bg-default-hover hover:text-foreground active:bg-default-hover",
              ].join(" ")
            }
          >
            {({ isActive }) => (
              <>
                <Icon aria-hidden="true" className="size-5.5 shrink-0" />
                <span
                  className={`max-w-full truncate text-[10px] leading-3.5 ${isActive ? "font-bold" : "font-medium"}`}
                >
                  {label}
                </span>
              </>
            )}
          </NavLink>
        ))}
      </nav>
      <div aria-hidden="true" className="h-3.25 shrink-0" />
    </div>
  );
}
