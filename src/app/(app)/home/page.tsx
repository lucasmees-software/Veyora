import type { Metadata } from "next";
import Link from "next/link";
import { LineChart } from "@/components/charts/line-chart";
import type { LinePoint } from "@/components/charts/line-chart";
import { AiInsightCard } from "@/features/dashboard/ai-insight-card";
import { GoalsConsistency } from "@/features/dashboard/goals-consistency";
import { volumeInsight } from "@/features/dashboard/insight";
import { deriveNextWorkoutState } from "@/features/dashboard/next-workout";
import { NextWorkoutCard } from "@/features/dashboard/next-workout-card";
import { WeekOverview } from "@/features/dashboard/week-overview";
import { deriveWeekDays } from "@/features/dashboard/week-days";
import { WeekSchedule } from "@/features/dashboard/week-schedule";
import {
  DAY_NAMES,
  DEMO_TODAY_DAY,
  WEEKS,
  completedWeeksVolume,
  consistency,
  demoGoal,
  demoUser,
  personalRecords,
  recentSessions,
  sessionVolume,
  sessions,
  weekStats,
} from "@/lib/demo/data";

export const metadata: Metadata = { title: "Home" };

const nf = (n: number) => n.toLocaleString("en-US");

function deltaNote(deltaPct: number | null, workouts: number) {
  const parts: string[] = [];
  if (deltaPct !== null) {
    const sign = deltaPct >= 0 ? "+" : "−";
    parts.push(`${sign}${Math.abs(deltaPct).toFixed(1)}% vs previous week`);
  }
  parts.push(`${workouts} ${workouts === 1 ? "workout" : "workouts"}`);
  return parts.join(" · ");
}

export default function HomePage() {
  const week = weekStats(WEEKS - 1);
  const state = deriveNextWorkoutState({
    sessions,
    weekIndex: WEEKS - 1,
    todayDay: DEMO_TODAY_DAY,
  });
  const weekDays = deriveWeekDays({
    sessions,
    weekIndex: WEEKS - 1,
    todayDay: DEMO_TODAY_DAY,
  });

  const series = completedWeeksVolume(8);
  const points: LinePoint[] = series.map((p) => ({
    label: p.label,
    short: p.short,
    value: p.value,
    note: deltaNote(p.deltaPct, p.workouts),
  }));
  const firstWeek = series[0]?.week + 1;
  const lastWeek = series[series.length - 1]?.week + 1;
  const insight = volumeInsight(series);

  const recent = recentSessions(3);
  const records = personalRecords().slice(0, 3);

  return (
    <div className="flex flex-col gap-10">
      <header>
        <p className="text-sm text-foreground-secondary">Week {WEEKS}</p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight">
          {demoUser.displayName
            ? `Welcome back, ${demoUser.displayName}`
            : "Welcome back"}
        </h1>
      </header>

      <NextWorkoutCard state={state} />

      <WeekSchedule days={weekDays} initialDay={DEMO_TODAY_DAY} />

      <WeekOverview
        done={week.workoutsDone}
        planned={week.workoutsPlanned}
        volumeKg={week.volumeKg}
        sets={week.sets}
      />

      {points.length > 1 ? (
        <section aria-labelledby="volume">
          <div className="flex items-baseline justify-between">
            <h2 id="volume" className="text-base font-semibold">
              Weekly volume
            </h2>
            <Link href="/progress" className="text-sm font-medium text-accent">
              Details
            </Link>
          </div>
          <p className="mt-1 text-sm text-foreground-secondary">
            Weeks {firstWeek}–{lastWeek} · this week not included yet
          </p>
          <div className="mt-2">
            <LineChart
              data={points}
              unit="kg"
              title="Weekly training volume"
            />
          </div>
        </section>
      ) : null}

      <GoalsConsistency
        goal={{ target: demoGoal.sessionsPerWeek, done: week.workoutsDone }}
        consistency={consistency()}
      />

      {insight ? <AiInsightCard insight={insight} /> : null}

      <section aria-labelledby="recent">
        <h2 id="recent" className="text-base font-semibold">
          Recent workouts
        </h2>
        <ul className="mt-2 divide-y divide-border">
          {recent.map((s) => (
            <li
              key={s.id}
              className="flex items-center justify-between gap-3 py-3.5"
            >
              <div>
                <p className="font-semibold">{s.title}</p>
                <p className="text-sm text-foreground-secondary">
                  Week {s.weekIndex + 1} · {DAY_NAMES[s.day]} · {s.durationMin}{" "}
                  min
                </p>
              </div>
              <p className="font-semibold tabular-nums">
                {nf(Math.round(sessionVolume(s)))}
                <span className="ml-1 text-xs font-medium text-muted">kg</span>
              </p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="prs">
        <h2 id="prs" className="text-base font-semibold">
          Personal records
        </h2>
        <ul className="mt-2 divide-y divide-border">
          {records.map((rec) => (
            <li
              key={rec.id}
              className="flex items-center justify-between py-3.5"
            >
              <p className="font-semibold">{rec.name}</p>
              <p className="tabular-nums text-foreground-secondary">
                {rec.weightKg} kg × {rec.reps}
              </p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}