import React from 'react';
import { SwipeToConfirm } from '@/components/ui/SwipeToConfirm';
import type { Exercise, WeightUnit, WorkoutSet } from '../types';
import { startingSet, type LastPerformance } from '../lib/setLogging';
import { RestScreen } from './RestScreen';
import { SetEntryScreen } from './SetEntryScreen';

/**
 * @file SetLogger.tsx
 * @description Logs one exercise's sets, Robinhood style. Two huge numbers
 * start from this exercise's own last set; steppers nudge them; the accent
 * sheet at the bottom is swiped up to log. The sheet fills the screen and the
 * rest screen carries on in that colour, with the countdown readable from
 * across the gym. "Set N" lowers the colour back into the bar, numbers kept.
 */

interface SetLoggerProps {
  exercise: Exercise;
  /** Sets already logged for this exercise in the current workout. */
  today: WorkoutSet[];
  last: LastPerformance | null;
  unit: WeightUnit;
  onLog: (weight: number, reps: number) => void;
  onUndo: () => void;
  onBack: () => void;
  restSeconds?: number;
}

type Phase = 'enter' | 'returning' | 'resting';

export function SetLogger({ exercise, today, last, unit, onLog, onUndo, onBack, restSeconds = 120 }: SetLoggerProps) {
  const [numbers, setNumbers] = React.useState(() => startingSet(exercise.equipment, today, last));
  const [phase, setPhase] = React.useState<Phase>('enter');
  const [restStartedAt, setRestStartedAt] = React.useState(0);

  const log = () => {
    onLog(numbers.weight, numbers.reps);
    setRestStartedAt(Date.now());
    setPhase('resting');
  };

  if (phase === 'resting') {
    return (
      <RestScreen
        exerciseName={exercise.name}
        today={today}
        unit={unit}
        startedAt={restStartedAt}
        seconds={restSeconds}
        onNextSet={() => setPhase('returning')}
        onUndo={() => {
          onUndo();
          setPhase('returning');
        }}
        onNextExercise={onBack}
      />
    );
  }

  return (
    <SwipeToConfirm label="Swipe up to log" onConfirm={log} enterFromFull={phase === 'returning'}>
      <SetEntryScreen
        exercise={exercise}
        today={today}
        last={last}
        unit={unit}
        numbers={numbers}
        setNumbers={setNumbers}
        onBack={onBack}
      />
    </SwipeToConfirm>
  );
}
