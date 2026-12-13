export type SessionStatus = "completed" | "planned" | "missed";

export type DemoExercise = {
  id: string;
  name: string;
  muscle: string;
  baseKg: number;
  stepKg: number;
};
export type PlannedExercise = {
  exerciseId: string;
  name: string;
  sets: number;
  reps: number;
};
export type DemoSet = { exerciseId: string; weightKg: number; reps: number };
export type DemoSession = {
  id: string;
  weekIndex: number; // 0 = oldest week, WEEKS - 1 = current week
  day: number; // 0 = Monday
  title: string;
  description: string;
  status: SessionStatus;
  muscles: string[];
  plan: PlannedExercise[];
  exerciseNames: string[];
  exerciseCount: number;
  estimatedMin: number;
  durationMin: number; // 0 unless completed
  sets: DemoSet[];
};

export const WEEKS = 10;
export const DEMO_TODAY_DAY = 4; // Friday of the current demo week
export const DAY_NAMES = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
export const DAY_FULL = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

const MONTHS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

// Monday of the newest demo week. A fixed anchor keeps the demo deterministic.
const ANCHOR = { year: 2026, month: 11, day: 7 }; // month is 0-based

export function dayDate(weekIndex: number, day: number) {
  const offset = (weekIndex - (WEEKS - 1)) * 7 + day;
  const d = new Date(Date.UTC(ANCHOR.year, ANCHOR.month, ANCHOR.day + offset));
  return {
    num: d.getUTCDate(),
    label: `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}`,
  };
}

// Swap these for real profile data once authentication exists.
export const demoUser: { displayName: string | null } = { displayName: null };
export const demoGoal: { sessionsPerWeek: number | null } = {
  sessionsPerWeek: 3,
};

export const exercises: DemoExercise[] = [
  { id: "bench", name: "Bench press", muscle: "Chest", baseKg: 60, stepKg: 1.25 },
  { id: "squat", name: "Squat", muscle: "Legs", baseKg: 80, stepKg: 2.5 },
  { id: "deadlift", name: "Deadlift", muscle: "Back", baseKg: 100, stepKg: 2.5 },
  { id: "ohp", name: "Shoulder press", muscle: "Shoulders", baseKg: 40, stepKg: 1.25 },
  { id: "row", name: "Barbell row", muscle: "Back", baseKg: 60, stepKg: 1.25 },
  { id: "pulldown", name: "Lat pulldown", muscle: "Back", baseKg: 55, stepKg: 1.25 },
];

const templates = [
  {
    title: "Upper body A",
    day: 0,
    description: "Horizontal pressing and pulling for chest, back and shoulders.",
    ids: ["bench", "row", "ohp"],
  },
  {
    title: "Lower body",
    day: 2,
    description: "Squat and hinge patterns for legs and lower back.",
    ids: ["squat", "deadlift"],
  },
  {
    title: "Upper body B",
    day: 4,
    description: "Vertical pulling and extra pressing volume for back and chest.",
    ids: ["pulldown", "bench", "row", "ohp"],
  },
];

const TARGET_SETS = 3;
const TARGET_REPS = 8;
const REPS_PER_SET = [8, 8, 7]; // what was actually logged in completed sessions

// Week 5 is a lighter "deload" week, as in a real training block.
function weightFor(ex: DemoExercise, weekIndex: number) {
  const raw = ex.baseKg + ex.stepKg * weekIndex;
  const factor = weekIndex === 4 ? 0.9 : 1;
  return Math.round((raw * factor) / 1.25) * 1.25;
}

const byId = (id: string) => exercises.find((e) => e.id === id)!;

