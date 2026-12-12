import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors } from '@/constants/Colors';

/**
 * @file AppHeader.tsx
 * @description The "OneFit" bar above the tabs. It is a plain view rather
 * than the native stack header: toggling the native header on iOS (it steps
 * aside in focus mode) left the content at its old height, pushing the
 * bottom of every screen under the tab bar.
 */

const colors = Colors.dark;

export function AppHeader() {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.bar, { paddingTop: insets.top }]}>
      <Text style={styles.title} accessibilityRole="header">
        OneFit
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    backgroundColor: colors.background,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  title: {
    height: 44,
    lineHeight: 44,
    textAlign: 'center',
    fontSize: 17,
    fontWeight: '600',
    color: colors.foreground,
  },
});
