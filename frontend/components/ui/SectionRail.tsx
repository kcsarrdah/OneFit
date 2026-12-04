import React from 'react';
import { Pressable, StyleSheet, TouchableOpacity, View } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, withSpring, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { IconSymbol } from './IconSymbol';
import { GlassPanel } from './GlassPanel';
import { GlassmorphismColors } from '@/constants/Colors';
import { openRail, useRailOpen } from '@/lib/railVisibility';
import type { SidebarOption } from '@/contexts/NavigationContext';

/**
 * @file SectionRail.tsx
 * @description The tab's sections as a slim
 * glass icon rail on the left edge, centred between the header and the tab
 * bar. It tucks away to a thin glass sliver with a chalk grip when you
 * scroll or after a few seconds, so it never sits on content for long; tap
 * the grip (or the edge) to bring it back.
 */

interface SectionRailProps {
  options: SidebarOption[];
  current: string | null;
  tabKey: string;
  onSelect: (option: SidebarOption) => void;
  isGlobal: (option: SidebarOption) => boolean;
}

const glass = GlassmorphismColors.dark;
const RAIL_WIDTH = 52;
const ITEM_HEIGHT = 48;
const PADDING = 4;
const LEFT = 8;
/** How much of the rail stays on screen when tucked. */
const SLIVER = 6;
/** Space the floating tab bar takes at the bottom (bar + its gap). */
const TAB_BAR_SPACE = 80;
const SPRING = { damping: 22, stiffness: 260 };
const GRIP = 40;

export function SectionRail({ options, current, tabKey, onSelect, isGlobal }: SectionRailProps) {
  const insets = useSafeAreaInsets();
  const reduceMotion = useReducedMotion();
  const open = useRailOpen();

  // Show the rail when a tab opens, so its sections are discoverable; it
  // tucks itself a few seconds later.
  React.useEffect(() => openRail(), [tabKey]);

  const railStyle = useAnimatedStyle(() => {
    const x = open ? 0 : -(LEFT + RAIL_WIDTH - SLIVER);
    return { transform: [{ translateX: reduceMotion ? x : withSpring(x, SPRING) }] };
  }, [open, reduceMotion]);
  const iconsStyle = useAnimatedStyle(() => {
    const o = open ? 1 : 0;
    return { opacity: reduceMotion ? o : withTiming(o, { duration: 160 }) };
  }, [open, reduceMotion]);

  const gripStyle = useAnimatedStyle(() => {
    const o = open ? 0 : 1;
    return { opacity: reduceMotion ? o : withTiming(o, { duration: 200 }) };
  }, [open, reduceMotion]);

  const height = options.length * ITEM_HEIGHT + PADDING * 2;

  return (
    <View pointerEvents="box-none" style={[styles.area, { bottom: insets.bottom + TAB_BAR_SPACE }]}>
      <View pointerEvents="box-none" style={{ height }}>
      <Animated.View style={[styles.rail, { height }, railStyle]}>
        <GlassPanel radius={RAIL_WIDTH / 2} />
        <Animated.View style={iconsStyle} pointerEvents={open ? 'auto' : 'none'}>
          {options.map((option) => {
            const isActive = current === option.id;
            const color = isActive ? glass.iconActive : isGlobal(option) ? glass.iconMuted : glass.iconInactive;
            return (
              <TouchableOpacity
                key={option.id}
                accessibilityRole="button"
                accessibilityState={isActive ? { selected: true } : {}}
                accessibilityLabel={option.label}
                onPress={() => {
                  openRail(); // restart the auto-tuck timer
                  onSelect(option);
                }}
                style={[styles.item, isActive && styles.itemActive]}
                activeOpacity={0.7}
              >
                <IconSymbol name={option.icon as any} size={isActive ? 24 : 22} color={color} />
                {option.badge && <View style={styles.badge} />}
              </TouchableOpacity>
            );
          })}
        </Animated.View>
      </Animated.View>

      {/* Tucked: a chalk grip marks where the sections went. */}
      <Animated.View pointerEvents="none" style={[styles.grip, { top: height / 2 - GRIP / 2 }, gripStyle]} />

      {/* Tucked: a 28 pt wide strip along the edge brings it back. */}
      {!open && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Show sections"
          onPress={openRail}
          style={[styles.reveal, { height }]}
        />
      )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  // Between the header and the tab bar; the rail is centred in it.
  area: { position: 'absolute', top: 0, left: 0, width: 80, justifyContent: 'center', zIndex: 1000 },
  rail: {
    marginLeft: LEFT,
    width: RAIL_WIDTH,
    paddingVertical: PADDING,
    alignItems: 'center',
    borderRadius: RAIL_WIDTH / 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.35,
    shadowRadius: 24,
  },
  item: { width: 44, height: ITEM_HEIGHT, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  itemActive: { backgroundColor: glass.activeFill },
  badge: { position: 'absolute', top: 10, right: 8, width: 8, height: 8, borderRadius: 4, backgroundColor: '#e5484d' },
  reveal: { position: 'absolute', top: 0, left: 0, width: 28 },
  grip: { position: 'absolute', left: 3, width: 4, height: GRIP, borderRadius: 2, backgroundColor: 'rgba(243, 236, 228, 0.6)' },
});
