import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ScreenTitle } from '@/components/ui/ScreenTitle';
import { Colors, ScreenGutter } from '@/constants/Colors';
import { tuckRail } from '@/lib/railVisibility';
import { HomeCard } from '../components/HomeCard';
import { WaterCard } from '../components/WaterCard';
import { WorkoutCard } from '../components/WorkoutCard';
import { useTodayWorkout } from '../hooks/useTodayWorkout';
import { dateLine, greeting } from '../lib/today';

/**
 * @file HomeScreen.tsx
 * @description Today at a glance: a greeting and the date, then one card per
 * tracker in priority order: Workout, Nutrition, Water. Each card opens its
 * tab; Workout's Start is the screen's one primary action.
 */

const colors = Colors.dark;

export function HomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const today = useTodayWorkout();
  const now = new Date();

  return (
    <ScrollView
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 96 }]}
      onScrollBeginDrag={tuckRail}
    >
      <View style={styles.header}>
        <ScreenTitle>{greeting(now)}</ScreenTitle>
        <Text style={styles.date}>{dateLine(now)}</Text>
      </View>

      {today && <WorkoutCard today={today} onOpen={() => router.navigate('/workouts')} />}
      <HomeCard
        title="Nutrition"
        status="Nothing logged"
        detail="Meal logging is coming next"
        onPress={() => router.navigate('/nutrition')}
      />
      <WaterCard />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: ScreenGutter, paddingTop: 20, gap: 12 },
  header: { alignItems: 'center', marginBottom: 8 },
  date: { marginTop: 4, fontSize: 15, color: colors.mutedForeground },
});
