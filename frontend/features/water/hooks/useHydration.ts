import { useSyncExternalStore } from 'react';
import { getHydration, logWater, resetWater, subscribeHydration } from '../lib/hydrationStore';

/**
 * @file useHydration.ts
 * @description Today's water intake, the daily goal and the amount one tap
 * logs, kept on the device. Every screen that uses it shows the same shared
 * count.
 */

export function useHydration() {
  const { dailyGoal, logAmount, tally, isLoaded } = useSyncExternalStore(
    subscribeHydration,
    getHydration,
    getHydration,
  );
  return { dailyGoal, intake: tally.intake, logAmount, isLoaded, logWater, resetWater };
}
