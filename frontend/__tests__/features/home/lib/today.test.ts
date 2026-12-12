import { dateLine, greeting, lastWorkoutDay, todayWorkout } from '@/features/home/lib/today';
import type { SavedWorkout, WorkoutExercise } from '@/features/workouts/types';

const at = (iso: string) => new Date(iso);
const NOW = at('2026-12-04T18:30:00');

const exercise = (completed: boolean[]): WorkoutExercise => ({
  id: Math.random().toString(),
  exercise: { id: 'bench', name: 'Bench Press' } as WorkoutExercise['exercise'],
  sets: completed.map((c, i) => ({ id: String(i), reps: 8, weight: 60, completed: c })),
});

const saved = (date: string, completedSets: number, duration = 3000, exercises = 2): SavedWorkout => ({
  id: date,
  name: 'Workout',
  date,
  exercises: Array.from({ length: exercises }, () => exercise([true])),
  duration,
  totalSets: completedSets,
  completedSets,
  totalVolume: 0,
  weightUnit: 'kg',
});

describe('greeting', () => {
  it('follows the time of day', () => {
    expect(greeting(at('2026-12-04T07:00:00'))).toBe('Good morning');
    expect(greeting(at('2026-12-04T12:00:00'))).toBe('Good afternoon');
    expect(greeting(at('2026-12-04T17:00:00'))).toBe('Good evening');
  });
});

describe('dateLine', () => {
  it('names the weekday, day and month', () => {
    expect(dateLine(NOW)).toBe('Friday 4 December');
  });
});

describe('lastWorkoutDay', () => {
  it('is relative for the last week, a date after that', () => {
    expect(lastWorkoutDay('2026-12-04T08:00:00', NOW)).toBe('today');
    expect(lastWorkoutDay('2026-12-03T20:00:00', NOW)).toBe('yesterday');
    expect(lastWorkoutDay('2026-11-30T20:00:00', NOW)).toBe('Monday');
    expect(lastWorkoutDay('2026-11-20T20:00:00', NOW)).toBe('20 Nov');
  });
});

describe('todayWorkout', () => {
  it('is done when a workout was saved today, summing them', () => {
    const history = [saved('2026-12-04T17:00:00', 12, 2400, 3), saved('2026-12-04T07:00:00', 6, 600, 1)];
    expect(todayWorkout(history, null, NOW)).toEqual({ state: 'done', sets: 18, exercises: 4, minutes: 50 });
  });

  it('is active when today’s open session has logged sets', () => {
    const session = { startTime: '2026-12-04T18:00:00', exercises: [exercise([true, true]), exercise([false])] };
    expect(todayWorkout([], session, NOW)).toEqual({ state: 'active', sets: 2, exercises: 1 });
  });

  it('ignores an open session from another day or without sets', () => {
    const old = { startTime: '2026-12-03T18:00:00', exercises: [exercise([true])] };
    const empty = { startTime: '2026-12-04T18:00:00', exercises: [exercise([false])] };
    expect(todayWorkout([], old, NOW).state).toBe('none');
    expect(todayWorkout([], empty, NOW).state).toBe('none');
  });

  it('is none with the most recent workout for context', () => {
    expect(todayWorkout([saved('2026-11-30T19:00:00', 18)], null, NOW)).toEqual({
      state: 'none',
      last: { day: 'Monday', sets: 18 },
    });
    expect(todayWorkout([], null, NOW)).toEqual({ state: 'none', last: null });
  });
});
