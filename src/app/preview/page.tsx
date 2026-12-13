import { GoalsConsistency } from "@/features/dashboard/goals-consistency";
import { NextWorkoutCard } from "@/features/dashboard/next-workout-card";
import { sessions } from "@/lib/demo/data";
import { deriveWeekDays } from "@/features/dashboard/week-days";
import { WeekSchedule } from "@/features/dashboard/week-schedule";

const sample = sessions.find((s) => s.status === "planned")!;

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { CalendarIcon } from "@/components/ui/icons";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { ThemeSelector } from "@/components/ui/theme-selector";

export const metadata: Metadata = {
  title: "Design preview",
  robots: { index: false, follow: false },
};

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-sm font-semibold uppercase tracking-wider text-foreground-secondary">
        {title}
      </h2>
      {children}
    </section>
  );
}

export default function PreviewPage() {
  // Development only: this page must never be reachable in production.
  if (process.env.NODE_ENV === "production") {
    notFound();
  }

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col gap-8 px-4 pb-16 pt-8">
      <header>
        <p className="text-sm font-semibold tracking-[0.2em] text-foreground-secondary">
          VEYORA
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight">
          Design preview
        </h1>
        <p className="mt-2 text-sm text-foreground-secondary">
          Development only. Numbers on this page are illustrative sample values,
          not real user data. Buttons are not connected to anything here.
        </p>
      </header>

      <Section title="Theme">
        <ThemeSelector />
      </Section>

      <Section title="Buttons">
        <Button fullWidth>Start workout</Button>
        <div className="grid grid-cols-2 gap-3">
          <Button variant="secondary">Secondary</Button>
          <Button variant="ghost">Ghost</Button>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Button variant="danger">Delete</Button>
          <Button size="sm">Small</Button>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Button loading>Saving</Button>
          <Button disabled>Disabled</Button>
        </div>
      </Section>

      <Section title="Status badges">
        <div className="flex flex-wrap gap-2">
          <Badge>Planned</Badge>
          <Badge tone="accent">In progress</Badge>
          <Badge tone="success">Completed</Badge>
          <Badge tone="warning">Skipped</Badge>
          <Badge tone="danger">Error</Badge>
        </div>
      </Section>

      <Section title="Card">
        <Card>
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm text-foreground-secondary">
              Completed this month
            </p>
            <Badge>Sample data</Badge>
          </div>
          <p className="mt-3 text-4xl font-bold tabular-nums">12</p>
          <p className="mt-1 text-sm text-muted">
            Illustrative value, not real data.
          </p>
        </Card>
      </Section>

      <Section title="Inputs">
        <Card className="flex flex-col gap-4">
          <Input
            label="Weight (kg)"
            inputMode="decimal"
            placeholder="0"
            hint="Optional"
          />
          <Input
            label="Reps"
            inputMode="numeric"
            defaultValue="-3"
            error="Enter a number greater than 0."
          />
        </Card>
      </Section>

      <Section title="Dashboard states">
        <NextWorkoutCard state={{ kind: "planned", session: sample, isToday: true }} />
        <NextWorkoutCard state={{ kind: "planned", session: sample, isToday: false }} />
        <NextWorkoutCard state={{ kind: "completed", done: 3, missed: 0 }} />
        <NextWorkoutCard state={{ kind: "completed", done: 2, missed: 1 }} />
        <NextWorkoutCard state={{ kind: "no-plan" }} />
        <GoalsConsistency goal={{ target: null, done: 0 }} consistency={{ weeksInARow: 0, perWeek: 0 }} />
        <GoalsConsistency goal={{ target: 3, done: 2 }} consistency={{ weeksInARow: 4, perWeek: 2.5 }} />
        <GoalsConsistency goal={{ target: 3, done: 3 }} consistency={{ weeksInARow: 4, perWeek: 2.5 }} />
      </Section>

      <Section title="Week schedule">
        <p className="text-sm text-foreground-secondary">
          Past week with a missed session (week 3), no plan this week, and a
          week where today is a rest day.
        </p>
        <WeekSchedule
          days={deriveWeekDays({ sessions, weekIndex: 2, todayDay: 7 })}
          initialDay={2}
        />
        <WeekSchedule
          days={deriveWeekDays({ sessions: [], weekIndex: 9, todayDay: 4 })}
          initialDay={4}
        />
        <WeekSchedule
          days={deriveWeekDays({ sessions, weekIndex: 9, todayDay: 5 })}
          initialDay={5}
        />
      </Section>

      <Section title="Loading">
        <Card className="flex flex-col gap-3">
          <Skeleton className="h-4 w-1/3" />
          <Skeleton className="h-10 w-2/3" />
          <Skeleton className="h-4 w-full" />
        </Card>
      </Section>

      <Section title="Empty state">
        <EmptyState
          icon={<CalendarIcon />}
          title="Nothing planned today"
          description="Plan a workout and it will show up here."
          action={<Button size="sm">Plan workout</Button>}
        />
      </Section>
    </main>
  );
}
