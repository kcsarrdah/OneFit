import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BigNumber } from '@/components/ui/BigNumber';
import { IconSymbol } from '@/components/ui/IconSymbol';
import { Stepper } from '@/components/ui/Stepper';
import { Colors } from '@/constants/Colors';
import { Fonts } from '@/constants/Fonts';
import type { Exercise, WeightUnit, WorkoutSet } from '../types';
import {
  formatWeight,
  nudge,
  setsLine,
  weightCaption,
  weightStep,
  type LastPerformance,
  type SetNumbers,
} from '../lib/setLogging';

/**
 * The set being entered: the exercise, last time's sets, two huge numbers and
 * their steppers. SetLogger wraps it in the swipe-to-log sheet.
 */
export function SetEntryScreen({
  exercise,
  today,
  last,
  unit,
  numbers,
  setNumbers,
  onBack,
}: {
  exercise: Exercise;
  today: WorkoutSet[];
  last: LastPerformance | null;
  unit: WeightUnit;
  numbers: SetNumbers;
  setNumbers: React.Dispatch<React.SetStateAction<SetNumbers>>;
  onBack: () => void;
}) {
  const colors = Colors.dark;
  const insets = useSafeAreaInsets();
  const step = weightStep(exercise.equipment, unit);

  return (
    <View style={[styles.entry, { paddingTop: insets.top + 4 }]}>
      <View style={styles.header}>
        <Pressable
          onPress={onBack}
          accessibilityRole="button"
          accessibilityLabel="Back to exercises"
          style={styles.headerButton}
          hitSlop={8}
        >
          <IconSymbol name="chevron.left" size={28} color={colors.foreground} />
        </Pressable>
        <Text style={[styles.headerText, { color: colors.mutedForeground }]}>Set {today.length + 1}</Text>
        <View style={styles.headerButton} />
      </View>

      <Pressable
        onPress={onBack}
        accessibilityRole="button"
        accessibilityLabel={`${exercise.name}, change exercise`}
        style={styles.titleWrap}
      >
        <Text style={[styles.title, { color: colors.foreground }]} numberOfLines={2}>
          {exercise.name}
        </Text>
        <IconSymbol name="chevron.down" size={22} color={colors.mutedForeground} />
      </Pressable>
      <Text style={[styles.lastTime, { color: colors.mutedForeground }]} numberOfLines={1}>
        {setsLine(today, last)}
      </Text>

      <View style={styles.numbers}>
        <BigNumber
          name="Weight"
          value={numbers.weight}
          caption={weightCaption(exercise.equipment, unit)}
          max={unit === 'kg' ? 500 : 1100}
          decimal
          format={formatWeight}
          onChange={(weight) => setNumbers((n) => ({ ...n, weight }))}
        />
        <Text style={[styles.times, { color: colors.tabIconDefault }]}>×</Text>
        <BigNumber
          name="Reps"
          value={numbers.reps}
          caption="REPS"
          max={200}
          onChange={(reps) => setNumbers((n) => ({ ...n, reps: Math.max(1, Math.round(reps)) }))}
        />
      </View>

      <View style={styles.steppers}>
        <Stepper
          name="weight"
          step={`${formatWeight(step)} ${unit}`}
          onDecrement={() => setNumbers((n) => ({ ...n, weight: nudge(n.weight, -step) }))}
          onIncrement={() => setNumbers((n) => ({ ...n, weight: nudge(n.weight, step) }))}
        />
        <Stepper
          name="reps"
          step="1 rep"
          onDecrement={() => setNumbers((n) => ({ ...n, reps: nudge(n.reps, -1, 1, 200) }))}
          onIncrement={() => setNumbers((n) => ({ ...n, reps: nudge(n.reps, 1, 1, 200) }))}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  entry: { flex: 1, paddingHorizontal: 16 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerButton: { minWidth: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  headerText: { fontSize: 15, fontWeight: '600' },
  titleWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    marginTop: 12,
    minHeight: 48,
    paddingHorizontal: 24,
  },
  // Long names ("Incline Bench Press") wrap to two lines rather than truncate.
  title: {
    flexShrink: 1,
    fontFamily: Fonts.display,
    fontSize: 32,
    lineHeight: 36,
    letterSpacing: 0.4,
    textAlign: 'center',
    textTransform: 'uppercase',
  },
  lastTime: { textAlign: 'center', fontSize: 15, marginTop: 2 },
  numbers: {
    marginTop: 44,
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'center',
    gap: 8,
  },
  times: { fontFamily: Fonts.display, fontSize: 40, marginTop: 40 },
  steppers: { flexDirection: 'row', gap: 12, marginTop: 36, paddingHorizontal: 4 },
});