function buildSessions(): DemoSession[] {
  const sessions: DemoSession[] = [];
  for (let weekIndex = 0; weekIndex < WEEKS; weekIndex++) {
    templates.forEach((t, i) => {
      const isCurrentWeek = weekIndex === WEEKS - 1;
      const planned = isCurrentWeek && i === templates.length - 1;
      // One missed session in week 3, so the history looks like real life.
      const missed = weekIndex === 2 && i === 1;
      const status: SessionStatus = planned
        ? "planned"
        : missed
          ? "missed"
          : "completed";
      const estimatedMin = 28 + t.ids.length * 9;
      const sets: DemoSet[] =
        status === "completed"
          ? t.ids.flatMap((id) =>
              REPS_PER_SET.map((reps) => ({
                exerciseId: id,
                weightKg: weightFor(byId(id), weekIndex),
                reps,
              })),
            )
          : [];
      sessions.push({
        id: `w${weekIndex}-d${t.day}`,
        weekIndex,
        day: t.day,
        title: t.title,
        description: t.description,
        status,
        muscles: Array.from(new Set(t.ids.map((id) => byId(id).muscle))),
        plan: t.ids.map((id) => ({
          exerciseId: id,
          name: byId(id).name,
          sets: TARGET_SETS,
          reps: TARGET_REPS,
        })),
        exerciseNames: t.ids.map((id) => byId(id).name),
        exerciseCount: t.ids.length,
        estimatedMin,
        durationMin: status === "completed" ? estimatedMin : 0,
        sets,
      });
    });
  }
  return sessions;
}

export const sessions = buildSessions();

export const sessionVolume = (s: DemoSession) =>
  s.sets.reduce((total, x) => total + x.weightKg * x.reps, 0);

export function weekStats(weekIndex: number) {
  const week = sessions.filter((s) => s.weekIndex === weekIndex);
  const done = week.filter((s) => s.status === "completed");
  return {
    workoutsDone: done.length,
    workoutsPlanned: week.length,
    volumeKg: Math.round(done.reduce((t, s) => t + sessionVolume(s), 0)),
    sets: done.reduce((t, s) => t + s.sets.length, 0),
    reps: done.reduce((t, s) => t + s.sets.reduce((r, x) => r + x.reps, 0), 0),
    minutes: done.reduce((t, s) => t + s.durationMin, 0),
  };
}

/** Volume per fully completed week. The current week is still running, so it is left out. */
export function completedWeeksVolume(count: number) {
  const end = WEEKS - 1;
  const start = Math.max(0, end - count);
  return Array.from({ length: end - start }, (_, i) => {
    const week = start + i;
    const stats = weekStats(week);
    const prev = week > 0 ? weekStats(week - 1).volumeKg : 0;
    return {
      week,
      label: `Week ${week + 1}`,
      short: `W${week + 1}`,
      value: stats.volumeKg,
      workouts: stats.workoutsDone,
      deltaPct: prev > 0 ? ((stats.volumeKg - prev) / prev) * 100 : null,
    };
  });
}

export function consistency() {
  let weeksInARow = 0;
  for (let w = WEEKS - 1; w >= 0; w--) {
    if (weekStats(w).workoutsDone > 0) weeksInARow++;
    else break;
  }
  const finished = completedWeeksVolume(WEEKS);
  const total = finished.reduce((t, p) => t + p.workouts, 0);
  return {
    weeksInARow,
    perWeek: finished.length > 0 ? total / finished.length : 0,
  };
}

export function recentSessions(count: number) {
  return sessions
    .filter((s) => s.status === "completed")
    .sort((a, b) => b.weekIndex - a.weekIndex || b.day - a.day)
    .slice(0, count);
}

export function personalRecords() {
  return exercises.map((ex) => {
    const all = sessions
      .filter((s) => s.status === "completed")
      .flatMap((s) => s.sets)
      .filter((x) => x.exerciseId === ex.id);
    const best = Math.max(...all.map((x) => x.weightKg));
    const reps = Math.max(
      ...all.filter((x) => x.weightKg === best).map((x) => x.reps),
    );
    return {
      id: ex.id,
      name: ex.name,
      weightKg: best,
      reps,
      startKg: all[0].weightKg,
    };
  });
}