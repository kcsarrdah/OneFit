import React from 'react';
import { Pressable, StyleSheet, TouchableOpacity, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { IconSymbol } from './IconSymbol';
import { GlassPanel } from './GlassPanel';
import { GlassmorphismColors } from '@/constants/Colors';
import { openRail, tuckRail, useRailOpen } from '@/lib/railVisibility';
import type { SidebarOption } from '@/contexts/NavigationContext';

/**
 * @file SectionRail.tsx
 * @description The tab's sections as a slim glass icon rail on the left
 * edge, centred between the header and the tab bar. It tucks away to a thin
 * glass sliver with a chalk grip when you swipe it left, scroll, or after a
 * few seconds, so it never sits on content for long; tap or swipe right on
 * the grip to bring it back.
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
/** How far, or how fast, a drag must go to tuck or open the rail. */
const SWIPE_DISTANCE = 24;
const SWIPE_VELOCITY = 400;
const TUCKED_X = -(LEFT + RAIL_WIDTH - SLIVER);

export function SectionRail({ options, current, tabKey, onSelect, isGlobal }: SectionRailProps) {
  const insets = useSafeAreaInsets();
  const reduceMotion = useReducedMotion();
  const open = useRailOpen();

  // Show the rail when a tab opens, so its sections are discoverable; it
  // tucks itself a few seconds later.
  React.useEffect(() => openRail(), [tabKey]);

  // The rail follows a leftward drag; let go far or fast enough and it tucks.
  const drag = useSharedValue(0);
  const swipeAway = Gesture.Pan()
    .enabled(open)
    .activeOffsetX([-10, 10])
    .onUpdate((e) => {
      drag.value = Math.min(0, Math.max(TUCKED_X, e.translationX));
    })
    .onEnd((e) => {
      if (e.translationX < -SWIPE_DISTANCE || e.velocityX < -SWIPE_VELOCITY) runOnJS(tuckRail)();
      drag.value = reduceMotion ? 0 : withSpring(0, SPRING);
    });
  // Tucked: a rightward swipe on the edge strip opens it, as a tap does.
  const swipeOpen = Gesture.Pan()
    .activeOffsetX(10)
    .onEnd((e) => {
      if (e.translationX > SWIPE_DISTANCE || e.velocityX > SWIPE_VELOCITY) runOnJS(openRail)();
    });

  const railStyle = useAnimatedStyle(() => {
    const x = open ? 0 : TUCKED_X;
    return { transform: [{ translateX: reduceMotion ? x : withSpring(x, SPRING) }] };
  }, [open, reduceMotion]);
  // The drag rides on top of the open/tucked position, in a view of its own:
  // an animation and a number cannot be added in one transform.
  const dragStyle = useAnimatedStyle(() => ({ transform: [{ translateX: drag.value }] }));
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
        <GestureDetector gesture={swipeAway}>
          <Animated.View style={dragStyle}>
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
          </Animated.View>
        </GestureDetector>

        {/* Tucked: a chalk grip marks where the sections went. */}
        <Animated.View pointerEvents="none" style={[styles.grip, { top: height / 2 - GRIP / 2 }, gripStyle]} />

        {/* Tucked: a 28 pt wide strip along the edge brings it back, by tap or swipe. */}
        {!open && (
          <GestureDetector gesture={swipeOpen}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Show sections"
              onPress={openRail}
              style={[styles.reveal, { height }]}
            />
          </GestureDetector>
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
  grip: {
    position: 'absolute',
    left: 3,
    width: 4,
    height: GRIP,
    borderRadius: 2,
    backgroundColor: 'rgba(243, 236, 228, 0.6)',
  },
});
