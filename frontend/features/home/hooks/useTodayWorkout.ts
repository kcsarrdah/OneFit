import { useCallback, useState } from 'react';
import { AppState } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from 'expo-router';
import { WORKOUT_STORAGE_KEYS } from '@/features/workouts/constants';
import type { SavedWorkout } from '@/features/workouts/types';
import { todayWorkout, type StoredSession, type TodayWorkout } from '../lib/today';

/**
 * @file useTodayWorkout.ts
 * @description Today's workout for Home, read from the Workouts tab's
 * storage every time Home comes into view: on tab focus and when the app
 * returns to the foreground, so Home never shows yesterday in the morning.
 */

async function readJson<T>(key: string): Promise<T | null> {
  const value = await AsyncStorage.getItem(key);
  return value ? (JSON.parse(value) as T) : null;
}

interface Today {
  /** When Home last came into view; the greeting and date use it too. */
  now: Date;
  /** `null` until the first read. */
  workout: TodayWorkout | null;
}

export function useTodayWorkout(): Today {
  const [today, setToday] = useState<Today>(() => ({ now: new Date(), workout: null }));

  useFocusEffect(
    useCallback(() => {
      let live = true;
      const refresh = async () => {
        const now = new Date();
        let history: SavedWorkout[] | null = null;
        let session: StoredSession | null = null;
        try {
          [history, session] = await Promise.all([
            readJson<SavedWorkout[]>(WORKOUT_STORAGE_KEYS.history),
            readJson<StoredSession>(WORKOUT_STORAGE_KEYS.currentSession),
          ]);
        } catch (error) {
          console.error('Error reading workouts for Home:', error);
        }
        if (live) setToday({ now, workout: todayWorkout(history ?? [], session, now) });
      };
      refresh();
      const subscription = AppState.addEventListener('change', (state) => {
        if (state === 'active') refresh();
      });
      return () => {
        live = false;
        subscription.remove();
      };
    }, []),
  );

  return today;
}
