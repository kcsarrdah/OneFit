import React from 'react';
import { StyleSheet } from 'react-native';
import { Button } from '@/components/ui/Button';
import { IconSymbol } from '@/components/ui/IconSymbol';
import { Colors } from '@/constants/Colors';
import { Fonts } from '@/constants/Fonts';
import type { TodayWorkout } from '../lib/today';
import { HomeCard } from './HomeCard';

/**
 * @file WorkoutCard.tsx
 * @description Today's workout on Home. Not started: the last session and
 * the screen's one primary action, Start. In progress or done: a summary
 * that opens the Workouts tab.
 */

interface WorkoutCardProps {
  today: TodayWorkout;
  onOpen: () => void;
}

const colors = Colors.dark;
const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;

export function WorkoutCard({ today, onOpen }: WorkoutCardProps) {
  if (today.state === 'done') {
    return (
      <HomeCard
        title="Workout"
        badge={<IconSymbol name="checkmark" size={20} color={colors.foreground} />}
        status={`Done · ${plural(today.sets, 'set')}`}
        detail={`${plural(today.exercises, 'exercise')} · ${today.minutes} min`}
        onPress={onOpen}
      />
    );
  }
  if (today.state === 'active') {
    return (
      <HomeCard
        title="Workout"
        status={`In progress · ${plural(today.sets, 'set')}`}
        detail={`${plural(today.exercises, 'exercise')} so far`}
        onPress={onOpen}
        accessibilityLabel={`Workout in progress, ${plural(today.sets, 'set')}. Continue`}
      />
    );
  }
  return (
    <HomeCard
      title="Workout"
      status="Not started"
      detail={today.last ? `Last: ${today.last.day} · ${plural(today.last.sets, 'set')}` : 'Your first one starts here'}
      action={
        <Button
          onPress={onOpen}
          style={styles.start}
          textStyle={styles.startLabel}
          accessibilityLabel="Start a workout"
        >
          Start
        </Button>
      }
    />
  );
}

const styles = StyleSheet.create({
  start: { height: 48, paddingHorizontal: 22, borderRadius: 24, backgroundColor: colors.accent },
  startLabel: {
    fontFamily: Fonts.display,
    fontSize: 18,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    color: colors.accentForeground,
  },
});
