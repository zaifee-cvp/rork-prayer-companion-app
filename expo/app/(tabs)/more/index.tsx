import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Alert,
  TextInput,
  FlatList,
  Modal,
  Linking,
  Platform,
  Share,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import CityPickerModal from '@/components/CityPickerModal';
import { Crown, MapPin, Globe, Moon, Sun, Monitor, Calculator, Bell, BellRing, Shield, Clock, RefreshCw, Check, BookOpen, Languages, Type, VolumeX, Volume2, Timer, Radio, Play, Square } from 'lucide-react-native';
import { ChevronRight } from '@/components/ui/DirectionalIcons';
import Constants from 'expo-constants';
import { FileText, AlarmClock, Mail, Vibrate, Share2 } from 'lucide-react-native';
import { PRIVACY_URL, TERMS_URL, STORE_SUBSCRIPTIONS_URL, SHARE_MESSAGE } from '@/constants/app-links';
import { openExactAlarmSettings, isAndroid14OrLater } from '@/utils/notifications';
import { useApp } from '@/providers/AppProvider';
import { t } from '@/i18n';
import Colors from '@/constants/colors';
import { fontFamily, fontWeight as fw } from '@/constants/typography';
import { CALCULATION_METHODS, PrayerName, PRAYER_DISPLAY_NAMES } from '@/utils/prayer-times';
import { AZAN_SOUNDS } from '@/constants/azan-sounds';

const SUPPORT_EMAIL = 'support@cvidspro.com';

type ModalType = 'city' | 'method' | 'timezone' | 'azan-sound' | null;

const TIMEZONES = [
  'Asia/Riyadh', 'Asia/Dubai', 'Asia/Karachi', 'Asia/Kolkata', 'Asia/Dhaka',
  'Asia/Jakarta', 'Asia/Kuala_Lumpur', 'Asia/Singapore', 'Asia/Tokyo',
  'Asia/Baghdad', 'Asia/Tehran', 'Asia/Amman', 'Asia/Beirut', 'Asia/Damascus',
  'Africa/Cairo', 'Africa/Casablanca', 'Africa/Algiers', 'Africa/Khartoum',
  'Europe/Istanbul', 'Europe/London', 'Europe/Paris', 'Europe/Berlin',
  'America/New_York', 'America/Chicago', 'America/Los_Angeles', 'America/Toronto',
  'Australia/Sydney', 'Pacific/Auckland',
];

