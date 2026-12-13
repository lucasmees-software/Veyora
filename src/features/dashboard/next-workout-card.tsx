import Link from "next/link";
import { useId } from "react";
import type { ReactNode } from "react";
import type { NextWorkoutState } from "@/features/dashboard/next-workout";
import { DAY_NAMES, dayDate } from "@/lib/demo/data";

const PREVIEW_COUNT = 3;

const primary =
  "inline-flex h-12 w-full items-center justify-center rounded-control bg-accent text-base font-semibold text-accent-foreground transition-[background-color,transform] hover:bg-accent-hover active:scale-[0.98]";
const secondary =
  "inline-flex h-12 w-full items-center justify-center rounded-control border border-border text-base font-semibold text-foreground transition-colors hover:bg-card-elevated";

function Shell({
  eyebrow,
  title,
  children,
}: {
  eyebrow: string;
  title: string;
  children: ReactNode;
}) {
  const id = useId();
  return (
    <section aria-labelledby={id} className="rounded-panel bg-card p-5">
      <p className="text-sm text-foreground-secondary">{eyebrow}</p>
      <h2 id={id} className="mt-1 text-2xl font-bold tracking-tight">
        {title}
      </h2>
      {children}
    </section>
  );
}

export function NextWorkoutCard({ state }: { state: NextWorkoutState }) {
  const headingId = useId();

  switch (state.kind) {
    case "planned": {
      const { session, isToday } = state;
      const date = dayDate(session.weekIndex, session.day);
      const preview = session.plan.slice(0, PREVIEW_COUNT);
      const more = session.plan.length - preview.length;

      return (
        <section
          aria-labelledby={headingId}
          className="rounded-panel border border-accent/25 bg-card p-5"
        >
          <div className="flex items-center justify-between gap-3">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-accent">
              Up next
            </p>
            <p className="text-sm text-foreground-secondary">
              {isToday
                ? `Today · ${date.label}`
                : `${DAY_NAMES[session.day]} · ${date.label}`}
            </p>
          </div>

          <h2
            id={headingId}
            className="mt-3 text-2xl font-bold tracking-tight"
          >
            {session.title}
          </h2>
          <p className="mt-1 text-sm text-foreground-secondary">
            {session.description}
          </p>
          <p className="mt-3 text-xs text-muted">
            {session.muscles.join(" · ")}
            <span aria-hidden="true"> · </span>
            {session.exerciseCount} exercises · about {session.estimatedMin} min
          </p>

          <ul className="mt-4 divide-y divide-border border-y border-border">
            {preview.map((ex) => (
              <li
                key={ex.exerciseId}
                className="flex items-center justify-between gap-3 py-2.5"
              >
                <span className="text-sm font-medium">{ex.name}</span>
                <span className="text-sm tabular-nums text-foreground-secondary">
                  {ex.sets} × {ex.reps}
                </span>
              </li>
            ))}
          </ul>
          {more > 0 ? (
            <p className="mt-2 text-xs text-muted">
              + {more} more {more === 1 ? "exercise" : "exercises"}
            </p>
          ) : null}

          <Link href="/train" className={`mt-5 ${primary}`}>
            Start workout
          </Link>
        </section>
      );
    }
    case "completed":
      return (
        <Shell
          eyebrow="This week"
          title={state.missed === 0 ? "All workouts done" : "Week wrapped up"}
        >
          <p className="mt-2 text-sm text-foreground-secondary">
            {state.missed === 0
              ? `You completed ${state.done} ${state.done === 1 ? "workout" : "workouts"} this week.`
              : `${state.done} completed, ${state.missed} missed. Nothing else is planned this week.`}
          </p>
          <Link href="/progress" className={`mt-5 ${secondary}`}>
            View progress
          </Link>
        </Shell>
      );
    case "no-plan":
      return (
        <Shell eyebrow="Get started" title="No plan yet">
          <p className="mt-2 text-sm text-foreground-secondary">
            Once you have a plan, your next workout shows up here.
          </p>
          <Link href="/train" className={`mt-5 ${primary}`}>
            Open Train
          </Link>
        </Shell>
      );
  }
}