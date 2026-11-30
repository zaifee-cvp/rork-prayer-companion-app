import React, { useEffect, useRef, useMemo } from 'react';
import { View, Text, StyleSheet, Animated, Easing, TouchableOpacity, ScrollView, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Line, G, Text as SvgText, Rect } from 'react-native-svg';
import { Navigation, MapPin, AlertCircle, RefreshCw, Check, Info, CornerUpLeft, CornerUpRight } from 'lucide-react-native';
import { useIsFocused } from '@react-navigation/native';
import { useCompassHeading } from '@/hooks/useCompassHeading';
import { useApp } from '@/providers/AppProvider';
import Colors from '@/constants/colors';
import { fontFamily, fontWeight as fw } from '@/constants/typography';
import { radius as R, screenPadding, space, touch } from '@/constants/layout';
import { calculateQiblaDirection, calculateDistance } from '@/utils/qibla';
import SectionCard from '@/components/ui/SectionCard';
import { accuracyLabel, turnInstruction } from '@/components/ui/qibla-status';

const DIRECTIONS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];

export default function QiblaScreen() {
  const { theme, isDark, city } = useApp();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const isFocused = useIsFocused();
  // Sensors run only while this tab is visible; heading is corrected to true north.
  const { heading, error, accuracy, retry } = useCompassHeading(isFocused, city.declination);
  const rotateAnim = useRef(new Animated.Value(0)).current;
  const prevTarget = useRef<number>(0);

  const qiblaAngle = useMemo(() => calculateQiblaDirection(city.lat, city.lng), [city.lat, city.lng]);
  const distance = useMemo(() => calculateDistance(city.lat, city.lng, 21.4225, 39.8262), [city.lat, city.lng]);
  const turn = turnInstruction(qiblaAngle, heading);

  // Rotate the dial by -heading, taking the short way round across 0/360.
  useEffect(() => {
    if (heading === null) return;
    let diff = -heading - prevTarget.current;
    diff = ((((diff % 360) + 360) % 360) + 180) % 360 - 180; // normalise to [-180, 180)
    const next = prevTarget.current + diff;
    prevTarget.current = next;
    Animated.timing(rotateAnim, { toValue: next, duration: 200, easing: Easing.out(Easing.quad), useNativeDriver: true }).start();
  }, [heading, rotateAnim]);
  const rotation = rotateAnim.interpolate({ inputRange: [-36000, 36000], outputRange: ['-36000deg', '36000deg'] });

  const size = Math.min(width - screenPadding * 2 - space.lg * 2, 320);
  const c = size / 2;
  const r = size / 2 - 30;
  const qRad = ((qiblaAngle - 90) * Math.PI) / 180;
  const kDist = r * 0.78;
  const kx = c + kDist * Math.cos(qRad);
  const ky = c + kDist * Math.sin(qRad);
  const faint = isDark ? 'rgba(255,255,255,0.14)' : 'rgba(0,0,0,0.10)';
  const ink = isDark ? '#D9D9DB' : '#4A4A4D';
  const needle = turn?.aligned ? Colors.primaryFill : Colors.primary;

  const statusText = heading === null ? (error ? 'Compass unavailable' : 'Starting compass…') : accuracyLabel(accuracy);
  const statusColor = heading === null ? theme.textSecondary : accuracy === 'high' ? theme.accentText : accuracy === 'medium' ? theme.goldText : theme.dangerText;
  const needsCalibration = heading !== null && accuracy !== 'high';

  const dial = (
    <Svg width={size} height={size}>
      <Circle cx={c} cy={c} r={r} stroke={faint} strokeWidth={1.5} fill="none" />
      <Circle cx={c} cy={c} r={r * 0.62} stroke={faint} strokeWidth={1} strokeDasharray="2,4" fill="none" />
      {Array.from({ length: 72 }).map((_, i) => {
        const a = ((i * 5 - 90) * Math.PI) / 180;
        const major = i % 9 === 0;
        const len = major ? 9 : i % 2 === 0 ? 5 : 3;
        return (
          <Line
            key={`t${i}`}
            x1={c + (r - len) * Math.cos(a)} y1={c + (r - len) * Math.sin(a)}
            x2={c + r * Math.cos(a)} y2={c + r * Math.sin(a)}
            stroke={i === 0 ? '#D0453A' : faint}
            strokeWidth={major ? 2 : 1}
          />
        );
      })}
      {DIRECTIONS.map((dir, i) => {
        const a = ((i * 45 - 90) * Math.PI) / 180;
        const tr = r + 16;
        const cardinal = i % 2 === 0;
        return (
          <SvgText
            key={dir}
            x={c + tr * Math.cos(a)} y={c + tr * Math.sin(a) + 5}
            textAnchor="middle"
            fontSize={cardinal ? 16 : 11}
            fontWeight={cardinal ? '700' : '500'}
            fill={dir === 'N' ? '#D0453A' : ink}
          >
            {dir}
          </SvgText>
        );
      })}
      <Line x1={c} y1={c} x2={kx} y2={ky} stroke={needle} strokeWidth={3.5} strokeLinecap="round" />
      <Circle cx={c} cy={c} r={6} fill={needle} />
      {/* Kaaba marker */}
      <Circle cx={kx} cy={ky} r={17} fill="#E3B341" stroke={isDark ? '#2A2A2C' : '#FFFFFF'} strokeWidth={3} />
      <Rect x={kx - 8} y={ky - 8} width={16} height={16} rx={1.5} fill="#1A1A1C" />
      <Rect x={kx - 8} y={ky - 3.5} width={16} height={2.5} fill="#E3B341" />
    </Svg>
  );

  return (
    <ScrollView
      style={[styles.root, { backgroundColor: theme.background }]}
      contentContainerStyle={[styles.container, { paddingTop: insets.top + space.md }]}
      showsVerticalScrollIndicator={false}
    >
      <Text style={[styles.title, { color: theme.text }]} accessibilityRole="header">Qibla</Text>
      <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
        Direction to the Kaaba from {city.name}
      </Text>

      {turn ? (
        <View
          style={[styles.turn, { backgroundColor: turn.aligned ? theme.active : theme.surface, shadowColor: theme.shadow }]}
          accessibilityLiveRegion="polite"
          accessible
          accessibilityLabel={turn.text}
        >
          {turn.aligned ? (
            <Check size={22} color={theme.accentText} strokeWidth={2.4} />
          ) : turn.text.startsWith('Turn left') ? (
            <CornerUpLeft size={22} color={theme.text} strokeWidth={2} />
          ) : (
            <CornerUpRight size={22} color={theme.text} strokeWidth={2} />
          )}
          <Text style={[styles.turnText, { color: turn.aligned ? theme.accentText : theme.text }]}>{turn.text}</Text>
        </View>
      ) : null}

      <SectionCard style={styles.compassCard}>
        <View importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
          {heading !== null ? <Animated.View style={{ transform: [{ rotate: rotation }] }}>{dial}</Animated.View> : dial}
        </View>
        <View style={styles.statusRow}>
          <View style={[styles.chip, { backgroundColor: theme.active }]}>
            <View style={[styles.dot, { backgroundColor: statusColor }]} />
            <Text style={[styles.chipText, { color: statusColor }]}>{statusText}</Text>
          </View>
          <TouchableOpacity
            onPress={retry}
            style={[styles.recal, { borderColor: theme.border }]}
            accessibilityRole="button"
            accessibilityLabel="Restart compass"
            testID="qibla-retry"
          >
            <RefreshCw size={16} color={theme.text} strokeWidth={1.8} />
            <Text style={[styles.recalText, { color: theme.text }]}>Restart</Text>
          </TouchableOpacity>
        </View>
        {heading !== null ? (
          <Text style={[styles.headingText, { color: theme.textSecondary }]}>
            Phone heading {Math.round(heading)}° (true north)
          </Text>
        ) : null}
      </SectionCard>

      {error && (
        <TouchableOpacity
          style={[styles.notice, { backgroundColor: isDark ? 'rgba(224,112,104,0.10)' : 'rgba(189,77,69,0.07)' }]}
          onPress={retry}
          activeOpacity={0.7}
          accessibilityRole="button"
          accessibilityLabel={`${error} Tap to try again`}
        >
          <AlertCircle size={18} color={theme.dangerText} strokeWidth={1.8} />
          <Text style={[styles.noticeText, { color: theme.dangerText }]}>
            {error} The bearing below is still correct; use it with a separate compass.
          </Text>
        </TouchableOpacity>
      )}

      <View style={styles.infoGrid}>
        <SectionCard style={styles.infoCard}>
          <Navigation size={18} color={theme.accentText} strokeWidth={1.8} />
          <Text style={[styles.infoLabel, { color: theme.textSecondary }]}>Qibla bearing</Text>
          <Text style={[styles.infoValue, { color: theme.text }]}>{qiblaAngle.toFixed(1)}°</Text>
          <Text style={[styles.infoSub, { color: theme.textSecondary }]}>from true north</Text>
        </SectionCard>
        <SectionCard style={styles.infoCard}>
          <MapPin size={18} color={theme.goldText} strokeWidth={1.8} />
          <Text style={[styles.infoLabel, { color: theme.textSecondary }]}>Distance to Kaaba</Text>
          <Text style={[styles.infoValue, { color: theme.text }]}>{Math.round(distance).toLocaleString()} km</Text>
          <Text style={[styles.infoSub, { color: theme.textSecondary }]}>great-circle</Text>
        </SectionCard>
      </View>

      <SectionCard>
        <View style={styles.guideHead}>
          <Info size={18} color={theme.accentText} strokeWidth={1.8} />
          <Text style={[styles.guideTitle, { color: theme.text }]}>
            {needsCalibration ? 'Calibrate your compass' : 'For a reliable reading'}
          </Text>
        </View>
        {[
          'Hold the phone flat, screen facing up.',
          'Move away from metal, magnets, cars and electronics.',
          needsCalibration ? 'Move the phone in a figure-8 a few times, then tap Restart.' : 'If the needle drifts, move the phone in a figure-8 and tap Restart.',
        ].map((t) => (
          <Text key={t} style={[styles.guideItem, { color: theme.textSecondary }]}>{'•'}  {t}</Text>
        ))}
      </SectionCard>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  container: { paddingHorizontal: screenPadding, paddingBottom: space.xxl, gap: space.lg },
  title: { fontFamily: fontFamily.system, fontSize: 28, fontWeight: fw.bold, letterSpacing: -0.4 },
  subtitle: { fontFamily: fontFamily.system, fontSize: 14, fontWeight: fw.regular, marginTop: -space.md },
  turn: {
    flexDirection: 'row' as const,
    alignItems: 'center',
    gap: space.md,
    padding: space.lg,
    borderRadius: R.card,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 14,
    elevation: 2,
  },
  turnText: { fontFamily: fontFamily.system, fontSize: 20, fontWeight: fw.bold, flexShrink: 1 },
  compassCard: { alignItems: 'center' },
  statusRow: { flexDirection: 'row' as const, flexWrap: 'wrap' as const, alignItems: 'center', justifyContent: 'center', gap: space.md, marginTop: space.md },
  chip: { flexDirection: 'row' as const, alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 8, borderRadius: R.pill },
  dot: { width: 8, height: 8, borderRadius: 4 },
  chipText: { fontFamily: fontFamily.system, fontSize: 14, fontWeight: fw.semibold },
  recal: { flexDirection: 'row' as const, alignItems: 'center', gap: 6, minHeight: touch.min, paddingHorizontal: space.lg, borderRadius: R.pill, borderWidth: 1 },
  recalText: { fontFamily: fontFamily.system, fontSize: 14, fontWeight: fw.semibold },
  headingText: { fontFamily: fontFamily.system, fontSize: 13, fontWeight: fw.regular, marginTop: space.sm },
  notice: { flexDirection: 'row' as const, alignItems: 'flex-start', gap: space.sm, borderRadius: R.tile, padding: space.lg },
  noticeText: { fontFamily: fontFamily.system, fontSize: 14, fontWeight: fw.regular, flex: 1, lineHeight: 20 },
  infoGrid: { flexDirection: 'row' as const, flexWrap: 'wrap' as const, gap: space.md },
  infoCard: { flexGrow: 1, flexBasis: 150, gap: 4 },
  infoLabel: { fontFamily: fontFamily.system, fontSize: 13, fontWeight: fw.medium, marginTop: 4 },
  infoValue: { fontFamily: fontFamily.system, fontSize: 22, fontWeight: fw.bold, letterSpacing: -0.4 },
  infoSub: { fontFamily: fontFamily.system, fontSize: 12, fontWeight: fw.regular },
  guideHead: { flexDirection: 'row' as const, alignItems: 'center', gap: space.sm, marginBottom: space.sm },
  guideTitle: { fontFamily: fontFamily.system, fontSize: 16, fontWeight: fw.semibold, flexShrink: 1 },
  guideItem: { fontFamily: fontFamily.system, fontSize: 14, fontWeight: fw.regular, lineHeight: 21 },
});
