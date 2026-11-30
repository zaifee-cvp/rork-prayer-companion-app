import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { View, Text, StyleSheet, Platform, Animated, Easing, TouchableOpacity, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Line, G, Text as SvgText } from 'react-native-svg';
import { Navigation, MapPin, AlertCircle, RefreshCw, Check } from 'lucide-react-native';
import { useCompassHeading } from '@/hooks/useCompassHeading';
import { useIsFocused } from '@react-navigation/native';
import { useApp } from '@/providers/AppProvider';
import Colors from '@/constants/colors';
import { fontFamily, fontWeight as fw } from '@/constants/typography';
import { calculateQiblaDirection, calculateDistance } from '@/utils/qibla';

export default function QiblaScreen() {
  const { theme, isDark, city } = useApp();
  const insets = useSafeAreaInsets();
  const isFocused = useIsFocused();
  const { heading, error, accuracy, retry } = useCompassHeading(isFocused);
  const rotateAnim = useRef(new Animated.Value(0)).current;
  const prevTarget = useRef<number>(0);

  const qiblaAngle = useMemo(() => calculateQiblaDirection(city.lat, city.lng), [city.lat, city.lng]);
  const distance = useMemo(() => calculateDistance(city.lat, city.lng, 21.4225, 39.8262), [city.lat, city.lng]);

  const qiblaRelative = heading !== null ? ((qiblaAngle - heading) + 360) % 360 : null;
  const isPointingToQibla = qiblaRelative !== null && (qiblaRelative < 5 || qiblaRelative > 355);

  useEffect(() => {
    if (heading === null) return;
    const target = -heading;
    let diff = target - prevTarget.current;
    if (diff > 180) diff -= 360;
    if (diff < -180) diff += 360;
    const newTarget = prevTarget.current + diff;
    prevTarget.current = newTarget;
    Animated.timing(rotateAnim, { toValue: newTarget, duration: 200, easing: Easing.out(Easing.quad), useNativeDriver: true }).start();
  }, [heading, rotateAnim]);

  const compassRotation = rotateAnim.interpolate({ inputRange: [-36000, 36000], outputRange: ['-36000deg', '36000deg'] });

  const size = 260;
  const center = size / 2;
  const radius = size / 2 - 30;
  const directions = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  const qiblaRad = ((qiblaAngle - 90) * Math.PI) / 180;
  const pointerLen = radius - 10;
  const pointerEndX = center + pointerLen * Math.cos(qiblaRad);
  const pointerEndY = center + pointerLen * Math.sin(qiblaRad);
  const kaabaDist = radius * 0.75;
  const kaabaPx = center + kaabaDist * Math.cos(qiblaRad);
  const kaabaPy = center + kaabaDist * Math.sin(qiblaRad);

  const accuracyLabel = accuracy === 'high' ? 'Good' : accuracy === 'medium' ? 'Fair' : 'Calibrate';
  const accuracyColor = accuracy === 'high' ? '#6B9E91' : accuracy === 'medium' ? Colors.gold : '#D4574E';

  const renderCompassSvg = useCallback(() => (
    <Svg width={size} height={size}>
      <Circle cx={center} cy={center} r={radius} stroke={isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.08)'} strokeWidth={1.5} fill="none" />
      <Circle cx={center} cy={center} r={radius * 0.65} stroke={isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.04)'} strokeWidth={1} fill="none" />
      {directions.map((dir, i) => {
        const angle = ((i * 45 - 90) * Math.PI) / 180;
        const textR = radius + 16;
        const tx = center + textR * Math.cos(angle);
        const ty = center + textR * Math.sin(angle);
        const tickStart = center + (radius - 6) * Math.cos(angle);
        const tickEnd = center + (radius + 2) * Math.cos(angle);
        const tickSY = center + (radius - 6) * Math.sin(angle);
        const tickEY = center + (radius + 2) * Math.sin(angle);
        const isCardinal = i % 2 === 0;
        return (
          <G key={dir}>
            <Line x1={tickStart} y1={tickSY} x2={tickEnd} y2={tickEY} stroke={dir === 'N' ? '#D4574E' : (isDark ? 'rgba(255,255,255,0.22)' : 'rgba(0,0,0,0.16)')} strokeWidth={isCardinal ? 2 : 1} />
            <SvgText x={tx} y={ty + 4} textAnchor="middle" fontSize={isCardinal ? 14 : 11} fontWeight={isCardinal ? '700' : '400'} fill={dir === 'N' ? '#D4574E' : (isDark ? 'rgba(255,255,255,0.55)' : 'rgba(0,0,0,0.45)')}>
              {dir}
            </SvgText>
          </G>
        );
      })}
      {Array.from({ length: 36 }).map((_, i) => {
        if (i % 4 === 0) return null;
        const angle = ((i * 10 - 90) * Math.PI) / 180;
        const s = center + (radius - 3) * Math.cos(angle);
        const e = center + radius * Math.cos(angle);
        const sy = center + (radius - 3) * Math.sin(angle);
        const ey = center + radius * Math.sin(angle);
        return <Line key={`tick-${i}`} x1={s} y1={sy} x2={e} y2={ey} stroke={isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)'} strokeWidth={1} />;
      })}
      <Line x1={center} y1={center} x2={pointerEndX} y2={pointerEndY} stroke={isPointingToQibla ? '#6B9E91' : Colors.primary} strokeWidth={2.5} strokeLinecap="round" />
      <Circle cx={center} cy={center} r={4} fill={isPointingToQibla ? '#6B9E91' : Colors.primary} />
      <Circle cx={kaabaPx} cy={kaabaPy} r={15} fill={Colors.gold} />
      <SvgText x={kaabaPx} y={kaabaPy + 6} textAnchor="middle" fontSize={14} fontWeight="800" fill="#fff">۞</SvgText>
    </Svg>
  ), [isDark, isPointingToQibla, qiblaAngle, size, center, radius, kaabaPx, kaabaPy, pointerEndX, pointerEndY]);

  return (
    <ScrollView
      style={[styles.root, { backgroundColor: theme.background }]}
      contentContainerStyle={[styles.container, { paddingTop: insets.top + 12, paddingBottom: insets.bottom + 20 }]}
    >
      <Text style={[styles.title, { color: theme.text }]}>Qibla</Text>
      <Text style={[styles.subtitle, { color: theme.textTertiary }]}>Calibrated digital compass for precise Qibla direction.</Text>

      {isPointingToQibla && (
        <View style={[styles.alignedBadge, { backgroundColor: isDark ? 'rgba(107,158,145,0.15)' : 'rgba(107,158,145,0.1)' }]}>
          <Check size={16} color={theme.accentText} strokeWidth={2.2} />
          <Text style={[styles.alignedText, { color: theme.accentText }]}>Facing Qibla</Text>
        </View>
      )}

      <View style={[styles.compassCard, { backgroundColor: theme.surface }]}>
        {heading !== null ? (
          <Animated.View style={{ transform: [{ rotate: compassRotation }] }}>{renderCompassSvg()}</Animated.View>
        ) : (
          <View>{renderCompassSvg()}</View>
        )}
        {heading !== null && (
          <View style={styles.headingRow}>
            <Text style={[styles.headingText, { color: theme.text }]}>{Math.round(heading)}°</Text>
            <View style={[styles.accuracyDot, { backgroundColor: accuracyColor }]} />
            <Text style={[styles.accuracyText, { color: accuracyColor }]}>{accuracyLabel}</Text>
          </View>
        )}
      </View>

      {error && (
        <TouchableOpacity style={[styles.errorCard, { backgroundColor: isDark ? 'rgba(212,87,78,0.08)' : 'rgba(212,87,78,0.05)' }]} onPress={retry} activeOpacity={0.7}>
          <AlertCircle size={15} color="#D4574E" strokeWidth={1.8} />
          <Text style={[styles.errorText, { color: theme.dangerText }]}>{error}</Text>
          <RefreshCw size={14} color="#D4574E" strokeWidth={1.8} />
        </TouchableOpacity>
      )}

      <View style={[styles.infoCard, { backgroundColor: theme.surface }]}>
        <View style={styles.infoRow}>
          <Navigation size={18} color={Colors.primary} strokeWidth={1.8} />
          <View style={styles.infoContent}>
            <Text style={[styles.infoLabel, { color: theme.textTertiary }]}>Qibla Direction</Text>
            <Text style={[styles.infoValue, { color: theme.text }]}>
              {qiblaAngle.toFixed(1)}°
              {qiblaRelative !== null && (
                <Text style={{ color: theme.textSecondary, fontSize: 14, fontWeight: '400' as const }}>
                  {' '}({Math.round(qiblaRelative)}° from you)
                </Text>
              )}
            </Text>
          </View>
          <TouchableOpacity onPress={retry} style={styles.retryButton} activeOpacity={0.7} testID="qibla-retry" hitSlop={8} accessibilityRole="button" accessibilityLabel="Recalibrate compass">
            <RefreshCw size={16} color={theme.textTertiary} strokeWidth={1.8} />
          </TouchableOpacity>
        </View>
        <View style={[styles.infoDivider, { backgroundColor: theme.border }]} />
        <View style={styles.infoRow}>
          <MapPin size={18} color={Colors.gold} strokeWidth={1.8} />
          <View style={styles.infoContent}>
            <Text style={[styles.infoLabel, { color: theme.textTertiary }]}>Distance to Kaaba</Text>
            <Text style={[styles.infoValue, { color: theme.text }]}>{Math.round(distance).toLocaleString()} km</Text>
          </View>
        </View>
      </View>

      <View style={[styles.noteCard, { backgroundColor: isDark ? 'rgba(107,158,145,0.06)' : 'rgba(107,158,145,0.04)' }]}>
        <Text style={[styles.noteText, { color: theme.textSecondary }]}>
          {heading !== null
            ? 'Hold your device flat and rotate until the compass aligns with the Kaaba marker.'
            : `Showing calculated Qibla direction from ${city.name}. Hold device flat for live compass.`}
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  container: { paddingHorizontal: 24, alignItems: 'center' },
  title: { fontFamily: fontFamily.system, fontSize: 28, fontWeight: fw.bold, letterSpacing: -0.3, lineHeight: 34, alignSelf: 'flex-start', paddingTop: 8 },
  subtitle: { fontFamily: fontFamily.system, fontSize: 13, fontWeight: fw.regular, marginTop: 4, marginBottom: 20, alignSelf: 'flex-start' },
  alignedBadge: { flexDirection: 'row' as const, alignItems: 'center', gap: 6, paddingHorizontal: 16, paddingVertical: 8, borderRadius: 12, marginBottom: 12 },
  alignedText: { fontFamily: fontFamily.system, fontSize: 14, fontWeight: fw.medium },
  compassCard: { borderRadius: 14, padding: 24, marginBottom: 16, alignItems: 'center' },
  headingRow: { flexDirection: 'row' as const, alignItems: 'center', marginTop: 12, gap: 6 },
  headingText: { fontFamily: fontFamily.system, fontSize: 15, fontWeight: fw.medium },
  accuracyDot: { width: 5, height: 5, borderRadius: 3, marginLeft: 8 },
  accuracyText: { fontFamily: fontFamily.system, fontSize: 12, fontWeight: fw.medium },
  errorCard: { flexDirection: 'row' as const, alignItems: 'center', gap: 8, borderRadius: 12, padding: 12, width: '100%', marginBottom: 12 },
  errorText: { fontFamily: fontFamily.system, fontSize: 13, fontWeight: fw.regular, flex: 1 },
  infoCard: { borderRadius: 14, padding: 18, width: '100%', marginBottom: 12 },
  infoRow: { flexDirection: 'row' as const, alignItems: 'center', gap: 14, paddingVertical: 4 },
  infoContent: { flex: 1 },
  infoLabel: { fontFamily: fontFamily.system, fontSize: 12, fontWeight: fw.medium, letterSpacing: 0.3 },
  infoValue: { fontFamily: fontFamily.system, fontSize: 16, fontWeight: fw.semibold, letterSpacing: -0.2, marginTop: 2 },
  infoDivider: { height: StyleSheet.hairlineWidth, marginVertical: 12 },
  retryButton: { width: 36, height: 36, borderRadius: 12, alignItems: 'center' as const, justifyContent: 'center' as const },
  noteCard: { borderRadius: 12, padding: 14, width: '100%' },
  noteText: { fontFamily: fontFamily.system, fontSize: 13, fontWeight: fw.regular, lineHeight: 18 },
});
