import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { SearchX } from 'lucide-react-native';
import { useApp } from '@/providers/AppProvider';
import { fontFamily, fontWeight as fw } from '@/constants/typography';

interface EmptySearchProps {
  query: string;
  /** What is being searched, e.g. "surah" or "city". */
  noun: string;
  /** One line telling the user what to do next. */
  hint?: string;
}

/** Shown in place of an empty list when a search has no matches. */
export default function EmptySearch({ query, noun, hint }: EmptySearchProps) {
  const { theme } = useApp();
  return (
    <View style={styles.root} accessibilityRole="text">
      <View style={[styles.iconWrap, { backgroundColor: theme.surfaceSecondary }]}>
        <SearchX size={20} color={theme.textSecondary} strokeWidth={1.8} />
      </View>
      <Text style={[styles.title, { color: theme.text }]}>
        No {noun} matches &ldquo;{query.trim()}&rdquo;
      </Text>
      {hint ? <Text style={[styles.hint, { color: theme.textSecondary }]}>{hint}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { alignItems: 'center', paddingVertical: 40, paddingHorizontal: 24 },
  iconWrap: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  title: { fontFamily: fontFamily.system, fontSize: 15, fontWeight: fw.medium, textAlign: 'center' as const },
  hint: { fontFamily: fontFamily.system, fontSize: 13, fontWeight: fw.regular, textAlign: 'center' as const, marginTop: 6, lineHeight: 18 },
});
