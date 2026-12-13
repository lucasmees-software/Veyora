"use client";

import { useState } from "react";
import { LineChart } from "@/components/charts/line-chart";
import { cn } from "@/lib/cn";
import {
  completedWeeksVolume,
  personalRecords,
  weekStats,
} from "@/lib/demo/data";

const ranges = [
  { label: "4W", weeks: 4 },
  { label: "8W", weeks: 8 },
  { label: "All", weeks: 99 },
];

const nf = (n: number) => Math.round(n).toLocaleString("en-US");

export function ProgressView() {
  const [range, setRange] = useState(1);
  const series = completedWeeksVolume(ranges[range].weeks);
  const values = series.map((p) => p.value);
  const average = values.reduce((t, v) => t + v, 0) / values.length;
  const best = Math.max(...values);
  const workouts = series.reduce((t, p) => t + weekStats(p.week).workoutsDone, 0);
  const lifts = personalRecords();

  const summary = [
    { label: "Average / week", value: nf(average), unit: "kg" },
    { label: "Best week", value: nf(best), unit: "kg" },
    { label: "Workouts", value: String(workouts), unit: "" },
  ];

  return (
    <div className="flex flex-col gap-10">
      <header className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-bold tracking-tight">Progress</h1>
        <div role="group" aria-label="Time range" className="flex rounded-control bg-card p-1">
          {ranges.map((item, i) => (
            <button
              key={item.label}
              type="button"
              aria-pressed={range === i}
              onClick={() => setRange(i)}
              className={cn(
                "h-10 min-w-12 rounded-[0.375rem] px-3 text-sm font-semibold transition-colors",
                range === i
                  ? "bg-card-elevated text-foreground"
                  : "text-muted hover:text-foreground",
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
      </header>

      <section aria-labelledby="volume">
        <h2 id="volume" className="text-base font-semibold">Training volume</h2>
        <p className="mt-1 text-sm text-foreground-secondary">kg per week</p>
        <dl className="mt-5 grid grid-cols-3 divide-x divide-border">
          {summary.map((s, i) => (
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
        <div className="mt-6">
          <LineChart key={range} data={series} unit="kg" title="Training volume per week" />
        </div>
      </section>

      <section aria-labelledby="lifts">
        <h2 id="lifts" className="text-base font-semibold">Strength</h2>
        <p className="mt-1 text-sm text-foreground-secondary">Best set per lift, change since week 1</p>
        <ul className="mt-2 divide-y divide-border">
          {lifts.map((l) => {
            const delta = Number((l.weightKg - l.startKg).toFixed(2));
            return (
              <li key={l.id} className="flex items-center justify-between gap-3 py-3.5">
                <div>
                  <p className="font-semibold">{l.name}</p>
                  <p className="text-sm tabular-nums text-foreground-secondary">
                    {l.weightKg} kg × {l.reps}
                  </p>
                </div>
                <p className="text-sm font-semibold tabular-nums text-success">
                  {delta > 0 ? `+${delta}` : delta} kg
                </p>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}