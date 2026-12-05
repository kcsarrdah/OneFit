import { useCallback, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from 'expo-router';
import { WORKOUT_STORAGE_KEYS } from '@/features/workouts/constants';
import type { SavedWorkout } from '@/features/workouts/types';
import { todayWorkout, type StoredSession, type TodayWorkout } from '../lib/today';

/**
 * @file useTodayWorkout.ts
 * @description Today's workout for Home, read from the Workouts tab's
 * storage every time Home comes into view (tabs stay mounted, so a load on
 * mount alone would go stale).
 */

async function readJson<T>(key: string): Promise<T | null> {
  const value = await AsyncStorage.getItem(key);
  return value ? (JSON.parse(value) as T) : null;
}

export function useTodayWorkout(): TodayWorkout | null {
  const [today, setToday] = useState<TodayWorkout | null>(null);

  useFocusEffect(
    useCallback(() => {
      let live = true;
      Promise.all([
        readJson<SavedWorkout[]>(WORKOUT_STORAGE_KEYS.history),
        readJson<StoredSession>(WORKOUT_STORAGE_KEYS.currentSession),
      ])
        .then(([history, session]) => {
          if (live) setToday(todayWorkout(history ?? [], session));
        })
        .catch((error) => {
          console.error('Error reading workouts for Home:', error);
          if (live) setToday(todayWorkout([], null));
        });
      return () => {
        live = false;
      };
    }, []),
  );

  return today;
}
