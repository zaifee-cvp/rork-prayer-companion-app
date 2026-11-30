import React from 'react';
import { View, Text, StyleSheet, ViewStyle, StyleProp } from 'react-native';
import { useApp } from '@/providers/AppProvider';
import { fontFamily, fontWeight as fw } from '@/constants/typography';
import { radius, space } from '@/constants/layout';

interface SectionCardProps {
  title?: string;
  /** Element shown at the right of the title row (e.g. a date header or a link). */
  accessory?: React.ReactNode;
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  padded?: boolean;
}

/** Surface card used across screens: 20dp radius, restrained shadow, optional title row. */
export default function SectionCard({ title, accessory, children, style, padded = true }: SectionCardProps) {
  const { theme } = useApp();
  return (
    <View style={[styles.card, { backgroundColor: theme.surface, shadowColor: theme.shadow }, padded && styles.padded, style]}>
      {(title || accessory) && (
        <View style={styles.titleRow}>
          {title ? (
            <Text style={[styles.title, { color: theme.text }]} accessibilityRole="header">
              {title}
            </Text>
          ) : null}
          {accessory}
        </View>
      )}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.card,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 14,
    elevation: 2,
  },
  padded: { padding: space.lg },
  titleRow: {
    flexDirection: 'row' as const,
    flexWrap: 'wrap' as const,
    alignItems: 'center',
    justifyContent: 'space-between',
    columnGap: space.md,
    rowGap: space.sm,
    marginBottom: space.md,
  },
  title: { fontFamily: fontFamily.system, fontSize: 18, fontWeight: fw.bold, letterSpacing: -0.3, flexShrink: 1 },
});