export default function MoreScreen() {
  const { theme, isDark, settings, updateSettings, azanPlaying, stopAzan: handleStopAzan, playAzanPreview, restorePurchases, isRestoring, customerInfo, city } = useApp();
  const insets = useSafeAreaInsets();
  const { focus } = useLocalSearchParams<{ focus?: string }>();
  const scrollRef = useRef<ScrollView>(null);
  const notifY = useRef<number | null>(null);
  // Home's bell opens Settings at Prayer Notifications.
  useEffect(() => {
    if (focus !== 'notifications') return;
    const t = setTimeout(() => {
      if (notifY.current !== null) scrollRef.current?.scrollTo({ y: Math.max(0, notifY.current - 12), animated: true });
    }, 250);
    return () => clearTimeout(t);
  }, [focus]);
  const router = useRouter();
  const [activeModal, setActiveModal] = useState<ModalType>(null);
  const currentMethod = CALCULATION_METHODS[settings.calculationMethod];

  const handleRestore = async () => {
    try {
      const info = await restorePurchases();
      const hasPremium = !!info?.entitlements?.active?.['premium'];
      if (hasPremium) {
        Alert.alert(t('more.restored'), t('more.yourPremiumAccessHasBeen'), [{ text: t('more.continue') }]);
      } else {
        Alert.alert(t('more.noPurchaseFound'), t('more.weCouldNotFindA'));
      }
    } catch (error: any) {
      if (error?.userCancelled) return;
      Alert.alert(t('more.restoreFailed'), error?.message || 'Something went wrong. Please try again.');
    }
  };

  const prayerNames: PrayerName[] = ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'];

  return (
    <View style={[styles.root, { backgroundColor: theme.background }]}>
      <ScrollView
        ref={scrollRef}
        contentContainerStyle={[styles.scroll, { paddingTop: insets.top + 12 }]}
        showsVerticalScrollIndicator={false}
      >
        <Text style={[styles.title, { color: theme.text }]}>{t('more.settings')}</Text>

        <View style={[styles.section, { backgroundColor: theme.surface }]}>
          <Text style={[styles.sectionLabel, { color: theme.textTertiary }]}>{t('more.purchase')}</Text>
          {settings.isPremium ? (
            <TouchableOpacity accessibilityRole="button"
              style={styles.row}
              onPress={() => Linking.openURL(customerInfo?.managementURL ?? STORE_SUBSCRIPTIONS_URL)}
              testID="manage-subscription"
            >
              <Crown size={18} color={Colors.gold} strokeWidth={1.8} />
              <Text style={[styles.rowText, { color: theme.text }]}>{t('more.premiumActiveManageSubscription')}</Text>
              <Check size={16} color={Colors.primary} strokeWidth={2} />
            </TouchableOpacity>
          ) : (
            <TouchableOpacity accessibilityRole="button" style={styles.row} onPress={() => router.push('/paywall' as any)}>
              <Crown size={18} color={Colors.gold} strokeWidth={1.8} />
              <Text style={[styles.rowText, { color: theme.text }]}>{t('more.unlockPremium')}</Text>
              <ChevronRight size={16} color={theme.textTertiary} strokeWidth={1.5} />
            </TouchableOpacity>
          )}
          <TouchableOpacity accessibilityRole="button" style={styles.row} onPress={handleRestore} disabled={isRestoring}>
            <RefreshCw size={18} color={Colors.primary} strokeWidth={1.8} />
            <Text style={[styles.rowText, { color: theme.text }]}>{t('more.restorePurchase')}</Text>
            <ChevronRight size={16} color={theme.textTertiary} strokeWidth={1.5} />
          </TouchableOpacity>
        </View>

        <View style={[styles.section, { backgroundColor: theme.surface }]}>
          <Text style={[styles.sectionLabel, { color: theme.textTertiary }]}>{t('more.location')}</Text>
          <TouchableOpacity accessibilityRole="button" style={styles.row} onPress={() => setActiveModal('city')}>
            <MapPin size={18} color={Colors.primary} strokeWidth={1.8} />
            <View style={styles.rowContent}>
              <Text style={[styles.rowText, { color: theme.text }]}>{t('more.city')}</Text>
              <Text style={[styles.rowValue, { color: theme.textTertiary }]}>{city.name}</Text>
            </View>
            <ChevronRight size={16} color={theme.textTertiary} strokeWidth={1.5} />
          </TouchableOpacity>
        </View>

        <View style={[styles.section, { backgroundColor: theme.surface }]}>
          <Text style={[styles.sectionLabel, { color: theme.textTertiary }]}>{t('more.timeZone')}</Text>
          <View style={styles.row}>
            <Clock size={18} color={Colors.primary} strokeWidth={1.8} />
            <Text style={[styles.rowText, { color: theme.text }]}>{t('more.useDeviceTimeZone')}</Text>
            <Switch
              value={settings.useDeviceTimezone}
              onValueChange={(v) => updateSettings({ useDeviceTimezone: v })}
              trackColor={{ true: Colors.primary }}
            />
          </View>
          {!settings.useDeviceTimezone && (
            <TouchableOpacity accessibilityRole="button" style={styles.row} onPress={() => setActiveModal('timezone')}>
              <Globe size={18} color={Colors.gold} strokeWidth={1.8} />
              <View style={styles.rowContent}>
                <Text style={[styles.rowText, { color: theme.text }]}>{t('more.timeZone2')}</Text>
                <Text style={[styles.rowValue, { color: theme.textTertiary }]}>{settings.manualTimezone}</Text>
              </View>
              <ChevronRight size={16} color={theme.textTertiary} strokeWidth={1.5} />
            </TouchableOpacity>
          )}
        </View>

        <View style={[styles.section, { backgroundColor: theme.surface }]}>
          <Text style={[styles.sectionLabel, { color: theme.textTertiary }]}>{t('more.calculation')}</Text>
          <TouchableOpacity accessibilityRole="button" style={styles.row} onPress={() => setActiveModal('method')}>
            <Calculator size={18} color={Colors.primary} strokeWidth={1.8} />
            <View style={styles.rowContent}>
              <Text style={[styles.rowText, { color: theme.text }]}>{t('more.method')}</Text>
              <Text style={[styles.rowValue, { color: theme.textTertiary }]} numberOfLines={1}>
                {currentMethod?.name || settings.calculationMethod}
              </Text>
            </View>
            <ChevronRight size={16} color={theme.textTertiary} strokeWidth={1.5} />
          </TouchableOpacity>
          <View style={styles.row}>
            <Text style={[styles.rowText, { color: theme.text, marginLeft: 32 }]}>{t('more.madhabAsr')}</Text>
            <View style={styles.segmented}>
              {(['shafi', 'hanafi'] as const).map((m) => (
                <TouchableOpacity accessibilityRole="button"
                  key={m}
                  style={[styles.segBtn, settings.madhab === m && styles.segBtnActive]}
                  onPress={() => updateSettings({ madhab: m })}
                >
                  <Text style={[styles.segText, { color: settings.madhab === m ? '#fff' : theme.textSecondary }]}>
                    {m === 'shafi' ? "Shafi'i" : 'Hanafi'}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
          <View style={styles.row}>
            <Text style={[styles.rowText, { color: theme.text, marginLeft: 32 }]}>{t('more.highLatitude')}</Text>
            <View style={styles.segmented}>
              {(['middle', 'seventh', 'angle'] as const).map((r) => (
                <TouchableOpacity accessibilityRole="button"
                  key={r}
                  style={[styles.segBtn, settings.highLatRule === r && styles.segBtnActive]}
                  onPress={() => updateSettings({ highLatRule: r })}
                >
                  <Text style={[styles.segText, { color: settings.highLatRule === r ? '#fff' : theme.textSecondary }]}>
                    {r === 'middle' ? 'Mid' : r === 'seventh' ? '1/7' : 'Angle'}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>

        <View style={[styles.section, { backgroundColor: theme.surface }]}>
          <Text style={[styles.sectionLabel, { color: theme.textTertiary }]}>{t('more.hijriDate')}</Text>
          <View style={styles.adjustRow}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.adjustLabel, { color: theme.text }]}>{t('more.adjustByDays')}</Text>
              <Text style={[styles.rowValue, { color: theme.textTertiary }]}>{t('more.ummAlQuraCalendarAdjust')}</Text>
            </View>
            <View style={styles.adjustControls}>
              <TouchableOpacity
                style={[styles.adjustBtn, { backgroundColor: theme.surfaceSecondary }]}
                hitSlop={7}
                onPress={() => updateSettings({ hijriAdjustment: Math.max(-2, (settings.hijriAdjustment ?? 0) - 1) })}
                accessibilityRole="button"
                accessibilityLabel={t('more.hijriDateOneDayEarlier')}
                testID="hijri-minus"
              >
                <Text style={[styles.adjustBtnText, { color: theme.text }]}>−</Text>
              </TouchableOpacity>
              <Text style={[styles.adjustValue, { color: theme.text }]} testID="hijri-value">
                {(settings.hijriAdjustment ?? 0) > 0 ? `+${settings.hijriAdjustment}` : settings.hijriAdjustment ?? 0}
              </Text>
              <TouchableOpacity
                style={[styles.adjustBtn, { backgroundColor: theme.surfaceSecondary }]}
                hitSlop={7}
                onPress={() => updateSettings({ hijriAdjustment: Math.min(2, (settings.hijriAdjustment ?? 0) + 1) })}
                accessibilityRole="button"
                accessibilityLabel={t('more.hijriDateOneDayLater')}
                testID="hijri-plus"
              >
                <Text style={[styles.adjustBtnText, { color: theme.text }]}>+</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        <View style={[styles.section, { backgroundColor: theme.surface }]}>
          <Text style={[styles.sectionLabel, { color: theme.textTertiary }]}>{t('more.adjustmentsMinutes')}</Text>
          {prayerNames.map((name) => (
            <View key={name} style={styles.adjustRow}>
              <Text style={[styles.adjustLabel, { color: theme.text }]}>{PRAYER_DISPLAY_NAMES[name]}</Text>
              <View style={styles.adjustControls}>
                <TouchableOpacity accessibilityRole="button"
                  style={[styles.adjustBtn, { backgroundColor: theme.surfaceSecondary }]}
                  hitSlop={7}
                  onPress={() => {
                    const adj = { ...settings.adjustments };
                    adj[name] = (adj[name] || 0) - 1;
                    updateSettings({ adjustments: adj });
                  }}
                >
                  <Text style={[styles.adjustBtnText, { color: theme.text }]}>−</Text>
                </TouchableOpacity>
                <Text style={[styles.adjustValue, { color: theme.text }]}>
                  {settings.adjustments[name] || 0}
                </Text>
                <TouchableOpacity accessibilityRole="button"
                  style={[styles.adjustBtn, { backgroundColor: theme.surfaceSecondary }]}
                  hitSlop={7}
                  onPress={() => {
                    const adj = { ...settings.adjustments };
                    adj[name] = (adj[name] || 0) + 1;
                    updateSettings({ adjustments: adj });
                  }}
                >
                  <Text style={[styles.adjustBtnText, { color: theme.text }]}>+</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))}
        </View>

        <View
          style={[styles.section, { backgroundColor: theme.surface }]}
          onLayout={(e) => { notifY.current = e.nativeEvent.layout.y; }}
        >
          <Text style={[styles.sectionLabel, { color: theme.textTertiary }]}>{t('more.prayerNotifications')}</Text>
          {prayerNames.filter(n => n !== 'sunrise').map((name) => {
            const enabledArr = settings.enabledNotificationPrayers || [];
            const isEnabled = enabledArr.includes(name);
            return (
              <View key={name} style={styles.row}>
                <Bell size={16} color={isEnabled ? Colors.primary : theme.textTertiary} strokeWidth={1.8} />
                <Text style={[styles.rowText, { color: theme.text }]}>{PRAYER_DISPLAY_NAMES[name]}</Text>
                <Switch
                  value={isEnabled}
                  onValueChange={(v) => {
                    const current = settings.enabledNotificationPrayers || [];
                    const updated = v ? [...current, name] : current.filter((p: PrayerName) => p !== name);
                    updateSettings({ enabledNotificationPrayers: updated, enabledNotificationPrayer: updated.length > 0 ? updated[0] : null });
                  }}
                  trackColor={{ true: Colors.primary }}
                />
              </View>
            );
          })}
          {isAndroid14OrLater() && (
            <TouchableOpacity accessibilityRole="button" style={styles.row} onPress={() => openExactAlarmSettings()}>
              <AlarmClock size={16} color={Colors.primary} strokeWidth={1.8} />
              <View style={styles.rowContent}>
                <Text style={[styles.rowText, { color: theme.text }]}>{t('more.exactTiming')}</Text>
                <Text style={[styles.rowValue, { color: theme.textTertiary }]}>{t('more.allowAlarmsRemindersSoThe')}</Text>
              </View>
              <ChevronRight size={16} color={theme.textTertiary} strokeWidth={1.5} />
            </TouchableOpacity>
          )}
        </View>

        <View style={[styles.section, { backgroundColor: theme.surface }]}>
          <Text style={[styles.sectionLabel, { color: theme.textTertiary }]}>{t('more.dhikr')}</Text>
          <View style={styles.row}>
            <Vibrate size={18} color={settings.dhikrHaptics !== false ? Colors.primary : theme.textTertiary} strokeWidth={1.8} />
            <Text style={[styles.rowText, { color: theme.text }]}>{t('more.vibrateOnEachCount')}</Text>
            <Switch
              value={settings.dhikrHaptics !== false}
              onValueChange={(v) => updateSettings({ dhikrHaptics: v })}
              trackColor={{ true: Colors.primary }}
              accessibilityLabel={t('more.vibrateOnEachDhikrCount')}
            />
          </View>
        </View>

        <View style={[styles.section, { backgroundColor: theme.surface }]}>
          <Text style={[styles.sectionLabel, { color: theme.textTertiary }]}>{t('more.azanPlayback')}</Text>
          <View style={styles.row}>
            <Volume2 size={18} color={settings.azanPlaybackEnabled ? Colors.primary : theme.textTertiary} strokeWidth={1.8} />
            <View style={styles.rowContent}>
              <Text style={[styles.rowText, { color: theme.text }]}>{t('more.playAzanSound')}</Text>
              <Text style={[styles.rowValue, { color: theme.textTertiary }]}>{t('more.playsAudioWhenPrayerTime')}</Text>
            </View>
            <Switch
              value={settings.azanPlaybackEnabled}
              onValueChange={(v) => updateSettings({ azanPlaybackEnabled: v })}
              trackColor={{ true: Colors.primary }}
            />
          </View>
          {settings.azanPlaybackEnabled && (
            <>
              <TouchableOpacity accessibilityRole="button" style={styles.row} onPress={() => setActiveModal('azan-sound')}>
                <BellRing size={18} color={Colors.gold} strokeWidth={1.8} />
                <View style={styles.rowContent}>
                  <Text style={[styles.rowText, { color: theme.text }]}>{t('more.azanSound')}</Text>
                  <Text style={[styles.rowValue, { color: theme.textTertiary }]}>
                    {AZAN_SOUNDS.find((s) => s.id === settings.azanSoundId)?.name || 'Makkah Azan'}
                  </Text>
                </View>
                <ChevronRight size={16} color={theme.textTertiary} strokeWidth={1.5} />
              </TouchableOpacity>
              <TouchableOpacity accessibilityRole="button"
                style={styles.row}
                onPress={() => {
                  if (azanPlaying) {
                    handleStopAzan();
                  } else {
                    playAzanPreview();
                  }
                }}
              >
                {azanPlaying ? (
                  <Square size={18} color={Colors.danger} strokeWidth={1.8} />
                ) : (
                  <Play size={18} color={Colors.primary} strokeWidth={1.8} />
                )}
                <Text style={[styles.rowText, { color: azanPlaying ? theme.dangerText : theme.text }]}>
                  {azanPlaying ? 'Stop Preview' : 'Preview Azan'}
                </Text>
              </TouchableOpacity>
            </>
          )}
          <Text style={[styles.noteText, { color: theme.textTertiary }]}>
            {t('more.azanPlaysWhenTheApp')}
          </Text>
        </View>

        <View style={[styles.section, { backgroundColor: theme.surface }]}>
          <Text style={[styles.sectionLabel, { color: theme.textTertiary }]}>{t('more.notificationOptions')}</Text>
          <View style={styles.row}>
            <Timer size={18} color={Colors.primary} strokeWidth={1.8} />
            <View style={styles.rowContent}>
              <Text style={[styles.rowText, { color: theme.text }]}>{t('more.reminderBeforePrayer')}</Text>
              <Text style={[styles.rowValue, { color: theme.textTertiary }]}>{settings.reminderMinutesBefore} min before</Text>
            </View>
            <Switch value={settings.reminderBeforePrayer} onValueChange={(v) => updateSettings({ reminderBeforePrayer: v })} trackColor={{ true: Colors.primary }} />
          </View>
          {settings.reminderBeforePrayer && (
            <View style={styles.adjustRow}>
              <Text style={[styles.adjustLabel, { color: theme.text }]}>{t('more.minutesBefore')}</Text>
              <View style={styles.adjustControls}>
                <TouchableOpacity accessibilityRole="button" style={[styles.adjustBtn, { backgroundColor: theme.surfaceSecondary }]}
                  hitSlop={7} onPress={() => updateSettings({ reminderMinutesBefore: Math.max(5, settings.reminderMinutesBefore - 5) })}>
                  <Text style={[styles.adjustBtnText, { color: theme.text }]}>−</Text>
                </TouchableOpacity>
                <Text style={[styles.adjustValue, { color: theme.text }]}>{settings.reminderMinutesBefore}</Text>
                <TouchableOpacity accessibilityRole="button" style={[styles.adjustBtn, { backgroundColor: theme.surfaceSecondary }]}
                  hitSlop={7} onPress={() => updateSettings({ reminderMinutesBefore: Math.min(60, settings.reminderMinutesBefore + 5) })}>
                  <Text style={[styles.adjustBtnText, { color: theme.text }]}>+</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
          <View style={styles.row}>
            <BellRing size={18} color={Colors.gold} strokeWidth={1.8} />
            <View style={styles.rowContent}>
              <Text style={[styles.rowText, { color: theme.text }]}>{t('more.azanAtPrayerTime')}</Text>
              <Text style={[styles.rowValue, { color: theme.textTertiary }]}>{t('more.notificationWhenPrayerTimeArrives')}</Text>
            </View>
            <Switch value={settings.azanAtPrayerTime} onValueChange={(v) => updateSettings({ azanAtPrayerTime: v })} trackColor={{ true: Colors.primary }} />
          </View>
          <Text style={[styles.noteText, { color: theme.textTertiary }]}>
            {t('more.notificationsAreScheduledForSelected')}
          </Text>
        </View>

        <View style={[styles.section, { backgroundColor: theme.surface }]}>
          <Text style={[styles.sectionLabel, { color: theme.textTertiary }]}>{t('more.appearance')}</Text>
          <View style={styles.row}>
            <Text style={[styles.rowText, { color: theme.text, marginLeft: 0 }]}>{t('more.theme')}</Text>
            <View style={styles.segmented}>
              {([
                { key: 'system', icon: <Monitor size={13} color={settings.themeMode === 'system' ? '#fff' : theme.textSecondary} strokeWidth={1.8} /> },
                { key: 'light', icon: <Sun size={13} color={settings.themeMode === 'light' ? '#fff' : theme.textSecondary} strokeWidth={1.8} /> },
                { key: 'dark', icon: <Moon size={13} color={settings.themeMode === 'dark' ? '#fff' : theme.textSecondary} strokeWidth={1.8} /> },
              ] as const).map(({ key, icon }) => (
                <TouchableOpacity key={key} style={[styles.segBtn, settings.themeMode === key && styles.segBtnActive]} onPress={() => updateSettings({ themeMode: key as any })} accessibilityRole="button" accessibilityLabel={`${key === 'system' ? 'System' : key === 'dark' ? 'Dark' : 'Light'} theme`} accessibilityState={{ selected: settings.themeMode === key }}>
                  {icon}
                </TouchableOpacity>
              ))}
            </View>
          </View>
          <View style={styles.row}>
            <Text style={[styles.rowText, { color: theme.text }]}>{t('more.24HourFormat')}</Text>
            <Switch value={settings.use24hFormat} onValueChange={(v) => updateSettings({ use24hFormat: v })} trackColor={{ true: Colors.primary }} />
          </View>
        </View>

        <View style={[styles.section, { backgroundColor: theme.surface }]}>
          <Text style={[styles.sectionLabel, { color: theme.textTertiary }]}>{t('more.liveRadio')}</Text>
          <TouchableOpacity accessibilityRole="button" style={styles.row} onPress={() => router.push('/radio' as any)}>
            <Radio size={18} color={Colors.primary} strokeWidth={1.8} />
            <View style={styles.rowContent}>
              <Text style={[styles.rowText, { color: theme.text }]}>{t('more.liveQuranRadio')}</Text>
              <Text style={[styles.rowValue, { color: theme.textTertiary }]}>{t('more.listenToLiveRecitation')}</Text>
            </View>
            <ChevronRight size={16} color={theme.textTertiary} strokeWidth={1.5} />
          </TouchableOpacity>
        </View>

        <View style={[styles.section, { backgroundColor: theme.surface }]}>
          <Text style={[styles.sectionLabel, { color: theme.textTertiary }]}>{t('more.quranReader')}</Text>
          <View style={styles.row}>
            <Languages size={18} color={Colors.primary} strokeWidth={1.8} />
            <Text style={[styles.rowText, { color: theme.text }]}>{t('more.transliteration')}</Text>
            <Switch value={settings.showTransliteration} onValueChange={(v) => updateSettings({ showTransliteration: v })} trackColor={{ true: Colors.primary }} />
          </View>
          <View style={styles.row}>
            <Type size={18} color={Colors.primary} strokeWidth={1.8} />
            <Text style={[styles.rowText, { color: theme.text }]}>{t('more.arabicText')}</Text>
            <Switch value={settings.showArabic} onValueChange={(v) => { if (!settings.showTransliteration && !settings.showTranslation && v === false) return; updateSettings({ showArabic: v }); }} trackColor={{ true: Colors.primary }} />
          </View>
          <View style={styles.row}>
            <BookOpen size={18} color={Colors.primary} strokeWidth={1.8} />
            <Text style={[styles.rowText, { color: theme.text }]}>{t('more.translation')}</Text>
            <Switch value={settings.showTranslation} onValueChange={(v) => { if (!settings.showArabic && !settings.showTransliteration && v === false) return; updateSettings({ showTranslation: v }); }} trackColor={{ true: Colors.primary }} />
          </View>
          <View style={styles.adjustRow}>
            <Text style={[styles.adjustLabel, { color: theme.text }]}>{t('more.arabicSize')}</Text>
            <View style={styles.adjustControls}>
              <TouchableOpacity accessibilityRole="button" style={[styles.adjustBtn, { backgroundColor: theme.surfaceSecondary }]}
                  hitSlop={7} onPress={() => updateSettings({ arabicFontSize: Math.max(16, settings.arabicFontSize - 2) })}>
                <Text style={[styles.adjustBtnText, { color: theme.text }]}>−</Text>
              </TouchableOpacity>
              <Text style={[styles.adjustValue, { color: theme.text }]}>{settings.arabicFontSize}</Text>
              <TouchableOpacity accessibilityRole="button" style={[styles.adjustBtn, { backgroundColor: theme.surfaceSecondary }]}
                  hitSlop={7} onPress={() => updateSettings({ arabicFontSize: Math.min(40, settings.arabicFontSize + 2) })}>
                <Text style={[styles.adjustBtnText, { color: theme.text }]}>+</Text>
              </TouchableOpacity>
            </View>
          </View>
          <View style={styles.adjustRow}>
            <Text style={[styles.adjustLabel, { color: theme.text }]}>{t('more.transliterationSize')}</Text>
            <View style={styles.adjustControls}>
              <TouchableOpacity accessibilityRole="button" style={[styles.adjustBtn, { backgroundColor: theme.surfaceSecondary }]}
                  hitSlop={7} onPress={() => updateSettings({ transliterationFontSize: Math.max(11, settings.transliterationFontSize - 1) })}>
                <Text style={[styles.adjustBtnText, { color: theme.text }]}>−</Text>
              </TouchableOpacity>
              <Text style={[styles.adjustValue, { color: theme.text }]}>{settings.transliterationFontSize}</Text>
              <TouchableOpacity accessibilityRole="button" style={[styles.adjustBtn, { backgroundColor: theme.surfaceSecondary }]}
                  hitSlop={7} onPress={() => updateSettings({ transliterationFontSize: Math.min(24, settings.transliterationFontSize + 1) })}>
                <Text style={[styles.adjustBtnText, { color: theme.text }]}>+</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        <View style={[styles.section, { backgroundColor: theme.surface }]}>
          <Text style={[styles.sectionLabel, { color: theme.textTertiary }]}>{t('more.about')}</Text>
          <TouchableOpacity
            style={styles.row}
            onPress={() => { Share.share({ message: SHARE_MESSAGE }).catch(() => {}); }}
            accessibilityRole="button"
            testID="share-app"
          >
            <Share2 size={18} color={Colors.primary} strokeWidth={1.8} />
            <Text style={[styles.rowText, { color: theme.text }]}>{t('settings.share')}</Text>
            <ChevronRight size={16} color={theme.textTertiary} strokeWidth={1.5} />
          </TouchableOpacity>
          <TouchableOpacity accessibilityRole="button"
            style={styles.row}
            onPress={() => Linking.openURL(`mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent('Prayer Companion support')}`)}
            testID="contact-support"
          >
            <Mail size={18} color={Colors.primary} strokeWidth={1.8} />
            <Text style={[styles.rowText, { color: theme.text }]}>{t('more.contactSupport')}</Text>
            <ChevronRight size={16} color={theme.textTertiary} strokeWidth={1.5} />
          </TouchableOpacity>
          <TouchableOpacity accessibilityRole="button" style={styles.row} onPress={() => Linking.openURL(PRIVACY_URL)}>
            <Shield size={18} color={Colors.primary} strokeWidth={1.8} />
            <Text style={[styles.rowText, { color: theme.text }]}>{t('more.privacyPolicy')}</Text>
            <ChevronRight size={16} color={theme.textTertiary} strokeWidth={1.5} />
          </TouchableOpacity>
          <TouchableOpacity accessibilityRole="button" style={styles.row} onPress={() => Linking.openURL(TERMS_URL)}>
            <FileText size={18} color={Colors.primary} strokeWidth={1.8} />
            <Text style={[styles.rowText, { color: theme.text }]}>{t('more.termsOfUse')}</Text>
            <ChevronRight size={16} color={theme.textTertiary} strokeWidth={1.5} />
          </TouchableOpacity>
          <View style={styles.row}>
            <Text style={[styles.rowText, { color: theme.textTertiary, marginLeft: 32, fontSize: 13 }]}>
              Quran text and translations: Quran.com (Quran Foundation){'\n'}Live radio: mp3quran.net (Quran Audio Library){'\n'}
              {AZAN_SOUNDS.map((s) => `${s.name}: ${s.reciter}`).join('\n')}
            </Text>
          </View>
          <View style={styles.row}>
            <Text style={[styles.rowText, { color: theme.textTertiary, marginLeft: 32, fontSize: 13 }]}>
              Prayer Companion v{Constants.expoConfig?.version ?? '1.0.0'} · C-Vids Productions, Singapore
            </Text>
          </View>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>

      <CityPickerModal visible={activeModal === 'city'} onClose={() => setActiveModal(null)} />

      <Modal visible={activeModal === 'method'} animationType="slide" presentationStyle="pageSheet">
        <View style={[styles.modalRoot, { backgroundColor: theme.background }]}>
          <View style={[styles.modalHeader, { borderBottomColor: theme.border }]}>
            <Text style={[styles.modalTitle, { color: theme.text }]}>{t('more.calculationMethod')}</Text>
            <TouchableOpacity accessibilityRole="button" onPress={() => setActiveModal(null)}>
              <Text style={[styles.modalDone, { color: theme.accentText }]}>{t('more.done')}</Text>
            </TouchableOpacity>
          </View>
          <ScrollView>
            {Object.entries(CALCULATION_METHODS).map(([key, method]) => {
              const selected = key === settings.calculationMethod;
              return (
                <TouchableOpacity accessibilityState={{ selected: selected }} accessibilityRole="button" key={key} style={[styles.modalRow, selected && { backgroundColor: isDark ? 'rgba(107,158,145,0.08)' : 'rgba(107,158,145,0.04)' }]} onPress={() => { updateSettings({ calculationMethod: key }); setActiveModal(null); }}>
                  <View style={styles.modalRowContent}>
                    <Text style={[styles.modalRowText, { color: theme.text }]}>{method.name}</Text>
                    <Text style={[styles.modalRowSub, { color: theme.textTertiary }]}>
                      Fajr: {method.params.fajr}° · Isha: {method.params.ishaMinutes ? `${method.params.ishaMinutes}min` : `${method.params.isha}°`}
                    </Text>
                  </View>
                  {selected && <Check size={16} color={Colors.primary} strokeWidth={2} />}
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>
      </Modal>

      <Modal visible={activeModal === 'azan-sound'} animationType="slide" presentationStyle="pageSheet">
        <View style={[styles.modalRoot, { backgroundColor: theme.background }]}>
          <View style={[styles.modalHeader, { borderBottomColor: theme.border }]}>
            <Text style={[styles.modalTitle, { color: theme.text }]}>{t('more.azanSound')}</Text>
            <TouchableOpacity accessibilityRole="button" onPress={() => setActiveModal(null)}>
              <Text style={[styles.modalDone, { color: theme.accentText }]}>{t('more.done')}</Text>
            </TouchableOpacity>
          </View>
          <ScrollView>
            {AZAN_SOUNDS.map((sound) => {
              const selected = sound.id === settings.azanSoundId;
              return (
                <TouchableOpacity accessibilityState={{ selected: selected }} accessibilityRole="button"
                  key={sound.id}
                  style={[styles.modalRow, selected && { backgroundColor: isDark ? 'rgba(107,158,145,0.08)' : 'rgba(107,158,145,0.04)' }]}
                  onPress={() => {
                    updateSettings({ azanSoundId: sound.id });
                    setActiveModal(null);
                  }}
                >
                  <View style={styles.modalRowContent}>
                    <Text style={[styles.modalRowText, { color: theme.text }]}>{sound.name}</Text>
                    <Text style={[styles.modalRowSub, { color: theme.textTertiary }]}>
                      {sound.reciter} · {sound.duration}
                    </Text>
                  </View>
                  <TouchableOpacity accessibilityRole="button"
                    accessibilityLabel={azanPlaying ? 'Stop azan preview' : `Play preview of ${sound.name}`}
                    hitSlop={12}
                    onPress={(e) => {
                      e.stopPropagation?.();
                      if (azanPlaying) {
                        handleStopAzan();
                      } else {
                        playAzanPreview(sound.id);
                      }
                    }}
                    style={styles.previewBtn}
                  >
                    {azanPlaying ? (
                      <Square size={14} color={Colors.danger} strokeWidth={2} />
                    ) : (
                      <Play size={14} color={Colors.primary} strokeWidth={2} />
                    )}
                  </TouchableOpacity>
                  {selected && <Check size={16} color={Colors.primary} strokeWidth={2} />}
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>
      </Modal>

      <Modal visible={activeModal === 'timezone'} animationType="slide" presentationStyle="pageSheet">
        <View style={[styles.modalRoot, { backgroundColor: theme.background }]}>
          <View style={[styles.modalHeader, { borderBottomColor: theme.border }]}>
            <Text style={[styles.modalTitle, { color: theme.text }]}>{t('more.timeZone2')}</Text>
            <TouchableOpacity accessibilityRole="button" onPress={() => setActiveModal(null)}>
              <Text style={[styles.modalDone, { color: theme.accentText }]}>{t('more.done')}</Text>
            </TouchableOpacity>
          </View>
          <ScrollView>
            {TIMEZONES.map((tz) => {
              const selected = tz === settings.manualTimezone;
              return (
                <TouchableOpacity accessibilityState={{ selected: selected }} accessibilityRole="button" key={tz} style={[styles.modalRow, selected && { backgroundColor: isDark ? 'rgba(107,158,145,0.08)' : 'rgba(107,158,145,0.04)' }]} onPress={() => { updateSettings({ manualTimezone: tz }); setActiveModal(null); }}>
                  <Text style={[styles.modalRowText, { color: theme.text }]}>{tz}</Text>
                  {selected && <Check size={16} color={Colors.primary} strokeWidth={2} />}
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { paddingHorizontal: 20, paddingBottom: 40 },
  title: { fontFamily: fontFamily.system, fontSize: 28, fontWeight: fw.bold, letterSpacing: -0.3, lineHeight: 34, marginBottom: 24, paddingTop: 8 },
  section: { borderRadius: 20, padding: 6, marginBottom: 16 },
  sectionLabel: { fontFamily: fontFamily.system, fontSize: 12, fontWeight: fw.medium, letterSpacing: 0.6, paddingHorizontal: 14, paddingTop: 12, paddingBottom: 4 },
  row: { flexDirection: 'row' as const, alignItems: 'center', paddingHorizontal: 14, paddingVertical: 13, gap: 12 },
  rowContent: { flex: 1 },
  rowText: { fontFamily: fontFamily.system, flex: 1, fontSize: 15, fontWeight: fw.regular, letterSpacing: -0.2 },
  rowValue: { fontFamily: fontFamily.system, fontSize: 12, fontWeight: fw.regular, marginTop: 2 },
  noteText: { fontFamily: fontFamily.system, fontSize: 12, fontWeight: fw.regular, paddingHorizontal: 14, paddingBottom: 12, lineHeight: 16 },
  segmented: { flexDirection: 'row' as const, gap: 4 },
  segBtn: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 8, backgroundColor: 'rgba(107,158,145,0.06)' },
  segBtnActive: { backgroundColor: Colors.primaryFill },
  segText: { fontFamily: fontFamily.system, fontSize: 13, fontWeight: fw.medium },
  adjustRow: { flexDirection: 'row' as const, alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 14, paddingVertical: 10 },
  adjustLabel: { fontFamily: fontFamily.system, fontSize: 14, fontWeight: fw.regular },
  adjustControls: { flexDirection: 'row' as const, alignItems: 'center', gap: 12 },
  adjustBtn: { width: 30, height: 30, borderRadius: 8, justifyContent: 'center', alignItems: 'center' },
  adjustBtnText: { fontFamily: fontFamily.system, fontSize: 17, fontWeight: fw.medium },
  adjustValue: { fontFamily: fontFamily.system, fontSize: 14, fontWeight: fw.medium, minWidth: 24, textAlign: 'center' as const },
  modalRoot: { flex: 1 },
  modalHeader: { flexDirection: 'row' as const, justifyContent: 'space-between', alignItems: 'center', padding: 16, borderBottomWidth: StyleSheet.hairlineWidth },
  modalTitle: { fontFamily: fontFamily.system, fontSize: 16, fontWeight: fw.semibold },
  modalDone: { fontFamily: fontFamily.system, fontSize: 15, fontWeight: fw.medium },
  modalSearch: { margin: 16, borderRadius: 10, paddingHorizontal: 14 },
  modalSearchInput: { fontFamily: fontFamily.system, height: 42, fontSize: 15, fontWeight: fw.regular },
  modalRow: { flexDirection: 'row' as const, alignItems: 'center', paddingHorizontal: 16, paddingVertical: 14, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: 'rgba(0,0,0,0.04)' },
  modalRowContent: { flex: 1 },
  modalRowText: { fontFamily: fontFamily.system, flex: 1, fontSize: 15, fontWeight: fw.regular },
  modalRowSub: { fontFamily: fontFamily.system, fontSize: 12, fontWeight: fw.regular, marginTop: 2 },
  previewBtn: { width: 32, height: 32, borderRadius: 16, backgroundColor: 'rgba(107,158,145,0.08)', alignItems: 'center', justifyContent: 'center', marginRight: 8 },
});
