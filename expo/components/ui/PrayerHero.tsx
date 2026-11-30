import React from 'react';
import { View, Text, StyleSheet, useWindowDimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Clock } from 'lucide-react-native';
import { useApp } from '@/providers/AppProvider';
import Colors from '@/constants/colors';
import { fontFamily, fontWeight as fw } from '@/constants/typography';
import { radius, space } from '@/constants/layout';
import CountdownRing from '@/components/CountdownRing';
import { HeroMosque } from '@/components/home/HomeArt';

interface PrayerHeroProps {
  /** e.g. "Next Prayer" */
  label: string;
  title: string;
  /** Formatted prayer time, e.g. "12:53 PM", or null when the day is done. */
  timeLabel: string | null;
  countdown: { hours: number; minutes: number; seconds: number } | null;
  progress: number;
  compact?: boolean;
  /** One-line strip for the Prayer tab: small ring, name, time and countdown. */
  strip?: boolean;
}

function countdownText(c: { hours: number; minutes: number; seconds: number }) {
  return `${c.hours > 0 ? `${c.hours}h ` : ''}${c.minutes}m ${c.seconds}s`;
}

/** Next-prayer card: deep sage gradient, name, live countdown and a gold progress ring with the time. */
export default function PrayerHero({ label, title, timeLabel, countdown, progress, compact, strip }: PrayerHeroProps) {
  const { theme } = useApp();
  const { fontScale } = useWindowDimensions();
  // The ring grows with the system font size so the time inside never clips.
  const ring = Math.round((compact ? 84 : 112) * Math.min(Math.max(fontScale, 1), 1.4));
  const a11y = countdown
    ? `${label} ${title} at ${timeLabel}, ${countdown.hours} hours ${countdown.minutes} minutes remaining`
    : `${label}: ${title}`;

  if (strip) {
    return (
      <LinearGradient
        colors={[theme.heroFrom, theme.heroTo]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.strip}
        accessible
        accessibilityLabel={a11y}
      >
        <CountdownRing progress={progress} size={40} strokeWidth={4} color={Colors.goldLight} bgColor="rgba(255,255,255,0.18)">
          <Clock size={16} color="#FFFFFF" strokeWidth={2} />
        </CountdownRing>
        <View style={styles.stripText}>
          <Text style={styles.stripLabel}>{label}</Text>
          <Text style={styles.stripTitle}>
            {title}
            {timeLabel ? <Text style={styles.stripTime}>{`  ${timeLabel}`}</Text> : null}
          </Text>
        </View>
        {countdown ? <Text style={styles.stripCountdown}>{countdownText(countdown)}</Text> : null}
      </LinearGradient>
    );
  }

  return (
    <LinearGradient
      colors={[theme.heroFrom, theme.heroTo]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[styles.card, compact && styles.compact]}
      accessible
      accessibilityLabel={a11y}
    >
      <View style={styles.decor} pointerEvents="none" importantForAccessibility="no-hide-descendants">
        <HeroMosque width={150} height={110} color="rgba(255,255,255,0.10)" />
      </View>
      <View style={styles.text}>
        <Text style={styles.label}>{label}</Text>
        <Text style={[styles.title, compact && styles.titleCompact]}>{title}</Text>
        {countdown ? (
          <View style={styles.countdownRow}>
            <Clock size={16} color="rgba(255,255,255,0.9)" strokeWidth={1.8} />
            <Text style={styles.countdown}>
              <Text style={styles.countdownStrong}>{countdownText(countdown)}</Text> remaining
            </Text>
          </View>
        ) : null}
      </View>
      {timeLabel ? (
        <CountdownRing progress={progress} size={ring} strokeWidth={6} color={Colors.goldLight} bgColor="rgba(255,255,255,0.18)">
          <View style={[styles.ringInner, { width: ring - 22, height: ring - 22, borderRadius: (ring - 22) / 2 }]}>
            <Text style={styles.ringTime}>{timeLabel}</Text>
          </View>
        </CountdownRing>
      ) : null}
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.card + 4,
    padding: space.xl,
    flexDirection: 'row' as const,
    flexWrap: 'wrap' as const,
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.lg,
    overflow: 'hidden',
  },
  compact: { paddingVertical: space.md + 2, paddingHorizontal: space.lg },
  decor: { position: 'absolute' as const, right: 96, bottom: -8 },
  text: { flexGrow: 1, flexShrink: 1, flexBasis: 150 },
  label: { fontFamily: fontFamily.system, color: 'rgba(255,255,255,0.92)', fontSize: 15, fontWeight: fw.medium },
  title: { fontFamily: fontFamily.system, color: '#FFFFFF', fontSize: 40, fontWeight: fw.bold, letterSpacing: -0.8, marginTop: 2 },
  titleCompact: { fontSize: 30 },
  countdownRow: { flexDirection: 'row' as const, alignItems: 'center', gap: 6, marginTop: 6, flexWrap: 'wrap' as const },
  countdown: { fontFamily: fontFamily.system, color: 'rgba(255,255,255,0.92)', fontSize: 14, fontWeight: fw.regular, flexShrink: 1 },
  countdownStrong: { fontSize: 18, fontWeight: fw.bold, color: '#FFFFFF', fontVariant: ['tabular-nums'] },
  ringInner: { backgroundColor: 'rgba(0,0,0,0.18)', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 6 },
  strip: {
    borderRadius: radius.card,
    paddingVertical: space.md,
    paddingHorizontal: space.lg,
    flexDirection: 'row' as const,
    flexWrap: 'wrap' as const,
    alignItems: 'center',
    columnGap: space.md,
    rowGap: space.xs,
  },
  stripText: { flexGrow: 1, flexShrink: 1, flexBasis: 120 },
  stripLabel: { fontFamily: fontFamily.system, color: 'rgba(255,255,255,0.92)', fontSize: 13, fontWeight: fw.medium },
  stripTitle: { fontFamily: fontFamily.system, color: '#FFFFFF', fontSize: 20, fontWeight: fw.bold, letterSpacing: -0.3 },
  stripTime: { fontSize: 16, fontWeight: fw.semibold, color: 'rgba(255,255,255,0.95)' },
  stripCountdown: { fontFamily: fontFamily.system, color: '#FFFFFF', fontSize: 17, fontWeight: fw.bold, fontVariant: ['tabular-nums'] },
  ringTime: { fontFamily: fontFamily.system, color: '#FFFFFF', fontSize: 16, fontWeight: fw.bold, textAlign: 'center' as const },
});
