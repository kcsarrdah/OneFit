import type { SavedWorkout, WorkoutExercise } from '@/features/workouts/types';

/**
 * @file today.ts
 * @description Pure helpers for Home: the greeting, the date line and what
 * today's workout looks like (done, in progress or not started).
 */

/** "Good morning" before noon, "Good afternoon" before 5 pm, then "Good evening". */
export function greeting(now: Date = new Date()): string {
  const hour = now.getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

/** "Friday 4 December". */
export function dateLine(now: Date = new Date()): string {
  return now.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
}

const sameDay = (a: Date, b: Date) =>
  a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();

/** The workout in progress, as Workouts stores it. */
export interface StoredSession {
  exercises: WorkoutExercise[];
  startTime: string;
}

export type TodayWorkout =
  | { state: 'done'; sets: number; exercises: number; minutes: number }
  | { state: 'active'; sets: number; exercises: number }
  | { state: 'none'; last: { day: string; sets: number } | null };

const loggedSets = (exercises: WorkoutExercise[]) =>
  exercises.reduce((n, e) => n + e.sets.filter((s) => s.completed).length, 0);

/** "Monday", "yesterday", "today" or "12 Nov" for the last workout. */
export function lastWorkoutDay(iso: string, now: Date = new Date()): string {
  const date = new Date(iso);
  const days = Math.round(
    (new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime() -
      new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime()) /
      86_400_000,
  );
  if (days === 0) return 'today';
  if (days === 1) return 'yesterday';
  if (days < 7) return date.toLocaleDateString('en-GB', { weekday: 'long' });
  return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
}

/**
 * Today's workout: saved today (done), sets logged today in the open session
 * (active), or neither (none, with the most recent workout for context).
 * `history` is newest first.
 */
export function todayWorkout(
  history: SavedWorkout[],
  session: StoredSession | null,
  now: Date = new Date(),
): TodayWorkout {
  const savedToday = history.filter((w) => sameDay(new Date(w.date), now));
  if (savedToday.length > 0) {
    return {
      state: 'done',
      sets: savedToday.reduce((n, w) => n + w.completedSets, 0),
      exercises: savedToday.reduce((n, w) => n + w.exercises.length, 0),
      minutes: Math.round(savedToday.reduce((n, w) => n + w.duration, 0) / 60),
    };
  }
  const sets = session ? loggedSets(session.exercises) : 0;
  if (session && sets > 0 && sameDay(new Date(session.startTime), now)) {
    return {
      state: 'active',
      sets,
      exercises: session.exercises.filter((e) => e.sets.some((s) => s.completed)).length,
    };
  }
  const last = history[0];
  return { state: 'none', last: last ? { day: lastWorkoutDay(last.date, now), sets: last.completedSets } : null };
}
