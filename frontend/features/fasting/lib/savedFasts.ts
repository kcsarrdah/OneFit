import AsyncStorage from '@react-native-async-storage/async-storage';
import type { SavedFast } from '../types';

/**
 * @file savedFasts.ts
 * @description Finished fasts kept on the device, newest first.
 */

const FAST_HISTORY_KEY = 'fasting_history';

/**
 * Adds a finished fast. A fast is known by its start time, so saving the same
 * one again replaces it. Rejects when the device can't read or write, leaving
 * the earlier fasts as they were.
 */
export async function saveFastToDevice(fast: SavedFast): Promise<void> {
  const stored = await AsyncStorage.getItem(FAST_HISTORY_KEY);
  const earlier: SavedFast[] = stored ? JSON.parse(stored) : [];
  const updated = [fast, ...earlier.filter((saved) => saved.startTime !== fast.startTime)];
  await AsyncStorage.setItem(FAST_HISTORY_KEY, JSON.stringify(updated));
}
