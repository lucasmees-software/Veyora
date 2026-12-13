export type DemoExercise = {
  id: string;
  name: string;
  muscle: string;
  baseKg: number;
  stepKg: number;
};
export type DemoSet = { exerciseId: string; weightKg: number; reps: number };
export type DemoSession = {
  id: string;
  weekIndex: number; // 0 = oldest week, WEEKS - 1 = current week
  day: number; // 0 = Monday
  title: string;
  status: "completed" | "planned";
  exerciseCount: number;
  estimatedMin: number;
  durationMin: number; // 0 while planned
  sets: DemoSet[];
};

export const WEEKS = 10;
export const DAY_NAMES = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export const exercises: DemoExercise[] = [
  { id: "bench", name: "Bench press", muscle: "Chest", baseKg: 60, stepKg: 1.25 },
  { id: "squat", name: "Squat", muscle: "Legs", baseKg: 80, stepKg: 2.5 },
  { id: "deadlift", name: "Deadlift", muscle: "Back", baseKg: 100, stepKg: 2.5 },
  { id: "ohp", name: "Shoulder press", muscle: "Shoulders", baseKg: 40, stepKg: 1.25 },
  { id: "row", name: "Barbell row", muscle: "Back", baseKg: 60, stepKg: 1.25 },
  { id: "pulldown", name: "Lat pulldown", muscle: "Back", baseKg: 55, stepKg: 1.25 },
];

const templates = [
  { title: "Upper body A", day: 0, ids: ["bench", "row", "ohp"] },
  { title: "Lower body", day: 2, ids: ["squat", "deadlift"] },
  { title: "Upper body B", day: 4, ids: ["pulldown", "bench", "row"] },
];

const REPS_PER_SET = [8, 8, 7];

// Week 5 is a lighter "deload" week, as in a real training block.
function weightFor(ex: DemoExercise, weekIndex: number) {
  const raw = ex.baseKg + ex.stepKg * weekIndex;
  const factor = weekIndex === 4 ? 0.9 : 1;
  return Math.round((raw * factor) / 1.25) * 1.25;
}

function buildSessions(): DemoSession[] {
  const sessions: DemoSession[] = [];
  for (let weekIndex = 0; weekIndex < WEEKS; weekIndex++) {
    templates.forEach((t, i) => {
      const isCurrentWeek = weekIndex === WEEKS - 1;
      const planned = isCurrentWeek && i === templates.length - 1;
      const estimatedMin = 28 + t.ids.length * 9;
      const sets: DemoSet[] = planned
        ? []
        : t.ids.flatMap((id) => {
            const ex = exercises.find((e) => e.id === id)!;
            return REPS_PER_SET.map((reps) => ({
              exerciseId: id,
              weightKg: weightFor(ex, weekIndex),
              reps,
            }));
          });
      sessions.push({
        id: `w${weekIndex}-d${t.day}`,
        weekIndex,
        day: t.day,
        title: t.title,
        status: planned ? "planned" : "completed",
        exerciseCount: t.ids.length,
        estimatedMin,
        durationMin: planned ? 0 : estimatedMin,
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
    return {
      week,
      label: `Week ${week + 1}`,
      short: `W${week + 1}`,
      value: weekStats(week).volumeKg,
    };
  });
}

export const nextSession = sessions.find((s) => s.status === "planned");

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