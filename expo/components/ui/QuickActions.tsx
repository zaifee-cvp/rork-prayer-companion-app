import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, useWindowDimensions } from 'react-native';
import { useApp } from '@/providers/AppProvider';
import { fontFamily, fontWeight as fw } from '@/constants/typography';
import { fitsCompactRow, isRoomy, radius, space, touch } from '@/constants/layout';

export interface QuickAction {
  key: string;
  label: string;
  /** Optional second line, e.g. the surah to continue reading. */
  sublabel?: string;
  /** Spoken label when it should say more than the visible text. */
  a11yLabel?: string;
  icon: React.ReactNode;
  onPress: () => void;
}

/** Shortcut tiles: 4 in a row on normal phones, otherwise a 2x2 grid. Text wraps,
 * it is never shrunk. `compact` trims the tile height so Home fits one screen. */
export default function QuickActions({ actions, compact }: { actions: QuickAction[]; compact?: boolean }) {
  const { theme } = useApp();
  const { width, fontScale } = useWindowDimensions();
  const fourUp = compact ? fitsCompactRow(width, fontScale) : isRoomy(width, fontScale);
  return (
    <View style={styles.grid}>
      {actions.map((a) => (
        <TouchableOpacity
          key={a.key}
          onPress={a.onPress}
          activeOpacity={0.75}
          style={[
            styles.tile,
            compact && styles.tileCompact,
            { backgroundColor: theme.surface, shadowColor: theme.shadow },
            fourUp ? styles.quarter : styles.half,
          ]}
          accessibilityRole="button"
          accessibilityLabel={a.a11yLabel ?? a.label}
          testID={`quick-${a.key}`}
        >
          {a.icon}
          <Text style={[styles.label, compact && styles.labelCompact, { color: theme.text }]}>{a.label}</Text>
          {a.sublabel ? (
            <Text style={[styles.sublabel, { color: theme.accentText }]}>{a.sublabel}</Text>
          ) : null}
        </TouchableOpacity>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row' as const, flexWrap: 'wrap' as const, gap: space.md },
  tile: {
    minHeight: 96,
    minWidth: touch.min,
    borderRadius: radius.tile + 2,
    paddingVertical: space.lg,
    paddingHorizontal: space.sm,
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.sm,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 1,
    shadowRadius: 10,
    elevation: 1,
  },
  tileCompact: { minHeight: 72, paddingVertical: 10, paddingHorizontal: space.xs, gap: 5 },
  // flexBasis with gap: 4-up = (100% - 3 gaps) / 4; 2-up = (100% - 1 gap) / 2
  quarter: { flexBasis: '22%', flexGrow: 1 },
  half: { flexBasis: '45%', flexGrow: 1 },
  label: { fontFamily: fontFamily.system, fontSize: 14, fontWeight: fw.semibold, textAlign: 'center' as const, lineHeight: 18 },
  labelCompact: { fontSize: 13, lineHeight: 16 },
  sublabel: { fontFamily: fontFamily.system, fontSize: 12, fontWeight: fw.medium, textAlign: 'center' as const, lineHeight: 15, marginTop: -4 },
});
