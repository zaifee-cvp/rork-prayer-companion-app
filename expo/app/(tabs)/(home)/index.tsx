import React, { useMemo, useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { BookOpen, Compass, Radio, ChevronRight, Volume2, Square } from 'lucide-react-native';
import { useApp } from '@/providers/AppProvider';
import { useReview } from '@/providers/ReviewProvider';
import { fontFamily, fontWeight as fw } from '@/constants/typography';
import { isRoomy, radius, screenPadding, space } from '@/constants/layout';
import { surahs } from '@/constants/quran-data';
import PreReviewModal from '@/components/PreReviewModal';
import RamadanBanner from '@/components/RamadanBanner';
import CityPickerModal from '@/components/CityPickerModal';
import AppHeader from '@/components/ui/AppHeader';
import PrayerHero from '@/components/ui/PrayerHero';
import SectionCard from '@/components/ui/SectionCard';
import DateHeader from '@/components/ui/DateHeader';
import PrayerRow from '@/components/ui/PrayerRow';
import QuickActions from '@/components/ui/QuickActions';
import QiblaSummaryCard from '@/components/ui/QiblaSummaryCard';
import PremiumCard from '@/components/ui/PremiumCard';
import { TasbihIcon } from '@/components/home/HomeArt';
import { formatTime, getTimeUntil, PRAYER_DISPLAY_NAMES, PrayerName } from '@/utils/prayer-times';

const PRAYER_LIST: PrayerName[] = ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'];

export default function HomeScreen() {
  const {
    theme, settings, prayerTimes, nextPrayer, hijriDate, now, isLoading,
    azanPlaying, stopAzan: handleStopAzan,
  } = useApp();
  const { checkAndTriggerReview } = useReview();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { width, fontScale } = useWindowDimensions();
  const roomy = isRoomy(width, fontScale);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const reviewCheckedRef = useRef(false);
  const [cityPickerOpen, setCityPickerOpen] = useState(false);

  const lastReadSurah = useMemo(
    () => (settings.lastReadSurah ? surahs.find((x) => x.number === settings.lastReadSurah) ?? null : null),
    [settings.lastReadSurah],
  );

  useEffect(() => {
    if (!isLoading && !settings.onboardingComplete) router.replace('/onboarding' as any);
  }, [isLoading, settings.onboardingComplete, router]);

  useEffect(() => {
    Animated.timing(fadeAnim, { toValue: 1, duration: 350, useNativeDriver: true }).start();
  }, [fadeAnim]);

  useEffect(() => {
    if (!isLoading && settings.onboardingComplete && !reviewCheckedRef.current) {
      reviewCheckedRef.current = true;
      const timer = setTimeout(() => checkAndTriggerReview(settings.isPremium), 3000);
      return () => clearTimeout(timer);
    }
  }, [isLoading, settings.onboardingComplete, settings.isPremium, checkAndTriggerReview]);

  const timeUntil = useMemo(() => (nextPrayer ? getTimeUntil(nextPrayer.time, now) : null), [nextPrayer, now]);

  // Elapsed share of the gap between the previous prayer and the next one.
  const progress = useMemo(() => {
    if (!nextPrayer || !timeUntil) return 0;
    const idx = PRAYER_LIST.indexOf(nextPrayer.name);
    if (idx <= 0) return timeUntil.totalSeconds > 0 ? 1 - timeUntil.totalSeconds / 3600 : 1;
    const prevTime = prayerTimes[PRAYER_LIST[idx - 1]];
    const total = nextPrayer.time.getTime() - prevTime.getTime();
    return Math.max(0, Math.min(1, (now.getTime() - prevTime.getTime()) / total));
  }, [nextPrayer, timeUntil, prayerTimes, now]);

  const openQuran = () => router.push((lastReadSurah ? `/quran/${lastReadSurah.number}` : '/quran') as any);
  const accent = theme.accentText;

  const quickActions = [
    { key: 'quran', label: 'Quran', icon: <BookOpen size={30} color={accent} strokeWidth={1.7} />, onPress: openQuran },
    { key: 'qibla', label: 'Qibla', icon: <Compass size={30} color={accent} strokeWidth={1.7} />, onPress: () => router.push('/qibla' as any) },
    { key: 'dhikr', label: 'Dhikr', icon: <TasbihIcon size={30} color={accent} strokeWidth={1.7} />, onPress: () => router.push('/dhikr' as any) },
    { key: 'radio', label: 'Live Quran Radio', icon: <Radio size={30} color={accent} strokeWidth={1.7} />, onPress: () => router.push('/radio' as any) },
  ];

  return (
    <View style={[styles.root, { backgroundColor: theme.background }]}>
      <Animated.ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
        style={{ opacity: fadeAnim }}
      >
        <AppHeader
          topInset={insets.top}
          onNotifications={() => router.push('/more?focus=notifications' as any)}
          onSettings={() => router.push('/more' as any)}
          onLocation={() => setCityPickerOpen(true)}
        />

        <View style={styles.body}>
          <RamadanBanner />

          {azanPlaying && (
            <TouchableOpacity
              style={[styles.azanBanner, { backgroundColor: theme.active }]}
              onPress={handleStopAzan}
              activeOpacity={0.7}
              accessibilityRole="button"
              accessibilityLabel="Azan playing. Tap to stop"
              testID="azan-banner"
            >
              <Volume2 size={18} color={accent} strokeWidth={1.8} />
              <View style={styles.flex}>
                <Text style={[styles.bannerTitle, { color: theme.text }]}>Azan playing</Text>
                <Text style={[styles.bannerSub, { color: theme.textSecondary }]}>Tap to stop</Text>
              </View>
              <Square size={16} color={theme.dangerText} strokeWidth={2} />
            </TouchableOpacity>
          )}

          <PrayerHero
            label={nextPrayer ? 'Next Prayer' : "Today's prayers are done"}
            title={nextPrayer ? PRAYER_DISPLAY_NAMES[nextPrayer.name] : 'Rest well'}
            timeLabel={nextPrayer ? formatTime(nextPrayer.time, settings.use24hFormat) : null}
            countdown={timeUntil}
            progress={progress}
          />

          <SectionCard title="Today's Prayer Times" accessory={<DateHeader date={now} hijri={hijriDate} />}>
            {PRAYER_LIST.map((name) => {
              const isNext = nextPrayer?.name === name;
              return (
                <PrayerRow
                  key={name}
                  name={name}
                  time={formatTime(prayerTimes[name], settings.use24hFormat)}
                  isNext={isNext}
                  isPast={prayerTimes[name] < now && !isNext}
                  onPress={() => router.push('/prayer' as any)}
                />
              );
            })}
          </SectionCard>

          <QuickActions actions={quickActions} />

          <View style={[styles.lower, roomy && settings.isPremium === false ? styles.lowerRow : null]}>
            <QiblaSummaryCard onPress={() => router.push('/qibla' as any)} style={roomy && !settings.isPremium ? styles.flex : undefined} />
            {!settings.isPremium && (
              <PremiumCard onPress={() => router.push('/paywall' as any)} style={roomy ? styles.flex : undefined} />
            )}
          </View>

          {lastReadSurah && (
            <TouchableOpacity
              style={[styles.continue, { backgroundColor: theme.surface, shadowColor: theme.shadow }]}
              onPress={openQuran}
              activeOpacity={0.75}
              accessibilityRole="button"
              accessibilityLabel={`Continue reading ${lastReadSurah.name}`}
              testID="continue-reading"
            >
              <View style={[styles.continueIcon, { backgroundColor: theme.active }]}>
                <BookOpen size={18} color={accent} strokeWidth={1.8} />
              </View>
              <View style={styles.flex}>
                <Text style={[styles.bannerTitle, { color: theme.text }]}>Continue Reading</Text>
                <Text style={[styles.bannerSub, { color: theme.textSecondary }]}>
                  {lastReadSurah.name} · {lastReadSurah.nameArabic}
                </Text>
              </View>
              <ChevronRight size={16} color={theme.textTertiary} strokeWidth={1.6} />
            </TouchableOpacity>
          )}
        </View>
      </Animated.ScrollView>

      <CityPickerModal visible={cityPickerOpen} onClose={() => setCityPickerOpen(false)} />
      <PreReviewModal />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { paddingBottom: space.xxl },
  body: { paddingHorizontal: screenPadding, gap: space.lg },
  flex: { flex: 1 },
  azanBanner: { flexDirection: 'row' as const, alignItems: 'center', gap: space.md, padding: space.lg, borderRadius: radius.card },
  bannerTitle: { fontFamily: fontFamily.system, fontSize: 15, fontWeight: fw.semibold },
  bannerSub: { fontFamily: fontFamily.system, fontSize: 13, fontWeight: fw.regular, marginTop: 2 },
  lower: { gap: space.lg },
  lowerRow: { flexDirection: 'row' as const, alignItems: 'stretch' },
  continue: {
    flexDirection: 'row' as const,
    alignItems: 'center',
    gap: space.md,
    padding: space.lg,
    borderRadius: radius.card,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 14,
    elevation: 2,
  },
  continueIcon: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
});
