import { renderHook, act } from '@testing-library/react-native';
import { AUTO_TUCK_MS, openRail, tuckRail, useRailOpen } from '@/lib/railVisibility';

describe('railVisibility', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    act(() => tuckRail());
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('opens and tucks', () => {
    const { result } = renderHook(() => useRailOpen());
    expect(result.current).toBe(false);

    act(() => openRail());
    expect(result.current).toBe(true);

    act(() => tuckRail());
    expect(result.current).toBe(false);
  });

  it('tucks itself after AUTO_TUCK_MS', () => {
    const { result } = renderHook(() => useRailOpen());
    act(() => openRail());

    act(() => jest.advanceTimersByTime(AUTO_TUCK_MS - 1));
    expect(result.current).toBe(true);

    act(() => jest.advanceTimersByTime(1));
    expect(result.current).toBe(false);
  });

  it('restarts the timer when opened again', () => {
    const { result } = renderHook(() => useRailOpen());
    act(() => openRail());
    act(() => jest.advanceTimersByTime(AUTO_TUCK_MS - 100));

    act(() => openRail());
    act(() => jest.advanceTimersByTime(AUTO_TUCK_MS - 100));
    expect(result.current).toBe(true);

    act(() => jest.advanceTimersByTime(100));
    expect(result.current).toBe(false);
  });

  it('a manual tuck cancels the timer', () => {
    const { result } = renderHook(() => useRailOpen());
    act(() => openRail());
    act(() => tuckRail());
    act(() => openRail());
    act(() => jest.advanceTimersByTime(AUTO_TUCK_MS - 1));
    expect(result.current).toBe(true);
  });
});
