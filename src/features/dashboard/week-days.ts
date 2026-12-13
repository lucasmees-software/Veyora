import { DAY_NAMES, dayDate } from "@/lib/demo/data";
import type { DemoSession } from "@/lib/demo/data";

export type DayStatus = "completed" | "today" | "upcoming" | "missed" | "rest";

export type WeekDay = {
  day: number; // 0 = Monday
  name: string;
  dateNum: number;
  dateLabel: string;
  isToday: boolean;
  status: DayStatus;
  sessions: DemoSession[];
};

function dayStatus(
  daySessions: DemoSession[],
  day: number,
  todayDay: number,
): DayStatus {
  if (daySessions.length === 0) return "rest";

  if (daySessions.some((s) => s.status === "planned")) {
    if (day === todayDay) return "today";
    return day > todayDay ? "upcoming" : "missed";
  }
  if (daySessions.some((s) => s.status === "missed")) return "missed";
  return "completed";
}

/**
 * todayDay is 0 to 6 for Monday to Sunday. Pass 7 for a week that is fully in the past.
 */
export function deriveWeekDays(args: {
  sessions: DemoSession[];
  weekIndex: number;
  todayDay: number;
}): WeekDay[] {
  return DAY_NAMES.map((name, day) => {
    const daySessions = args.sessions.filter(
      (s) => s.weekIndex === args.weekIndex && s.day === day,
    );
    const date = dayDate(args.weekIndex, day);
    return {
      day,
      name,
      dateNum: date.num,
      dateLabel: date.label,
      isToday: day === args.todayDay,
      status: dayStatus(daySessions, day, args.todayDay),
      sessions: daySessions,
    };
  });
}