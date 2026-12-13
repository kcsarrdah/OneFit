// __tests__/features/fasting/hooks/useFastCompletion.test.ts
import { renderHook, act } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFastCompletion } from '@/features/fasting/hooks/useFastCompletion';

const HISTORY_KEY = 'fasting_history';
const storedFasts = async () => JSON.parse((await AsyncStorage.getItem(HISTORY_KEY)) ?? '[]');

// Mock useToast
jest.mock('@/hooks/useToast', () => ({
  useToast: () => ({
    toast: jest.fn(),
  }),
}));

describe('useFastCompletion', () => {
  const mockFastData = {
    startTime: Date.now() - 3600000, // 1 hour ago
    endTime: Date.now(),
    actualDurationSeconds: 3600,
    goalDurationSeconds: 16 * 3600,
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    await AsyncStorage.clear();
  });

  // ✅ Initial state
  it('should initialize with correct default state', () => {
    const { result } = renderHook(() => useFastCompletion());

    expect(result.current.showModal).toBe(false);
    expect(result.current.completedFast).toBe(null);
    expect(result.current.notes).toBe('');
    expect(result.current.isLoading).toBe(false);
  });

  // ✅ openModal functionality
  it('should open modal with fast data', () => {
    const { result } = renderHook(() => useFastCompletion());

    act(() => {
      result.current.openModal(mockFastData);
    });

    expect(result.current.showModal).toBe(true);
    expect(result.current.completedFast).toEqual(mockFastData);
    expect(result.current.notes).toBe('');
  });

  // ✅ closeModal functionality
  it('should close modal and clear state', () => {
    const { result } = renderHook(() => useFastCompletion());

    // Open modal first
    act(() => {
      result.current.openModal(mockFastData);
      result.current.setNotes('test notes');
    });

    // Close modal
    act(() => {
      result.current.closeModal();
    });

    expect(result.current.showModal).toBe(false);
    expect(result.current.completedFast).toBe(null);
    expect(result.current.notes).toBe('');
    expect(result.current.isLoading).toBe(false);
  });

  // ✅ setNotes functionality
  it('should update notes correctly', () => {
    const { result } = renderHook(() => useFastCompletion());

    act(() => {
      result.current.setNotes('My fast notes');
    });

    expect(result.current.notes).toBe('My fast notes');
  });

  // ✅ saveFast success
  it('should save the fast on the device and close', async () => {
    const { result } = renderHook(() => useFastCompletion());

    act(() => {
      result.current.openModal(mockFastData);
      result.current.setNotes('Great fast!');
    });

    await act(async () => {
      await result.current.saveFast();
    });

    expect(await storedFasts()).toEqual([{ ...mockFastData, notes: 'Great fast!' }]);
    expect(result.current.showModal).toBe(false);
    expect(result.current.completedFast).toBe(null);
  });

  // ✅ saveFast storage error
  it('should keep the fast on screen when storage fails, so it can be saved again', async () => {
    const consoleError = jest.spyOn(console, 'error').mockImplementation(() => {});
    const { result } = renderHook(() => useFastCompletion());
    (AsyncStorage.setItem as jest.Mock).mockRejectedValueOnce(new Error('Storage full'));

    act(() => {
      result.current.openModal(mockFastData);
    });

    await act(async () => {
      await result.current.saveFast();
    });

    expect(result.current.showModal).toBe(true);
    expect(result.current.completedFast).toEqual(mockFastData);
    expect(result.current.isLoading).toBe(false);

    await act(async () => {
      await result.current.saveFast();
    });

    expect(await storedFasts()).toHaveLength(1);
    expect(result.current.showModal).toBe(false);
    consoleError.mockRestore();
  });

  // ✅ saveFast with no completed fast
  it('should do nothing if no completed fast', async () => {
    const { result } = renderHook(() => useFastCompletion());

    await act(async () => {
      await result.current.saveFast();
    });

    expect(await storedFasts()).toEqual([]);
  });

  // ✅ discardFast functionality
  it('should discard fast and close modal', async () => {
    const { result } = renderHook(() => useFastCompletion());

    // Open modal first
    act(() => {
      result.current.openModal(mockFastData);
    });

    // Discard fast
    act(() => {
      result.current.discardFast();
    });

    expect(result.current.showModal).toBe(false);
    expect(result.current.completedFast).toBe(null);
    expect(result.current.notes).toBe('');
    expect(await storedFasts()).toEqual([]);
  });

  // ✅ Loading state during save
  it('should show loading state while saving', async () => {
    const { result } = renderHook(() => useFastCompletion());

    // Storage that answers only when told to
    let finishWrite: () => void;
    (AsyncStorage.setItem as jest.Mock).mockReturnValueOnce(
      new Promise<void>((resolve) => {
        finishWrite = resolve;
      }),
    );

    // Open modal
    act(() => {
      result.current.openModal(mockFastData);
    });

    // Start saving (don't await yet)
    await act(async () => {
      result.current.saveFast();
    });

    // Should be loading
    expect(result.current.isLoading).toBe(true);

    // Let the write finish
    await act(async () => {
      finishWrite!();
    });

    // Should not be loading anymore
    expect(result.current.isLoading).toBe(false);
  });
});
