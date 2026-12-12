import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Button } from '@/components/ui/Button';
import { Colors, WaterColors } from '@/constants/Colors';
import { Fonts } from '@/constants/Fonts';
import { useHydration } from '@/features/water/hooks/useHydration';
import { fillFraction, remaining } from '@/features/water/lib/hydration';
import { HomeCard } from './HomeCard';

/**
 * @file WaterCard.tsx
 * @description Today's water on Home: intake of the goal, a thin bar, and a
 * quiet "+ 250" so a glass is one tap from Home. Shares `useHydration` with
 * the Water tab, which stays in step.
 */

const colors = Colors.dark;

export function WaterCard() {
  const { dailyGoal, intake, logAmount, isLoaded, logWater } = useHydration();
  if (!isLoaded) return null;

  const left = remaining(intake, dailyGoal);
  const percent = Math.round(fillFraction(intake, dailyGoal) * 100);

  return (
    <HomeCard
      title="Water"
      status={`${intake.toLocaleString()} / ${dailyGoal.toLocaleString()} ml`}
      detail={left > 0 ? `${left.toLocaleString()} ml to go` : 'Goal reached'}
      action={
        <Button
          variant="outline"
          onPress={logWater}
          style={styles.log}
          textStyle={styles.logLabel}
          accessibilityLabel={`Log ${logAmount} millilitres`}
        >
          {`+ ${logAmount}`}
        </Button>
      }
    >
      <View
        style={styles.track}
        accessible
        accessibilityRole="progressbar"
        accessibilityLabel="Water today"
        accessibilityValue={{ min: 0, max: 100, now: percent }}
      >
        <View style={[styles.fill, { width: `${percent}%` }]} />
      </View>
    </HomeCard>
  );
}

const styles = StyleSheet.create({
  log: {
    height: 44,
    paddingHorizontal: 16,
    borderRadius: 22,
    borderColor: colors.input,
    backgroundColor: 'transparent',
  },
  logLabel: { fontFamily: Fonts.display, fontSize: 16, letterSpacing: 1, color: colors.foreground },
  track: { height: 8, borderRadius: 4, backgroundColor: colors.secondary, overflow: 'hidden' },
  // The water stays blue, as on the Water tab: it is the water, not UI.
  fill: { height: '100%', borderRadius: 4, backgroundColor: WaterColors.high },
});
