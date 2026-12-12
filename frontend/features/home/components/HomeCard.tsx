import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { IconSymbol } from '@/components/ui/IconSymbol';
import { Colors } from '@/constants/Colors';
import { Fonts, displayLineHeight } from '@/constants/Fonts';

/**
 * @file HomeCard.tsx
 * @description One tracker on Home: a quiet Oswald label, then a big status
 * line and a muted detail. With `onPress` the status row is a link (chevron
 * on the right); otherwise `action` sits on the right instead.
 */

interface HomeCardProps {
  title: string;
  /** Small marker next to the title, e.g. a check when done. */
  badge?: React.ReactNode;
  status: string;
  detail: string;
  /** Opens the tracker's tab; shows a chevron. */
  onPress?: () => void;
  /** Right-hand control when the row is not a link (e.g. Start, + 250). */
  action?: React.ReactNode;
  accessibilityLabel?: string;
  children?: React.ReactNode;
}

const colors = Colors.dark;

export function HomeCard({
  title,
  badge,
  status,
  detail,
  onPress,
  action,
  accessibilityLabel,
  children,
}: HomeCardProps) {
  const body = (
    <>
      <View style={styles.text}>
        <Text style={styles.status} numberOfLines={1} adjustsFontSizeToFit>
          {status}
        </Text>
        <Text style={styles.detail} numberOfLines={1}>
          {detail}
        </Text>
      </View>
      {onPress ? <IconSymbol name="chevron.right" size={20} color={colors.mutedForeground} /> : action}
    </>
  );

  return (
    <View style={styles.card} accessibilityLabel={title}>
      <View style={styles.head}>
        <Text style={styles.title} accessibilityRole="header">
          {title}
        </Text>
        {badge}
      </View>
      {onPress ? (
        <Pressable
          onPress={onPress}
          accessibilityRole="button"
          accessibilityLabel={accessibilityLabel ?? `${title}: ${status}`}
          style={({ pressed }) => [styles.row, pressed && styles.pressed]}
        >
          {body}
        </Pressable>
      ) : (
        <View style={styles.row}>{body}</View>
      )}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 18,
    backgroundColor: colors.card,
    paddingHorizontal: 18,
    paddingTop: 16,
    paddingBottom: 16,
    gap: 10,
  },
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 22 },
  title: {
    fontFamily: Fonts.display,
    fontSize: 15,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    color: colors.mutedForeground,
  },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, minHeight: 48 },
  pressed: { opacity: 0.7 },
  text: { flex: 1 },
  status: {
    fontFamily: Fonts.display,
    fontSize: 28,
    lineHeight: displayLineHeight(28),
    letterSpacing: 0.3,
    color: colors.foreground,
    fontVariant: ['tabular-nums'],
  },
  detail: { marginTop: 2, fontSize: 13, color: colors.mutedForeground },
});
