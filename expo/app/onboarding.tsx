import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  ScrollView,
  FlatList,
  TextInput,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MapPin, Calculator, Bell, Check } from 'lucide-react-native';
import { ChevronRight } from '@/components/ui/DirectionalIcons';
import { Image } from 'react-native';
import { useApp } from '@/providers/AppProvider';
import EmptySearch from '@/components/EmptySearch';
import Colors from '@/constants/colors';
import { fontFamily, fontWeight as fw } from '@/constants/typography';
import cities from '@/constants/cities';
import { CALCULATION_METHODS } from '@/utils/prayer-times';
import { locateOnce, formatCoordinate } from '@/utils/location';

import { t } from '@/i18n';
const STEPS = [
  { key: 'welcome', title: 'Prayer Companion', subtitle: 'Quran & Qibla — Your daily spiritual guide', icon: 'moon' },
  { key: 'location', title: 'Your Location', subtitle: 'For accurate prayer times', icon: 'map' },
  { key: 'method', title: 'Calculation Method', subtitle: 'Choose your preferred method', icon: 'calc' },
  { key: 'madhab', title: 'Madhab', subtitle: 'For Asr prayer calculation', icon: 'calc' },
  { key: 'notifications', title: 'Notifications', subtitle: 'Stay reminded of prayer times', icon: 'bell' },
];

