import React, { useMemo, useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { BookOpen, Compass, Radio, Volume2, Square } from 'lucide-react-native';
import { ChevronRight } from '@/components/ui/DirectionalIcons';
import { useApp } from '@/providers/AppProvider';
import { useReview } from '@/providers/ReviewProvider';
import { fontFamily, fontWeight as fw } from '@/constants/typography';
import { radius, screenPadding, space, touch } from '@/constants/layout';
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
import PremiumCard from '@/components/ui/PremiumCard';
import { TasbihIcon } from '@/components/home/HomeArt';
import { formatTime, PRAYER_DISPLAY_NAMES, PrayerName } from '@/utils/prayer-times';
import { useUpcomingPrayer } from '@/hooks/useUpcomingPrayer';
import { calculateQiblaDirection } from '@/utils/qibla';

import { t } from '@/i18n';
const PRAYER_LIST: PrayerName[] = ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'];

export default function HomeScreen() {
  const {
    theme, settings, prayerTimes, nextPrayer, hijriDate, now, isLoading, city,
    azanPlaying, stopAzan: handleStopAzan,
  } = useApp();
  const { checkAndTriggerReview } = useReview();
  const insets = useSafeAreaInsets();
  const router = useRouter();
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

  // Review prompt: never while the azan is playing (it waits until the azan stops).
  useEffect(() => {
    if (!isLoading && settings.onboardingComplete && !azanPlaying && !reviewCheckedRef.current) {
      reviewCheckedRef.current = true;
      const timer = setTimeout(() => checkAndTriggerReview(settings.isPremium), 3000);
      return () => clearTimeout(timer);
    }
  }, [isLoading, settings.onboardingComplete, settings.isPremium, azanPlaying, checkAndTriggerReview]);

  const upcoming = useUpcomingPrayer();
  const qiblaAngle = useMemo(() => calculateQiblaDirection(city.lat, city.lng), [city.lat, city.lng]);

  const openQuran = () => router.push((lastReadSurah ? `/quran/${lastReadSurah.number}` : '/quran') as any);
  const accent = theme.accentText;

  const quickActions = [
    {
      key: 'quran',
      label: 'Quran',
      // Continue Reading lives in the Quran tile: it opens the last surah read.
      sublabel: lastReadSurah?.name,
      a11yLabel: lastReadSurah ? `Quran. Continue reading ${lastReadSurah.name}` : 'Quran',
      icon: <BookOpen size={26} color={accent} strokeWidth={1.7} />,
      onPress: openQuran,
    },
    {
      key: 'qibla',
      label: 'Qibla',
      // Qibla summary: the real bearing for the selected city (live compass is on the Qibla tab).
      sublabel: `${qiblaAngle.toFixed(0)}°`,
      a11yLabel: `Qibla, ${qiblaAngle.toFixed(0)} degrees from true north. Open compass`,
      icon: <Compass size={26} color={accent} strokeWidth={1.7} />,
      onPress: () => router.push('/qibla' as any),
    },
    { key: 'dhikr', label: 'Dhikr', icon: <TasbihIcon size={26} color={accent} strokeWidth={1.7} />, onPress: () => router.push('/dhikr' as any) },
    { key: 'radio', label: 'Live Quran Radio', icon: <Radio size={26} color={accent} strokeWidth={1.7} />, onPress: () => router.push('/radio' as any) },
  ];

  return (
    <View style={[styles.root, { backgroundColor: theme.background }]}>
      <Animated.ScrollView
        contentContainerStyle={[styles.scroll, { paddingBottom: space.md }]}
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
              accessibilityLabel={t('home.azanPlayingTapToStop')}
              testID="azan-banner"
            >
              <Volume2 size={18} color={accent} strokeWidth={1.8} />
              <View style={styles.flex}>
                <Text style={[styles.bannerTitle, { color: theme.text }]}>{t('home.azanPlaying')}</Text>
                <Text style={[styles.bannerSub, { color: theme.textSecondary }]}>{t('home.tapToStop')}</Text>
              </View>
              <Square size={16} color={theme.dangerText} strokeWidth={2} />
            </TouchableOpacity>
          )}

          <PrayerHero
            compact
            label={upcoming?.isTomorrow ? 'Next Prayer · Tomorrow' : 'Next Prayer'}
            title={upcoming ? PRAYER_DISPLAY_NAMES[upcoming.name] : '—'}
            timeLabel={upcoming ? formatTime(upcoming.time, settings.use24hFormat) : null}
            countdown={upcoming?.countdown ?? null}
            progress={upcoming?.progress ?? 0}
          />

          <SectionCard style={styles.timesCard}>
            <TouchableOpacity
              onPress={() => router.push('/prayer' as any)}
              activeOpacity={0.7}
              style={styles.timesHead}
              accessibilityRole="button"
              accessibilityLabel={`Today's prayer times, ${now.toLocaleDateString('en-US', { weekday: 'long', day: 'numeric', month: 'long' })}. Open the Prayer tab for alerts and other days`}
              testID="home-times"
            >
              <View style={styles.flex}>
                <DateHeader date={now} hijri={hijriDate} />
              </View>
              <ChevronRight size={18} color={theme.textTertiary} strokeWidth={1.8} />
            </TouchableOpacity>
            <View style={styles.timesRows}>
              {PRAYER_LIST.map((name) => {
                const isNext = nextPrayer?.name === name;
                return (
                  <View key={name} style={styles.timesRow}>
                    <PrayerRow
                      dense
                      name={name}
                      time={formatTime(prayerTimes[name], settings.use24hFormat)}
                      isNext={isNext}
                      isPast={prayerTimes[name] < now && !isNext}
                    />
                  </View>
                );
              })}
            </View>
          </SectionCard>

          <QuickActions compact actions={quickActions} />

          {!settings.isPremium && <PremiumCard onPress={() => router.push('/paywall' as any)} />}
        </View>
      </Animated.ScrollView>

      <CityPickerModal visible={cityPickerOpen} onClose={() => setCityPickerOpen(false)} />
      <PreReviewModal />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  // flexGrow lets the timetable take any spare height on tall phones; on short
  // phones or with large text the content is taller than the screen and scrolls.
  scroll: { flexGrow: 1 },
  body: { flex: 1, paddingHorizontal: screenPadding, gap: 10 },
  timesCard: { flexGrow: 1, paddingTop: space.xs, paddingBottom: space.sm },
  timesHead: { flexDirection: 'row' as const, alignItems: 'center', gap: space.sm, minHeight: touch.min, marginBottom: space.xs },
  timesRows: { flexGrow: 1, justifyContent: 'space-evenly' },
  timesRow: { flexGrow: 1, maxHeight: 58, justifyContent: 'center' },
  flex: { flex: 1 },
  azanBanner: { flexDirection: 'row' as const, alignItems: 'center', gap: space.md, padding: space.lg, borderRadius: radius.card },
  bannerTitle: { fontFamily: fontFamily.system, fontSize: 15, fontWeight: fw.semibold },
  bannerSub: { fontFamily: fontFamily.system, fontSize: 13, fontWeight: fw.regular, marginTop: 2 },
});
