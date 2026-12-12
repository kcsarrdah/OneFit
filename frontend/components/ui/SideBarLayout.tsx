import React from 'react';
import { View, StyleSheet } from 'react-native';
import { AppHeader } from '@/components/ui/AppHeader';
import { VerticalTabBar } from '@/components/ui/VerticalTabBar';
import { Colors } from '@/constants/Colors';
import { useNavigation } from '@/contexts/NavigationContext';

/**
 * @file SideBarLayout.tsx
 * @description The tabs' frame: the "OneFit" header (hidden in focus mode),
 * then the screen with the section rail floating over it.
 */

export function SidebarLayout({ children }: { children: React.ReactNode }) {
  const { focusMode } = useNavigation();

  return (
    <View style={styles.container}>
      {!focusMode && <AppHeader />}
      <View style={styles.content}>
        <VerticalTabBar />
        <View style={styles.mainContent}>{children}</View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.dark.background },
  content: { flex: 1, flexDirection: 'row' },
  mainContent: { flex: 1 },
});