export default function OnboardingScreen() {
  const { theme, isDark, settings, updateSettings } = useApp();
  const [locating, setLocating] = useState(false);
  const [locMsg, setLocMsg] = useState<string | null>(null);
  const useMyLocation = async () => {
    setLocating(true); setLocMsg(null);
    const res = await locateOnce();
    setLocating(false);
    if (res.ok) updateSettings({ customLocation: res.location });
    else setLocMsg(res.reason === 'denied' ? 'Location permission is off. Choose a city below; you can change it later in Settings.' : res.reason === 'unavailable' ? 'Choose a city below. Location will be available after the next app update.' : 'Could not get your location. Choose a city below.');
  };
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [step, setStep] = useState(0);
  const [citySearch, setCitySearch] = useState('');
  const fadeAnim = useRef(new Animated.Value(1)).current;

  const filteredCities = cities.filter((c) => {
    if (!citySearch.trim()) return true;
    const q = citySearch.toLowerCase();
    return c.name.toLowerCase().includes(q) || c.country.toLowerCase().includes(q);
  });

  const animateTransition = (next: number) => {
    Animated.sequence([
      Animated.timing(fadeAnim, { toValue: 0, duration: 150, useNativeDriver: true }),
      Animated.timing(fadeAnim, { toValue: 1, duration: 200, useNativeDriver: true }),
    ]).start();
    setTimeout(() => setStep(next), 150);
  };

  const handleNext = () => {
    if (step < STEPS.length - 1) {
      animateTransition(step + 1);
    } else {
      updateSettings({ onboardingComplete: true });
      router.replace('/');
    }
  };

  const handleSkip = () => {
    updateSettings({ onboardingComplete: true });
    router.replace('/');
  };

  const currentStep = STEPS[step];
  const progress = (step + 1) / STEPS.length;

  return (
    <View style={[styles.root, { backgroundColor: theme.background }]}>
      <View style={[styles.container, { paddingTop: insets.top + 20 }]}>
        <View style={[styles.progressBar, { backgroundColor: isDark ? 'rgba(107,158,145,0.1)' : 'rgba(107,158,145,0.12)' }]}>
          <Animated.View style={[styles.progressFill, { width: `${progress * 100}%` }]} />
        </View>

        <Animated.View style={[styles.content, { opacity: fadeAnim }]}>
          {step === 0 && (
            <View style={styles.welcomeStep}>
              <View style={[styles.welcomeIcon, { backgroundColor: isDark ? 'rgba(107,158,145,0.12)' : 'rgba(107,158,145,0.1)' }]}>
                <Image
                  source={require('@/assets/images/icon.png')}
                  style={{ width: 64, height: 64, borderRadius: 16 }}
                  resizeMode="contain"
                />
              </View>
              <Text style={[styles.welcomeTitle, { color: theme.text }]}>{t('onboarding.prayerCompanionQuranQibla')}</Text>
              <Text style={[styles.welcomeSubtitle, { color: theme.textSecondary }]}>
                {t('onboarding.accuratePrayerTimesQiblaDirection')}
              </Text>
            </View>
          )}

          {step === 1 && (
            <View style={styles.listStep}>
              <MapPin size={28} color={Colors.primary} strokeWidth={1.8} />
              <Text style={[styles.stepTitle, { color: theme.text }]}>{currentStep.title}</Text>
              <Text style={[styles.stepSubtitle, { color: theme.textSecondary }]}>{currentStep.subtitle}</Text>
              <TouchableOpacity
                style={[styles.locBtn, { backgroundColor: settings.customLocation ? theme.active : theme.surfaceSecondary }]}
                onPress={useMyLocation}
                disabled={locating}
                accessibilityRole="button"
                testID="onboarding-use-location"
              >
                <Text style={[styles.locBtnText, { color: theme.accentText }]}>
                  {locating ? 'Finding your location…' : settings.customLocation ? `Using ${settings.customLocation.name} · ${formatCoordinate(settings.customLocation.lat, settings.customLocation.lng)}` : 'Use my location'}
                </Text>
              </TouchableOpacity>
              {locMsg ? <Text style={[styles.locMsg, { color: theme.textSecondary }]}>{locMsg}</Text> : null}
              <View style={[styles.searchBox, { backgroundColor: theme.surfaceSecondary }]}>
                <TextInput
                  style={[styles.searchInput, { color: theme.text }]}
                  placeholder={t('onboarding.searchCities')}
                  placeholderTextColor={theme.textTertiary}
                  value={citySearch}
                  onChangeText={setCitySearch}
                />
              </View>
              <FlatList
                data={filteredCities.slice(0, 20)}
                keyExtractor={(_, i) => String(i)}
                ListEmptyComponent={citySearch.trim() ? <EmptySearch query={citySearch} noun="city" hint={t('onboarding.notListedTapUseMy')} /> : null}
                style={styles.listContainer}
                showsVerticalScrollIndicator={false}
                renderItem={({ item }) => {
                  const idx = cities.indexOf(item);
                  const selected = !settings.customLocation && idx === settings.selectedCityIndex;
                  return (
                    <TouchableOpacity accessibilityState={{ selected: selected }} accessibilityRole="button"
                      style={[styles.listRow, selected && { backgroundColor: isDark ? 'rgba(107,158,145,0.08)' : 'rgba(107,158,145,0.05)' }]}
                      onPress={() => updateSettings({ selectedCityIndex: idx, customLocation: null })}
                    >
                      <View style={styles.listRowContent}>
                        <Text style={[styles.listRowTitle, { color: theme.text }]}>{item.name}</Text>
                        <Text style={[styles.listRowSub, { color: theme.textTertiary }]}>{item.country}</Text>
                      </View>
                      {selected && <Check size={16} color={Colors.primary} strokeWidth={2} />}
                    </TouchableOpacity>
                  );
                }}
              />
            </View>
          )}

          {step === 2 && (
            <View style={styles.listStep}>
              <Calculator size={28} color={Colors.primary} strokeWidth={1.8} />
              <Text style={[styles.stepTitle, { color: theme.text }]}>{currentStep.title}</Text>
              <Text style={[styles.stepSubtitle, { color: theme.textSecondary }]}>{currentStep.subtitle}</Text>
              <ScrollView style={styles.listContainer} showsVerticalScrollIndicator={false}>
                {Object.entries(CALCULATION_METHODS).map(([key, method]) => {
                  const selected = key === settings.calculationMethod;
                  return (
                    <TouchableOpacity accessibilityState={{ selected: selected }} accessibilityRole="button"
                      key={key}
                      style={[styles.listRow, selected && { backgroundColor: isDark ? 'rgba(107,158,145,0.08)' : 'rgba(107,158,145,0.05)' }]}
                      onPress={() => updateSettings({ calculationMethod: key })}
                    >
                      <View style={styles.listRowContent}>
                        <Text style={[styles.listRowTitle, { color: theme.text }]}>{method.name}</Text>
                        <Text style={[styles.listRowSub, { color: theme.textTertiary }]}>
                          Fajr: {method.params.fajr}° · Isha: {method.params.ishaMinutes ? `${method.params.ishaMinutes}min` : `${method.params.isha}°`}
                        </Text>
                      </View>
                      {selected && <Check size={16} color={Colors.primary} strokeWidth={2} />}
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            </View>
          )}

          {step === 3 && (
            <View style={styles.choiceStep}>
              <Calculator size={28} color={Colors.primary} strokeWidth={1.8} />
              <Text style={[styles.stepTitle, { color: theme.text }]}>{currentStep.title}</Text>
              <Text style={[styles.stepSubtitle, { color: theme.textSecondary }]}>
                {t('onboarding.chooseYourSchoolOfThought')}
              </Text>
              <View style={styles.choiceCards}>
                {(['shafi', 'hanafi'] as const).map((m) => {
                  const selected = settings.madhab === m;
                  return (
                    <TouchableOpacity accessibilityState={{ selected: selected }} accessibilityRole="button"
                      key={m}
                      style={[
                        styles.choiceCard,
                        { backgroundColor: theme.surface, borderColor: selected ? Colors.primary : theme.border },
                        selected && styles.choiceCardSelected,
                      ]}
                      onPress={() => updateSettings({ madhab: m })}
                    >
                      {selected && (
                        <View style={styles.choiceCheck}>
                          <Check size={14} color="#fff" strokeWidth={2.5} />
                        </View>
                      )}
                      <Text style={[styles.choiceTitle, { color: theme.text }]}>
                        {m === 'shafi' ? "Shafi / Maliki / Hanbali" : 'Hanafi'}
                      </Text>
                      <Text style={[styles.choiceDesc, { color: theme.textSecondary }]}>
                        {m === 'shafi'
                          ? 'Shadow equals object length'
                          : 'Shadow equals twice object length'}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          )}

          {step === 4 && (
            <View style={styles.choiceStep}>
              <Bell size={28} color={Colors.primary} strokeWidth={1.8} />
              <Text style={[styles.stepTitle, { color: theme.text }]}>{currentStep.title}</Text>
              <Text style={[styles.stepSubtitle, { color: theme.textSecondary }]}>
                {t('onboarding.getNotifiedWhenItIs')}
              </Text>
              <View style={[styles.notifCard, { backgroundColor: theme.surface }]}>
                <Bell size={36} color={Colors.primary} strokeWidth={1.5} />
                <Text style={[styles.notifText, { color: theme.text }]}>
                  {t('onboarding.enablePrayerNotificationsToNever')}
                </Text>
              </View>
            </View>
          )}
        </Animated.View>

        <View style={[styles.footer, { paddingBottom: insets.bottom + 16 }]}>
          {step > 0 && (
            <TouchableOpacity accessibilityRole="button" onPress={handleSkip} style={styles.skipBtn} testID="onboarding-skip">
              <Text style={[styles.skipText, { color: theme.textSecondary }]}>{t('onboarding.skip')}</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity accessibilityRole="button"
            style={[styles.nextBtn, { backgroundColor: Colors.primaryFill }]}
            onPress={handleNext}
            testID="onboarding-next"
            activeOpacity={0.8}
          >
            <Text style={styles.nextText}>
              {step === STEPS.length - 1 ? t('onboarding.getStarted') : t('onboarding.continue')}
            </Text>
            <ChevronRight size={18} color="#fff" strokeWidth={2} />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  locBtn: { minHeight: 48, borderRadius: 12, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 14, alignSelf: 'stretch', marginTop: 12 },
  locBtnText: { fontFamily: fontFamily.system, fontSize: 15, fontWeight: fw.semibold, textAlign: 'center' as const },
  locMsg: { fontFamily: fontFamily.system, fontSize: 13, lineHeight: 18, marginTop: 6, textAlign: 'center' as const },
  root: { flex: 1 },
  container: { flex: 1, paddingHorizontal: 20 },
  progressBar: { height: 3, borderRadius: 2, marginBottom: 24 },
  progressFill: { height: 3, backgroundColor: Colors.primaryFill, borderRadius: 2 },
  content: { flex: 1 },
  welcomeStep: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingBottom: 80 },
  welcomeIcon: { width: 88, height: 88, borderRadius: 24, justifyContent: 'center', alignItems: 'center', marginBottom: 32 },
  welcomeTitle: { fontFamily: fontFamily.system, fontSize: 28, fontWeight: fw.bold, textAlign: 'center' as const, letterSpacing: -0.3, lineHeight: 34 },
  welcomeSubtitle: { fontFamily: fontFamily.system, fontSize: 16, fontWeight: fw.regular, textAlign: 'center' as const, lineHeight: 22, marginTop: 12, maxWidth: 300 },
  listStep: { flex: 1, alignItems: 'center', paddingTop: 20 },
  stepTitle: { fontFamily: fontFamily.system, fontSize: 24, fontWeight: fw.bold, letterSpacing: -0.3, marginTop: 16 },
  stepSubtitle: { fontFamily: fontFamily.system, fontSize: 14, fontWeight: fw.regular, textAlign: 'center' as const, marginTop: 8, marginBottom: 20 },
  searchBox: { width: '100%', borderRadius: 12, paddingHorizontal: 14, marginBottom: 12 },
  searchInput: { fontFamily: fontFamily.system, height: 42, fontSize: 15, fontWeight: fw.regular },
  listContainer: { width: '100%', flex: 1 },
  listRow: { flexDirection: 'row' as const, alignItems: 'center', paddingVertical: 14, paddingHorizontal: 16, borderRadius: 12, marginBottom: 4 },
  listRowContent: { flex: 1 },
  listRowTitle: { fontFamily: fontFamily.system, fontSize: 15, fontWeight: fw.regular },
  listRowSub: { fontFamily: fontFamily.system, fontSize: 12, fontWeight: fw.regular, marginTop: 2 },
  choiceStep: { flex: 1, alignItems: 'center', paddingTop: 40 },
  choiceCards: { width: '100%', gap: 12, marginTop: 24 },
  choiceCard: { borderRadius: 20, padding: 20, borderWidth: 1.5 },
  choiceCardSelected: { borderColor: Colors.primary },
  choiceCheck: { position: 'absolute' as const, top: 12, right: 12, width: 26, height: 26, borderRadius: 13, backgroundColor: Colors.primaryFill, justifyContent: 'center', alignItems: 'center' },
  choiceTitle: { fontFamily: fontFamily.system, fontSize: 16, fontWeight: fw.medium },
  choiceDesc: { fontFamily: fontFamily.system, fontSize: 14, fontWeight: fw.regular, marginTop: 6 },
  notifCard: { width: '100%', borderRadius: 20, padding: 24, alignItems: 'center', gap: 16, marginTop: 24 },
  notifText: { fontFamily: fontFamily.system, fontSize: 15, fontWeight: fw.regular, textAlign: 'center' as const, lineHeight: 22 },
  footer: { flexDirection: 'row' as const, alignItems: 'center', justifyContent: 'flex-end', gap: 16, paddingTop: 16 },
  skipBtn: { paddingVertical: 14, paddingHorizontal: 20 },
  skipText: { fontFamily: fontFamily.system, fontSize: 15, fontWeight: fw.regular },
  nextBtn: { borderRadius: 999, minHeight: 52, overflow: 'hidden', flexDirection: 'row' as const, alignItems: 'center', paddingHorizontal: 24, paddingVertical: 14, gap: 6 },
  nextText: { fontFamily: fontFamily.system, color: '#fff', fontSize: 16, fontWeight: fw.medium },
});
