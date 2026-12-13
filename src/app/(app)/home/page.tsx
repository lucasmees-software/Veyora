import type { Metadata } from "next";
import Link from "next/link";
import { LineChart } from "@/components/charts/line-chart";
import {
  DAY_NAMES,
  WEEKS,
  completedWeeksVolume,
  nextSession,
  personalRecords,
  recentSessions,
  sessionVolume,
  weekStats,
} from "@/lib/demo/data";

export const metadata: Metadata = { title: "Home" };

const nf = (n: number) => n.toLocaleString("en-US");

export default function HomePage() {
  const week = weekStats(WEEKS - 1);
  const recent = recentSessions(3);
  const records = personalRecords().slice(0, 3);
  const stats = [
    { label: "Volume", value: nf(week.volumeKg), unit: "kg" },
    { label: "Sets", value: nf(week.sets), unit: "" },
    { label: "Time", value: String(week.minutes), unit: "min" },
  ];

  return (
    <div className="flex flex-col gap-10">
      <header>
        <p className="text-sm text-foreground-secondary">Week {WEEKS}</p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight">Welcome back</h1>
      </header>

      {nextSession ? (
        <section aria-labelledby="next" className="rounded-panel bg-card p-5">
          <p className="text-sm text-foreground-secondary">
            Up next · {DAY_NAMES[nextSession.day]}
          </p>
          <h2 id="next" className="mt-1 text-2xl font-bold tracking-tight">
            {nextSession.title}
          </h2>
          <p className="mt-1 text-sm text-foreground-secondary">
            {nextSession.exerciseCount} exercises · about {nextSession.estimatedMin} min
          </p>
          <Link
            href="/train"
            className="mt-5 inline-flex h-12 w-full items-center justify-center rounded-control bg-accent text-base font-semibold text-accent-foreground transition-[background-color,transform] hover:bg-accent-hover active:scale-[0.98]"
          >
            Start workout
          </Link>
        </section>
      ) : null}

      <section aria-labelledby="week">
        <div className="flex items-baseline justify-between">
          <h2 id="week" className="text-base font-semibold">This week</h2>
          <p className="text-sm tabular-nums text-foreground-secondary">
            {week.workoutsDone} of {week.workoutsPlanned} workouts
          </p>
        </div>
        <div
          role="progressbar"
          aria-label="Workouts completed this week"
          aria-valuemin={0}
          aria-valuemax={week.workoutsPlanned}
          aria-valuenow={week.workoutsDone}
          className="mt-3 h-1 overflow-hidden rounded-full bg-card-elevated"
        >
          <div
            className="h-full rounded-full bg-accent"
            style={{ width: `${(week.workoutsDone / week.workoutsPlanned) * 100}%` }}
          />
        </div>
        <dl className="mt-5 grid grid-cols-3 divide-x divide-border">
          {stats.map((s, i) => (
            <div key={s.label} className={i === 0 ? "pr-4" : "px-4"}>
              <dt className="text-xs text-muted">{s.label}</dt>
              <dd className="mt-1 text-lg font-semibold tabular-nums">
                {s.value}
                {s.unit ? (
                  <span className="ml-1 text-xs font-medium text-muted">{s.unit}</span>
                ) : null}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <section aria-labelledby="volume">
        <div className="flex items-baseline justify-between">
          <h2 id="volume" className="text-base font-semibold">Weekly volume</h2>
          <Link href="/progress" className="text-sm font-medium text-accent">
            Details
          </Link>
        </div>
        <p className="mt-1 text-sm text-foreground-secondary">Last 8 weeks</p>
        <div className="mt-2">
          <LineChart data={completedWeeksVolume(8)} unit="kg" title="Weekly training volume" />
        </div>
      </section>

      <section aria-labelledby="recent">
        <h2 id="recent" className="text-base font-semibold">Recent workouts</h2>
        <ul className="mt-2 divide-y divide-border">
          {recent.map((s) => (
            <li key={s.id} className="flex items-center justify-between gap-3 py-3.5">
              <div>
                <p className="font-semibold">{s.title}</p>
                <p className="text-sm text-foreground-secondary">
                  Week {s.weekIndex + 1} · {DAY_NAMES[s.day]} · {s.durationMin} min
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
        <h2 id="prs" className="text-base font-semibold">Personal records</h2>
        <ul className="mt-2 divide-y divide-border">
          {records.map((rec) => (
            <li key={rec.id} className="flex items-center justify-between py-3.5">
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