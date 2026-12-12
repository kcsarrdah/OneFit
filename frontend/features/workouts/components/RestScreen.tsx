import React from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { StatusBar } from 'expo-status-bar';
import { Button } from '@/components/ui/Button';
import { IconSymbol } from '@/components/ui/IconSymbol';
import { Colors } from '@/constants/Colors';
import { Fonts, displayLineHeight } from '@/constants/Fonts';
import type { WeightUnit, WorkoutSet } from '../types';
import { formatRestClock, restRemaining } from '../lib/rest';
import { formatSets, formatWeight } from '../lib/setLogging';

/**
 * The confirmation, in the accent colour the swipe filled the screen with.
 * Ink is near-black for contrast (7.6:1 on the orange).
 */
export function RestScreen({
  exerciseName,
  today,
  unit,
  startedAt,
  seconds,
  onNextSet,
  onUndo,
  onNextExercise,
}: {
  exerciseName: string;
  today: WorkoutSet[];
  unit: WeightUnit;
  startedAt: number;
  seconds: number;
  onNextSet: () => void;
  onUndo: () => void;
  onNextExercise: () => void;
}) {
  const colors = Colors.dark;
  const ink = colors.accentForeground;
  const insets = useSafeAreaInsets();
  const [now, setNow] = React.useState(Date.now());
  const remaining = restRemaining(now, startedAt, seconds);
  const logged = today[today.length - 1];

  React.useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(id);
  }, []);
  React.useEffect(() => {
    if (remaining === 0 && Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
  }, [remaining]);

  const clock = formatRestClock(remaining);

  return (
    <View
      style={[
        styles.rest,
        { backgroundColor: colors.accent, paddingTop: insets.top + 4, paddingBottom: insets.bottom + 16 },
      ]}
    >
      {/* Dark status bar icons on the orange; the previous style returns on unmount. */}
      <StatusBar style="dark" />
      <View style={styles.header}>
        <Pressable
          onPress={onNextExercise}
          accessibilityRole="button"
          accessibilityLabel="Back to exercises"
          style={styles.headerButton}
          hitSlop={8}
        >
          <IconSymbol name="chevron.left" size={28} color={ink} />
        </Pressable>
        <Text style={[styles.headerText, { color: ink }]}>{exerciseName}</Text>
        <Pressable
          onPress={onUndo}
          accessibilityRole="button"
          accessibilityLabel="Undo this set"
          style={styles.headerButton}
          hitSlop={8}
        >
          <Text style={[styles.undo, { color: ink }]}>Undo</Text>
        </Pressable>
      </View>

      <View style={styles.restBody}>
        <Text style={[styles.loggedTitle, { color: ink }]} accessibilityRole="header">
          Set {today.length} logged
        </Text>
        {logged && (
          <Text style={[styles.loggedSub, { color: ink }]}>
            {formatWeight(logged.weight)} {unit} × {logged.reps}
          </Text>
        )}

        <View
          style={styles.clockBlock}
          accessible
          accessibilityRole="timer"
          accessibilityLabel={remaining ? `Rest, ${clock} left` : 'Rest over'}
        >
          <Text style={[styles.clockLabel, { color: ink }]}>{remaining ? 'Rest' : 'Go'}</Text>
          <Text style={[styles.clock, { color: ink }]}>{clock}</Text>
          <View style={[styles.track, { backgroundColor: 'rgba(11, 9, 8, 0.16)' }]}>
            <View style={[styles.trackFill, { backgroundColor: ink, width: `${(remaining / seconds) * 100}%` }]} />
          </View>
        </View>

        <View style={styles.chips} accessibilityLabel={`Today: ${formatSets(today)}`}>
          {today.map((s) => (
            <View key={s.id} style={[styles.chip, { backgroundColor: 'rgba(11, 9, 8, 0.12)' }]}>
              <Text style={[styles.chipText, { color: ink }]}>
                {formatWeight(s.weight)} × {s.reps}
              </Text>
            </View>
          ))}
        </View>
      </View>

      <View style={styles.restActions}>
        <Button
          variant="outline"
          onPress={onNextExercise}
          containerStyle={styles.restButtonWrap}
          style={[styles.restButton, { backgroundColor: 'transparent', borderColor: ink, borderWidth: 2 }]}
          textStyle={[styles.restButtonText, { color: ink }]}
        >
          Next exercise
        </Button>
        <Button
          onPress={onNextSet}
          containerStyle={styles.restButtonWrap}
          style={[styles.restButton, { backgroundColor: ink }]}
          textStyle={[styles.restButtonText, { color: colors.accent }]}
        >
          {`Set ${today.length + 1}`}
        </Button>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerButton: { minWidth: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  headerText: { fontSize: 15, fontWeight: '600' },
  undo: { fontSize: 16, fontWeight: '700' },
  rest: { flex: 1, paddingHorizontal: 16 },
  restBody: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingBottom: 24 },
  loggedTitle: { fontFamily: Fonts.displayBold, fontSize: 40, letterSpacing: 0.4, textTransform: 'uppercase' },
  loggedSub: { marginTop: 2, fontSize: 18, fontWeight: '600', fontVariant: ['tabular-nums'] },
  clockBlock: { alignItems: 'center', marginTop: 48, width: '100%' },
  clockLabel: { fontSize: 13, fontWeight: '800', letterSpacing: 2.4, textTransform: 'uppercase' },
  clock: {
    fontFamily: Fonts.displayBold,
    fontSize: 128,
    lineHeight: displayLineHeight(128),
    fontVariant: ['tabular-nums'],
  },
  track: { width: '72%', height: 6, borderRadius: 3, overflow: 'hidden', marginTop: 8 },
  trackFill: { height: '100%', borderRadius: 3 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8, marginTop: 40 },
  chip: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 12 },
  chipText: { fontSize: 14, fontWeight: '700', fontVariant: ['tabular-nums'] },
  restActions: { flexDirection: 'row', gap: 10 },
  restButtonWrap: { flex: 1 },
  restButton: { height: 64, borderRadius: 22 },
  restButtonText: { fontFamily: Fonts.display, fontSize: 18, letterSpacing: 1, textTransform: 'uppercase' },
});
