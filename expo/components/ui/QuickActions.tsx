import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, useWindowDimensions } from 'react-native';
import { useApp } from '@/providers/AppProvider';
import { fontFamily, fontWeight as fw } from '@/constants/typography';
import { isRoomy, radius, space, touch } from '@/constants/layout';

export interface QuickAction {
  key: string;
  label: string;
  icon: React.ReactNode;
  onPress: () => void;
}

/** Shortcut tiles: 4 in a row when roomy, otherwise a 2x2 grid (never shrinks text). */
export default function QuickActions({ actions }: { actions: QuickAction[] }) {
  const { theme } = useApp();
  const { width, fontScale } = useWindowDimensions();
  const roomy = isRoomy(width, fontScale);
  return (
    <View style={styles.grid}>
      {actions.map((a) => (
        <TouchableOpacity
          key={a.key}
          onPress={a.onPress}
          activeOpacity={0.75}
          style={[
            styles.tile,
            { backgroundColor: theme.surface, shadowColor: theme.shadow },
            roomy ? styles.quarter : styles.half,
          ]}
          accessibilityRole="button"
          accessibilityLabel={a.label}
          testID={`quick-${a.key}`}
        >
          {a.icon}
          <Text style={[styles.label, { color: theme.text }]}>{a.label}</Text>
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
  // flexBasis with gap: 4-up = (100% - 3 gaps) / 4; 2-up = (100% - 1 gap) / 2
  quarter: { flexBasis: '22%', flexGrow: 1 },
  half: { flexBasis: '45%', flexGrow: 1 },
  label: { fontFamily: fontFamily.system, fontSize: 14, fontWeight: fw.semibold, textAlign: 'center' as const, lineHeight: 18 },
});
