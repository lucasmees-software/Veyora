import type { DemoSession } from "@/lib/demo/data";

// Swap DemoSession for the real session type once Supabase data is connected.
export type NextWorkoutState =
  | { kind: "planned"; session: DemoSession; isToday: boolean }
  | { kind: "completed"; done: number; missed: number }
  | { kind: "no-plan" };

export function deriveNextWorkoutState(args: {
  sessions: DemoSession[];
  weekIndex: number;
  todayDay: number;
}): NextWorkoutState {
  const week = args.sessions.filter((s) => s.weekIndex === args.weekIndex);
  if (week.length === 0) return { kind: "no-plan" };

  // Same rule as the week schedule: a planned session before today is missed.
  const upcoming = week
    .filter((s) => s.status === "planned" && s.day >= args.todayDay)
    .sort((a, b) => a.day - b.day);

  if (upcoming.length > 0) {
    return {
      kind: "planned",
      session: upcoming[0],
      isToday: upcoming[0].day === args.todayDay,
    };
  }

  return {
    kind: "completed",
    done: week.filter((s) => s.status === "completed").length,
    missed: week.filter(
      (s) =>
        s.status === "missed" ||
        (s.status === "planned" && s.day < args.todayDay),
    ).length,
  };
}