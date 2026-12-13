type GoalProps = { target: number | null; done: number };
type ConsistencyProps = { weeksInARow: number; perWeek: number };

function GoalBlock({ target, done }: GoalProps) {
  if (target === null) {
    return (
      <>
        <p className="mt-2 text-sm text-foreground-secondary">No goal set</p>
        <p className="mt-1 text-xs text-muted">
          A weekly goal will show your progress here.
        </p>
      </>
    );
  }

  const reached = done >= target;
  const remaining = target - done;
  const pct = target > 0 ? Math.min(100, (done / target) * 100) : 0;

  return (
    <>
      <p className="mt-1 text-2xl font-semibold tabular-nums">
        {done}
        <span className="text-base font-medium text-muted"> / {target}</span>
      </p>
      <div
        role="progressbar"
        aria-label="Weekly goal"
        aria-valuemin={0}
        aria-valuemax={target}
        aria-valuenow={Math.min(done, target)}
        className="mt-2 h-1 overflow-hidden rounded-full bg-card-elevated"
      >
        <div className="h-full rounded-full bg-accent" style={{ width: `${pct}%` }} />
      </div>
      <p className={`mt-2 text-xs ${reached ? "text-success" : "text-muted"}`}>
        {reached
          ? "Goal reached"
          : remaining === 1
            ? "1 session to go"
            : `${remaining} sessions to go`}
      </p>
    </>
  );
}

function ConsistencyBlock({ weeksInARow, perWeek }: ConsistencyProps) {
  if (weeksInARow === 0 && perWeek === 0) {
    return (
      <>
        <p className="mt-2 text-sm text-foreground-secondary">Not enough history</p>
        <p className="mt-1 text-xs text-muted">
          Complete a few workouts to see this.
        </p>
      </>
    );
  }
  return (
    <>
      <p className="mt-1 text-2xl font-semibold tabular-nums">
        {weeksInARow}
        <span className="ml-1 text-base font-medium text-muted">
          {weeksInARow === 1 ? "week" : "weeks"}
        </span>
      </p>
      <p className="mt-2 text-xs text-muted">in a row</p>
      <p className="mt-1 text-xs text-muted tabular-nums">
        {perWeek.toFixed(1)} workouts per week
      </p>
    </>
  );
}

export function GoalsConsistency({
  goal,
  consistency,
}: {
  goal: GoalProps;
  consistency: ConsistencyProps;
}) {
  return (
    <section
      aria-label="Goal and consistency"
      className="grid grid-cols-2 divide-x divide-border rounded-panel bg-card"
    >
      <div className="p-4">
        <h2 className="text-xs text-muted">Weekly goal</h2>
        <GoalBlock {...goal} />
      </div>
      <div className="p-4">
        <h2 className="text-xs text-muted">Consistency</h2>
        <ConsistencyBlock {...consistency} />
      </div>
    </section>
  );
}