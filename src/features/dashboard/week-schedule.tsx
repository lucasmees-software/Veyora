"use client";

import Link from "next/link";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/cn";
import type { DayStatus, WeekDay } from "@/features/dashboard/week-days";
import { DAY_FULL, sessionVolume } from "@/lib/demo/data";
import type { DemoSession } from "@/lib/demo/data";

const nf = (n: number) => n.toLocaleString("en-US");

const statusLabel: Record<DayStatus, string> = {
  completed: "Completed",
  today: "Today",
  upcoming: "Upcoming",
  missed: "Missed",
  rest: "Rest day",
};

const statusTone: Record<DayStatus, "success" | "accent" | "neutral" | "warning"> = {
  completed: "success",
  today: "accent",
  upcoming: "neutral",
  missed: "warning",
  rest: "neutral",
};

const dotClass: Record<DayStatus, string> = {
  completed: "bg-success",
  today: "bg-accent",
  upcoming: "border border-accent",
  missed: "bg-warning",
  rest: "border border-muted",
};

function SessionBlock({
  session,
  dayStatus,
}: {
  session: DemoSession;
  dayStatus: DayStatus;
}) {
  const done = session.status === "completed";
  return (
    <div className="py-3 first:pt-0 last:pb-0">
      <p className="font-semibold">{session.title}</p>
      {done ? (
        <p className="mt-1 text-sm tabular-nums text-foreground-secondary">
          {session.durationMin} min · {session.sets.length} sets ·{" "}
          {nf(Math.round(sessionVolume(session)))} kg
        </p>
      ) : (
        <>
          <p className="mt-1 text-sm text-foreground-secondary">
            {session.description}
          </p>
          <p className="mt-1 text-xs text-muted">
            {session.exerciseCount} exercises · about {session.estimatedMin} min
          </p>
        </>
      )}
      {dayStatus === "today" && session.status === "planned" ? (
        <Link
          href="/train"
          className="mt-3 inline-flex h-11 items-center justify-center rounded-control bg-accent px-5 text-sm font-semibold text-accent-foreground transition-[background-color,transform] hover:bg-accent-hover active:scale-[0.98]"
        >
          Start workout
        </Link>
      ) : null}
    </div>
  );
}

export function WeekSchedule({
  days,
  initialDay,
}: {
  days: WeekDay[];
  initialDay: number;
}) {
  const [selected, setSelected] = useState(
    Math.min(Math.max(initialDay, 0), days.length - 1),
  );
  const day = days[selected];
  const hasPlan = days.some((d) => d.sessions.length > 0);

  return (
    <section aria-labelledby="schedule">
      <div className="flex items-baseline justify-between">
        <h2 id="schedule" className="text-base font-semibold">
          Schedule
        </h2>
        <Link href="/train" className="text-sm font-medium text-accent">
          Open planner
        </Link>
      </div>

      <div className="mt-3 grid grid-cols-7 gap-1">
        {days.map((d) => {
          const isSelected = d.day === selected;
          return (
            <button
              key={d.day}
              type="button"
              aria-pressed={isSelected}
              aria-label={`${DAY_FULL[d.day]} ${d.dateLabel}, ${statusLabel[d.status]}${
                d.sessions[0] ? `, ${d.sessions[0].title}` : ""
              }`}
              onClick={() => setSelected(d.day)}
              className={cn(
                "flex h-[4.5rem] flex-col items-center justify-center gap-1 rounded-control transition-colors",
                isSelected ? "bg-card-elevated" : "hover:bg-card",
              )}
            >
              <span className="text-[11px] font-medium text-muted">{d.name}</span>
              <span
                className={cn(
                  "flex h-7 w-7 items-center justify-center rounded-full text-sm font-semibold tabular-nums",
                  d.isToday
                    ? "bg-accent text-accent-foreground"
                    : "text-foreground",
                )}
              >
                {d.dateNum}
              </span>
              <span
                aria-hidden="true"
                className={cn("h-1.5 w-1.5 rounded-full", dotClass[d.status])}
              />
            </button>
          );
        })}
      </div>

      <div aria-live="polite" className="mt-3 rounded-panel bg-card p-4">
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm text-foreground-secondary">
            {DAY_FULL[day.day]} · {day.dateLabel}
          </p>
          <Badge tone={statusTone[day.status]}>{statusLabel[day.status]}</Badge>
        </div>

        <div className="mt-3 divide-y divide-border">
          {day.sessions.length > 0 ? (
            day.sessions.map((s) => (
              <SessionBlock key={s.id} session={s} dayStatus={day.status} />
            ))
          ) : (
            <p className="text-sm text-foreground-secondary">
              {hasPlan
                ? "Rest day. Recovery is part of the plan."
                : "No workouts scheduled this week."}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}