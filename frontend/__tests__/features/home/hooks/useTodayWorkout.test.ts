import { renderHook, act } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppState } from 'react-native';
import { useTodayWorkout } from '@/features/home/hooks/useTodayWorkout';
import { WORKOUT_STORAGE_KEYS } from '@/features/workouts/constants';

jest.mock('expo-router', () => ({
  useFocusEffect: (effect: () => void) => jest.requireActual('react').useEffect(effect, [effect]),
}));

const settle = () => act(async () => void (await new Promise((resolve) => setTimeout(resolve, 10))));

describe('useTodayWorkout', () => {
  afterEach(() => jest.useRealTimers());

  it('starts the new day when the app comes back to the foreground', async () => {
    const evening = new Date(2026, 11, 11, 20, 0);
    jest.useFakeTimers({ now: evening, doNotFake: ['setTimeout', 'setInterval', 'clearInterval'] });
    await AsyncStorage.setItem(
      WORKOUT_STORAGE_KEYS.history,
      JSON.stringify([{ date: evening.toISOString(), completedSets: 12, duration: 1800, exercises: [] }]),
    );
    const { result } = renderHook(() => useTodayWorkout());
    await settle();
    expect(result.current.workout?.state).toBe('done');

    jest.setSystemTime(new Date(2026, 11, 12, 7, 30));
    const onChange = jest.mocked(AppState.addEventListener).mock.calls.map(([, listener]) => listener);
    act(() => onChange.forEach((listener) => listener('active')));
    await settle();

    expect(result.current.workout).toEqual({ state: 'none', last: { day: 'yesterday', sets: 12 } });
    expect(result.current.now.getDate()).toBe(12);
  });
});
