const nf = (n: number) => n.toLocaleString("en-US");

type WeekOverviewProps = {
  done: number;
  planned: number;
  volumeKg: number;
  sets: number;
};

export function WeekOverview({ done, planned, volumeKg, sets }: WeekOverviewProps) {
  const pct = planned > 0 ? Math.min(100, (done / planned) * 100) : 0;

  return (
    <section aria-labelledby="week">
      <div className="flex items-baseline justify-between">
        <h2 id="week" className="text-base font-semibold">
          This week
        </h2>
        <p className="text-sm tabular-nums text-foreground-secondary">
          {planned > 0 ? `${done} of ${planned} workouts` : "No workouts planned"}
        </p>
      </div>

      {planned > 0 ? (
        <div
          role="progressbar"
          aria-label="Workouts completed this week"
          aria-valuemin={0}
          aria-valuemax={planned}
          aria-valuenow={done}
          className="mt-3 h-1 overflow-hidden rounded-full bg-card-elevated"
        >
          <div
            className="h-full rounded-full bg-accent"
            style={{ width: `${pct}%` }}
          />
        </div>
      ) : null}

      <dl className="mt-5 grid grid-cols-2 divide-x divide-border">
        <div className="pr-4">
          <dt className="text-xs text-muted">Volume</dt>
          <dd className="mt-1 text-2xl font-semibold tabular-nums">
            {nf(volumeKg)}
            <span className="ml-1 text-xs font-medium text-muted">kg</span>
          </dd>
        </div>
        <div className="pl-5">
          <dt className="text-xs text-muted">Sets</dt>
          <dd className="mt-1 text-2xl font-semibold tabular-nums">{nf(sets)}</dd>
        </div>
      </dl>
    </section>
  );
}