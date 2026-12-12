import { AppState } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { DEFAULT_GOAL, DEFAULT_LOG_AMOUNT, WATER_STORAGE_KEYS as KEYS } from '../constants';
import {
  addIntake,
  dayKey,
  migrateToLocalDays,
  rollover,
  upsertHistory,
  type DayTally,
  type HistoryEntry,
} from './hydration';

/**
 * @file hydrationStore.ts
 * @description The one copy of today's water, shared by every screen that
 * shows it. Memory is the truth while the app runs; storage is read once and
 * then only written, so a tap can never be overwritten by an older save.
 */

export interface HydrationState {
  dailyGoal: number;
  logAmount: number;
  tally: DayTally;
  isLoaded: boolean;
}

const initialState = (): HydrationState => ({
  dailyGoal: DEFAULT_GOAL,
  logAmount: DEFAULT_LOG_AMOUNT,
  tally: { day: dayKey(), intake: 0 },
  isLoaded: false,
});

let state = initialState();
let isLoading = false;
let foreground: { remove: () => void } | null = null;
const listeners = new Set<() => void>();
// Storage work runs one step after another, so two quick changes cannot
// overwrite each other's history read-modify-write.
let queue: Promise<void> = Promise.resolve();

function publish(next: HydrationState) {
  state = next;
  listeners.forEach((listener) => listener());
}

async function readHistory(): Promise<HistoryEntry[]> {
  const stored = await AsyncStorage.getItem(KEYS.history);
  return stored ? JSON.parse(stored) : [];
}

/** Moves days stored under UTC keys to local keys, once. Returns the stored day. */
async function migrateDayKeys(storedDate: string | null): Promise<string | null> {
  if ((await AsyncStorage.getItem(KEYS.dayKeys)) === 'local') return storedDate;
  const migrated = migrateToLocalDays(storedDate, await readHistory());
  if (migrated.intakeDate) await AsyncStorage.setItem(KEYS.intakeDate, migrated.intakeDate);
  await AsyncStorage.setItem(KEYS.history, JSON.stringify(migrated.history));
  await AsyncStorage.setItem(KEYS.dayKeys, 'local');
  return migrated.intakeDate;
}

/** Writes the current state after the storage work already queued. */
function save() {
  const { tally, dailyGoal } = state;
  queue = queue.then(async () => {
    try {
      await AsyncStorage.setItem(KEYS.currentIntake, JSON.stringify(tally.intake));
      await AsyncStorage.setItem(KEYS.intakeDate, tally.day);
      const entry = { date: tally.day, intake: tally.intake, goal: dailyGoal };
      await AsyncStorage.setItem(KEYS.history, JSON.stringify(upsertHistory(await readHistory(), entry)));
    } catch (error) {
      console.error('Error saving water:', error);
    }
  });
}

/** Reads storage; the day starts from 0 if the stored intake is from another day. */
async function load() {
  const next = initialState();
  try {
    const [goal, amount, storedIntake, storedDate] = await Promise.all([
      AsyncStorage.getItem(KEYS.dailyGoal),
      AsyncStorage.getItem(KEYS.defaultLogAmount),
      AsyncStorage.getItem(KEYS.currentIntake),
      AsyncStorage.getItem(KEYS.intakeDate),
    ]);
    if (goal) next.dailyGoal = JSON.parse(goal);
    if (amount) next.logAmount = JSON.parse(amount);
    const day = await migrateDayKeys(storedDate);
    if (day && storedIntake) next.tally = rollover({ day, intake: JSON.parse(storedIntake) }, dayKey());
  } catch (error) {
    console.error('Error loading water:', error);
  }
  isLoading = false;
  publish({ ...next, isLoaded: true });
  save();
}

/** Changes today's tally and saves it. Ignored until the stored tally is in. */
function change(update: (tally: DayTally) => DayTally) {
  if (!state.isLoaded) return;
  const tally = update(state.tally);
  if (tally === state.tally) return;
  publish({ ...state, tally });
  save();
}

/** Adds one log to today, starting a new day if the date has moved on. */
export function logWater() {
  if (state.logAmount <= 0) {
    console.error('Invalid log amount. Must be positive.');
    return;
  }
  change((tally) => addIntake(tally, dayKey(), state.logAmount));
}

export function resetWater() {
  change(() => ({ day: dayKey(), intake: 0 }));
}

export const getHydration = () => state;

/** Loads for the first listener; once the last one leaves, the next load reads storage again. */
export function subscribeHydration(listener: () => void): () => void {
  listeners.add(listener);
  if (listeners.size === 1) {
    foreground = AppState.addEventListener('change', (status) => {
      if (status === 'active') change((tally) => rollover(tally, dayKey()));
    });
    if (!state.isLoaded && !isLoading) {
      isLoading = true;
      queue = queue.then(load);
    }
  }
  return () => {
    listeners.delete(listener);
    if (listeners.size > 0) return;
    foreground?.remove();
    foreground = null;
    state = initialState();
  };
}
