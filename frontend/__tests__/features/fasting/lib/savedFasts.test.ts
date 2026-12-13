// __tests__/features/fasting/lib/savedFasts.test.ts
import AsyncStorage from '@react-native-async-storage/async-storage';
import { saveFastToDevice } from '@/features/fasting/lib/savedFasts';

const KEY = 'fasting_history';
const fast = (startTime: number) => ({
  startTime,
  endTime: startTime + 16 * 3_600_000,
  actualDurationSeconds: 16 * 3600,
  goalDurationSeconds: 16 * 3600,
  notes: '',
});
const stored = async () => JSON.parse((await AsyncStorage.getItem(KEY)) ?? '[]');

describe('saveFastToDevice', () => {
  beforeEach(() => AsyncStorage.clear());

  it('keeps earlier fasts, newest first', async () => {
    await saveFastToDevice(fast(1));
    await saveFastToDevice(fast(2));

    expect(await stored()).toEqual([fast(2), fast(1)]);
  });

  it('saves the same fast once, with its latest note', async () => {
    await saveFastToDevice(fast(1));
    await saveFastToDevice({ ...fast(1), notes: 'second try' });

    expect(await stored()).toEqual([{ ...fast(1), notes: 'second try' }]);
  });

  it('fails and leaves the stored value alone when it cannot be read', async () => {
    await AsyncStorage.setItem(KEY, 'not json');

    await expect(saveFastToDevice(fast(1))).rejects.toThrow();
    expect(await AsyncStorage.getItem(KEY)).toBe('not json');
  });
});
