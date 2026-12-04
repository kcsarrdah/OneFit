import React from 'react';
import { StyleSheet, View } from 'react-native';
import { BlurView } from 'expo-blur';
import { GlassmorphismColors } from '@/constants/Colors';

/**
 * @file GlassPanel.tsx
 * @description The liquid glass behind a floating panel (tab bar, section
 * rail): a real blur of what is underneath, the iron tint over it, and a
 * light rim. Fills its parent and clips itself to `radius`, so the parent
 * can keep its shadow unclipped.
 */

const glass = GlassmorphismColors.dark;

export function GlassPanel({ radius }: { radius: number }) {
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.clip, { borderRadius: radius }]}>
      <BlurView tint="dark" intensity={glass.blur} style={StyleSheet.absoluteFill} />
      {/* The tint over the blur keeps icons readable on bright content. */}
      <View style={[StyleSheet.absoluteFill, { backgroundColor: glass.tint }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  clip: { overflow: 'hidden', borderWidth: StyleSheet.hairlineWidth, borderColor: glass.rim },
});
