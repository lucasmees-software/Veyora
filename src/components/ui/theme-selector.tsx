"use client";

import { useSyncExternalStore } from "react";
import { useTheme } from "next-themes";
import { cn } from "@/lib/cn";
import { MonitorIcon, MoonIcon, SunIcon } from "@/components/ui/icons";

const options = [
  { value: "light", label: "Light", Icon: SunIcon },
  { value: "dark", label: "Dark", Icon: MoonIcon },
  { value: "system", label: "System", Icon: MonitorIcon },
] as const;

const subscribe = () => () => {};

export function ThemeSelector() {
  const { theme, setTheme } = useTheme();
  // false on the server, true in the browser: avoids a hydration mismatch
  // because the stored theme is only known in the browser.
  const mounted = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
  const active = mounted ? theme : undefined;

  return (
    <div
      role="group"
      aria-label="Theme"
      className="grid grid-cols-3 gap-1 rounded-control border border-border bg-surface p-1"
    >
      {options.map(({ value, label, Icon }) => {
        const selected = active === value;
        return (
          <button
            key={value}
            type="button"
            aria-pressed={selected}
            onClick={() => setTheme(value)}
            className={cn(
              "flex h-11 items-center justify-center gap-2 rounded-[0.375rem] text-sm font-semibold transition-colors",
              selected
                ? "bg-accent text-accent-foreground ring-1 ring-inset ring-foreground/20 dark:ring-0"
                : "text-foreground-secondary hover:bg-card-elevated hover:text-foreground",
            )}
          >
            <Icon className="h-4 w-4" />
            {label}
          </button>
        );
      })}
    </div>
  );
}