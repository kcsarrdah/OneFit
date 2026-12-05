import { formatRestClock, restRemaining } from '@/features/workouts/lib/rest';

describe('restRemaining', () => {
  const start = 1_000_000;

  it('counts whole seconds down from the rest length', () => {
    expect(restRemaining(start, start, 120)).toBe(120);
    expect(restRemaining(start + 999, start, 120)).toBe(120);
    expect(restRemaining(start + 1000, start, 120)).toBe(119);
    expect(restRemaining(start + 90_500, start, 120)).toBe(30);
  });

  it('stops at 0', () => {
    expect(restRemaining(start + 120_000, start, 120)).toBe(0);
    expect(restRemaining(start + 600_000, start, 120)).toBe(0);
  });
});

describe('formatRestClock', () => {
  it('formats m:ss with padded seconds', () => {
    expect(formatRestClock(120)).toBe('2:00');
    expect(formatRestClock(65)).toBe('1:05');
    expect(formatRestClock(5)).toBe('0:05');
    expect(formatRestClock(0)).toBe('0:00');
  });
});
