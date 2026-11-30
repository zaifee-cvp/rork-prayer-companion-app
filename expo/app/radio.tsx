import React, { useState, useRef, useCallback, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Animated,
  Platform,
  Modal,
  FlatList,
  TextInput,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LinearGradient } from 'expo-linear-gradient';
import { Audio } from 'expo-av';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter, Stack } from 'expo-router';
import { Radio, Play, Pause, AlertCircle, Volume2, ListMusic, Check } from 'lucide-react-native';
import { ChevronLeft } from '@/components/ui/DirectionalIcons';
import { DEFAULT_STATION, FEATURED_STATIONS, RADIO_CREDIT, RADIO_DIRECTORY_URL, RadioStation, parseDirectory, streamCandidates } from '@/constants/radio-stations';
import { useApp } from '@/providers/AppProvider';
import Colors from '@/constants/colors';
import { fontFamily, fontWeight as fw } from '@/constants/typography';

import { t } from '@/i18n';
const STATION_KEY = '@prayer_companion_radio_station';
const DIRECTORY_KEY = '@prayer_companion_radio_directory';
const DIRECTORY_TTL = 7 * 24 * 60 * 60 * 1000;

/** Full station directory: cached for a week, refreshed from mp3quran.net. */
async function loadDirectory(): Promise<RadioStation[]> {
  try {
    const cached = await AsyncStorage.getItem(DIRECTORY_KEY);
    if (cached) {
      const { at, stations } = JSON.parse(cached);
      if (Date.now() - at < DIRECTORY_TTL && Array.isArray(stations) && stations.length) return stations;
    }
  } catch {}
  const res = await fetch(RADIO_DIRECTORY_URL);
  if (!res.ok) throw new Error('directory');
  const stations = parseDirectory(await res.json());
  if (!stations.length) throw new Error('directory');
  AsyncStorage.setItem(DIRECTORY_KEY, JSON.stringify({ at: Date.now(), stations })).catch(() => {});
  return stations;
}

type RadioState = 'idle' | 'loading' | 'playing' | 'error';

export default function RadioScreen() {
  const { theme, isDark } = useApp();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [radioState, setRadioState] = useState<RadioState>('idle');
  const soundRef = useRef<Audio.Sound | null>(null);
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const isMountedRef = useRef(true);
  const [station, setStation] = useState<RadioStation>(DEFAULT_STATION);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [directory, setDirectory] = useState<RadioStation[] | null>(null);
  const [directoryState, setDirectoryState] = useState<'idle' | 'loading' | 'error'>('idle');
  const [query, setQuery] = useState('');

  useEffect(() => {
    AsyncStorage.getItem(STATION_KEY)
      .then((v) => {
        if (!v) return;
        const s = JSON.parse(v);
        if (s?.url && typeof s.url === 'string' && s.url.startsWith('https://') && s.name) setStation(s);
      })
      .catch(() => {});
  }, []);

  const openPicker = useCallback(() => {
    setPickerOpen(true);
    if (directory || directoryState === 'loading') return;
    setDirectoryState('loading');
    loadDirectory()
      .then((list) => { setDirectory(list); setDirectoryState('idle'); })
      .catch(() => setDirectoryState('error'));
  }, [directory, directoryState]);

  useEffect(() => {
    isMountedRef.current = true;
    Animated.timing(fadeAnim, { toValue: 1, duration: 400, useNativeDriver: true }).start();

    if (Platform.OS !== 'web') {
      Audio.setAudioModeAsync({
        playsInSilentModeIOS: true,
        staysActiveInBackground: true,
        shouldDuckAndroid: true,
        playThroughEarpieceAndroid: false,
      }).catch((e) => console.log('[Radio] Audio mode error:', e));
    }

    return () => {
      isMountedRef.current = false;
      if (soundRef.current) {
        soundRef.current.unloadAsync().catch(() => {});
        soundRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (radioState === 'playing') {
      const pulse = Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, { toValue: 1.06, duration: 1500, useNativeDriver: true }),
          Animated.timing(pulseAnim, { toValue: 1, duration: 1500, useNativeDriver: true }),
        ])
      );
      pulse.start();
      return () => { pulse.stop(); };
    } else {
      pulseAnim.setValue(1);
    }
  }, [radioState, pulseAnim]);

  const stopSound = useCallback(async () => {
    if (soundRef.current) {
      try {
        await soundRef.current.stopAsync();
        await soundRef.current.unloadAsync();
      } catch (e) { console.log('[Radio] Stop error:', e); }
      soundRef.current = null;
    }
  }, []);

  const handlePlay = useCallback(async (override?: RadioStation) => {
    if (radioState === 'loading') return;
    const target = override ?? station;
    const streams = streamCandidates(target.url);

    if (radioState === 'playing' && !override) {
      console.log('[Radio] Stopping stream');
      if (soundRef.current) {
        try {
          await soundRef.current.stopAsync();
          await soundRef.current.unloadAsync();
        } catch (e) { console.log('[Radio] Stop error:', e); }
        soundRef.current = null;
      }
      if (isMountedRef.current) setRadioState('idle');
      return;
    }

    setRadioState('loading');

    let loaded = false;
    for (let i = 0; i < streams.length; i++) {
      if (!isMountedRef.current) return;
      const url = streams[i];
      console.log(`[Radio] Trying stream ${i + 1}/${streams.length}:`, url);
      try {
        if (soundRef.current) {
          try { await soundRef.current.unloadAsync(); } catch (_e) {}
          soundRef.current = null;
        }

        const { sound } = await Audio.Sound.createAsync(
          { uri: url },
          { shouldPlay: true, isLooping: false, progressUpdateIntervalMillis: 1000 },
        );

        if (!isMountedRef.current) { await sound.unloadAsync(); return; }

        const status = await sound.getStatusAsync();
        if (!status.isLoaded) {
          console.log(`[Radio] Stream ${i + 1} not loaded after create`);
          await sound.unloadAsync();
          continue;
        }

        soundRef.current = sound;

        sound.setOnPlaybackStatusUpdate((s) => {
          if (!isMountedRef.current) return;
          if (!s.isLoaded) {
            if ('error' in s && s.error) {
              console.log('[Radio] Playback error:', s.error);
              setRadioState('error');
              soundRef.current = null;
            }
          } else if (s.isLoaded && s.didJustFinish) {
            console.log('[Radio] Stream ended, attempting reconnect');
            setRadioState('idle');
            soundRef.current = null;
          }
        });

        if (isMountedRef.current) {
          setRadioState('playing');
          console.log('[Radio] Stream playing from:', url);
        }
        loaded = true;
        break;
      } catch (e: any) {
        console.log(`[Radio] Stream ${i + 1} failed:`, e?.message || e);
        continue;
      }
    }

    if (!loaded && isMountedRef.current) {
      console.log('[Radio] All streams failed');
      setRadioState('error');
    }
  }, [radioState, station]);

  const chooseStation = useCallback(async (next: RadioStation) => {
    setPickerOpen(false);
    setQuery('');
    setStation(next);
    AsyncStorage.setItem(STATION_KEY, JSON.stringify(next)).catch(() => {});
    if (radioState === 'playing' || radioState === 'error') {
      await stopSound();
      setRadioState('idle');
      // Start the new station straight away when something was already playing.
      setTimeout(() => { handlePlayRef.current?.(next); }, 0);
    }
  }, [radioState, stopSound]);

  const handlePlayRef = useRef<typeof handlePlay | null>(null);
  handlePlayRef.current = handlePlay;

  const handleRetry = useCallback(() => {
    console.log('[Radio] Retrying stream');
    setRadioState('idle');
  }, []);

  const waveAnims = useRef(
    Array.from({ length: 5 }, () => new Animated.Value(0.3))
  ).current;

  useEffect(() => {
    if (radioState === 'playing') {
      const animations = waveAnims.map((anim, i) =>
        Animated.loop(
          Animated.sequence([
            Animated.timing(anim, {
              toValue: 0.7 + Math.random() * 0.3,
              duration: 400 + i * 120,
              useNativeDriver: true,
            }),
            Animated.timing(anim, {
              toValue: 0.2 + Math.random() * 0.2,
              duration: 500 + i * 100,
              useNativeDriver: true,
            }),
          ])
        )
      );
      animations.forEach((a) => a.start());
      return () => { animations.forEach((a) => a.stop()); };
    } else {
      waveAnims.forEach((anim) => {
        Animated.timing(anim, { toValue: 0.3, duration: 300, useNativeDriver: true }).start();
      });
    }
  }, [radioState, waveAnims]);

  return (
    <View style={[styles.root, { backgroundColor: theme.background }]}>
      <LinearGradient
        colors={isDark
          ? ['rgba(107,158,145,0.06)', 'transparent', 'rgba(107,158,145,0.03)']
          : ['rgba(107,158,145,0.04)', 'transparent', 'rgba(107,158,145,0.02)']
        }
        style={StyleSheet.absoluteFill}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
      />
      <Stack.Screen options={{ headerShown: false }} />

      <View style={[styles.header, { paddingTop: insets.top + 4 }]}>
        <TouchableOpacity onPress={() => router.back()} hitSlop={12} style={styles.backBtn} accessibilityRole="button" accessibilityLabel={t('radio.goBack')}>
          <ChevronLeft size={22} color={theme.text} strokeWidth={1.8} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: theme.text }]}>{t('radio.liveRadio')}</Text>
        <View style={styles.headerRight} />
      </View>

      <Animated.View style={[styles.content, { opacity: fadeAnim }]}>
        <View style={styles.playerSection}>
          <Animated.View
            style={[
              styles.playerCircle,
              {
                transform: [{ scale: pulseAnim }],
                backgroundColor: radioState === 'playing'
                  ? Colors.primaryFill
                  : radioState === 'error'
                  ? Colors.danger
                  : isDark ? '#2A2A2C' : '#FFFFFF',
              },
            ]}
          >
            <TouchableOpacity
              onPress={radioState === 'error' ? handleRetry : () => handlePlay()}
              activeOpacity={0.8}
              disabled={radioState === 'loading'}
              style={styles.playerTouchable}
              accessibilityRole="button"
              accessibilityLabel={radioState === 'error' ? 'Retry radio' : radioState === 'playing' ? 'Pause radio' : 'Play radio'}
            >
              {radioState === 'loading' ? (
                <ActivityIndicator size="large" color={isDark ? '#fff' : Colors.primary} />
              ) : radioState === 'error' ? (
                <AlertCircle size={44} color="#fff" strokeWidth={1.5} />
              ) : radioState === 'playing' ? (
                <Pause size={44} color="#fff" strokeWidth={2} />
              ) : (
                <Play size={48} color={isDark ? Colors.primary : Colors.primaryDark} strokeWidth={2} style={{ marginLeft: 4 }} />
              )}
            </TouchableOpacity>
          </Animated.View>

          {radioState === 'playing' && (
            <View style={styles.waveformRow}>
              {waveAnims.map((anim, i) => (
                <Animated.View
                  key={`wave-${i}`}
                  style={[
                    styles.waveBar,
                    {
                      backgroundColor: Colors.primaryFill,
                      transform: [{ scaleY: anim }],
                    },
                  ]}
                />
              ))}
            </View>
          )}

          {radioState === 'playing' && (
            <View style={styles.liveIndicator}>
              <View style={styles.liveDot} />
              <Text style={[styles.liveText, { color: theme.dangerText }]}>{t('radio.live')}</Text>
            </View>
          )}
        </View>

        <View style={styles.infoSection}>
          <Radio size={18} color={Colors.primary} strokeWidth={1.8} />
          <Text style={[styles.stationName, { color: theme.text }]}>{station.name}</Text>
          <Text style={[styles.stationDesc, { color: theme.textSecondary }]}>{t('radio.liveQuranRadioNeedsInternet')}</Text>
          <TouchableOpacity
            style={[styles.changeBtn, { borderColor: theme.border }]}
            onPress={openPicker}
            accessibilityRole="button"
            accessibilityLabel={`Station: ${station.name}. Change station`}
            testID="radio-change-station"
          >
            <ListMusic size={16} color={theme.accentText} strokeWidth={1.8} />
            <Text style={[styles.changeText, { color: theme.accentText }]}>{t('radio.changeStation')}</Text>
          </TouchableOpacity>
        </View>

        {radioState === 'error' ? (
          <View style={styles.errorSection}>
            <Text style={[styles.errorText, { color: theme.dangerText }]}>
              {t('radio.thisStationIsNotResponding')}
            </Text>
            <TouchableOpacity accessibilityRole="button" style={[styles.actionBtn, { backgroundColor: Colors.primaryFill }]} onPress={handleRetry} activeOpacity={0.7}>
              <Text style={styles.actionBtnText}>{t('radio.tryAgain')}</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <TouchableOpacity accessibilityRole="button"
            style={[
              styles.actionBtn,
              {
                backgroundColor: radioState === 'playing'
                  ? isDark ? 'rgba(212,87,78,0.1)' : 'rgba(212,87,78,0.08)'
                  : Colors.primaryFill,
              },
            ]}
            onPress={() => handlePlay()}
            activeOpacity={0.7}
            disabled={radioState === 'loading'}
          >
            {radioState === 'loading' ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : radioState === 'playing' ? (
              <>
                <Volume2 size={16} color={Colors.danger} strokeWidth={1.8} />
                <Text style={[styles.actionBtnText, { color: theme.dangerText }]}>{t('radio.stopListening')}</Text>
              </>
            ) : (
              <>
                <Play size={16} color="#fff" strokeWidth={2} />
                <Text style={styles.actionBtnText}>{t('radio.startListening')}</Text>
              </>
            )}
          </TouchableOpacity>
        )}
      </Animated.View>

      <View style={[styles.disclaimer, { paddingBottom: insets.bottom + 16 }]}>
        <Text style={[styles.disclaimerText, { color: theme.textTertiary }]}>
          {RADIO_CREDIT}. All rights belong to the broadcasters.
        </Text>
      </View>

      <Modal visible={pickerOpen} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setPickerOpen(false)}>
        <View style={[styles.sheet, { backgroundColor: theme.background }]}>
          <View style={[styles.sheetHeader, { borderBottomColor: theme.border }]}>
            <Text style={[styles.sheetTitle, { color: theme.text }]}>{t('radio.chooseAStation')}</Text>
            <TouchableOpacity onPress={() => setPickerOpen(false)} style={styles.sheetDone} accessibilityRole="button" testID="radio-picker-done">
              <Text style={[styles.sheetDoneText, { color: theme.accentText }]}>{t('radio.done')}</Text>
            </TouchableOpacity>
          </View>
          <View style={[styles.searchBox, { backgroundColor: theme.surfaceSecondary }]}>
            <TextInput
              style={[styles.searchInput, { color: theme.text }]}
              placeholder={t('radio.searchStations')}
              placeholderTextColor={theme.textTertiary}
              value={query}
              onChangeText={setQuery}
              accessibilityLabel={t('radio.searchStations')}
              testID="radio-search"
            />
          </View>
          <FlatList
            data={(() => {
              const q = query.trim().toLowerCase();
              const featuredIds = new Set(FEATURED_STATIONS.map((x) => x.id));
              const featured = FEATURED_STATIONS.filter((x) => !q || x.name.toLowerCase().includes(q)).map((x) => ({ ...x, section: 'Featured' }));
              const rest = (directory ?? []).filter((x) => !featuredIds.has(x.id) && (!q || x.name.toLowerCase().includes(q))).map((x) => ({ ...x, section: 'All stations' }));
              return [...featured, ...rest];
            })()}
            keyExtractor={(item) => `${item.section}-${item.id}`}
            keyboardShouldPersistTaps="handled"
            ListFooterComponent={
              directoryState === 'loading' ? (
                <View style={styles.sheetNote}><ActivityIndicator color={theme.accentText} /></View>
              ) : directoryState === 'error' ? (
                <Text style={[styles.sheetNoteText, { color: theme.textSecondary }]}>{t('radio.moreStationsCouldNotBe')}</Text>
              ) : null
            }
            renderItem={({ item }) => {
              const selected = item.url === station.url;
              return (
                <View>
                  <TouchableOpacity
                    style={[styles.stationRow, { borderBottomColor: theme.border }, selected && { backgroundColor: theme.active }]}
                    onPress={() => chooseStation({ id: item.id, name: item.name, url: item.url })}
                    accessibilityRole="button"
                    accessibilityState={{ selected }}
                  >
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.stationRowText, { color: theme.text }]}>{item.name}</Text>
                      <Text style={[styles.stationRowSub, { color: theme.textTertiary }]}>{item.section}</Text>
                    </View>
                    {selected && <Check size={16} color={theme.accentText} strokeWidth={2} />}
                  </TouchableOpacity>
                </View>
              );
            }}
          />
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  changeBtn: { flexDirection: 'row' as const, alignItems: 'center', gap: 6, minHeight: 44, paddingHorizontal: 16, borderRadius: 999, borderWidth: 1, marginTop: 12 },
  changeText: { fontFamily: fontFamily.system, fontSize: 14, fontWeight: fw.semibold },
  sheet: { flex: 1 },
  sheetHeader: { flexDirection: 'row' as const, alignItems: 'center', justifyContent: 'space-between', paddingLeft: 16, borderBottomWidth: StyleSheet.hairlineWidth },
  sheetTitle: { fontFamily: fontFamily.system, fontSize: 16, fontWeight: fw.semibold },
  sheetDone: { minHeight: 48, minWidth: 64, alignItems: 'center', justifyContent: 'center' },
  sheetDoneText: { fontFamily: fontFamily.system, fontSize: 15, fontWeight: fw.medium },
  searchBox: { margin: 16, borderRadius: 10, paddingHorizontal: 14 },
  searchInput: { fontFamily: fontFamily.system, fontSize: 16, paddingVertical: 10 },
  stationRow: { flexDirection: 'row' as const, alignItems: 'center', gap: 8, paddingHorizontal: 16, minHeight: 56, paddingVertical: 8, borderBottomWidth: StyleSheet.hairlineWidth },
  stationRowText: { fontFamily: fontFamily.system, fontSize: 15 },
  stationRowSub: { fontFamily: fontFamily.system, fontSize: 12, marginTop: 2 },
  sheetNote: { padding: 20, alignItems: 'center' },
  sheetNoteText: { fontFamily: fontFamily.system, fontSize: 13, lineHeight: 18, padding: 20, textAlign: 'center' as const },
  root: { flex: 1 },
  header: { flexDirection: 'row' as const, alignItems: 'center', paddingBottom: 12, paddingHorizontal: 16 },
  backBtn: { width: 44, height: 44, justifyContent: 'center' },
  headerTitle: { fontFamily: fontFamily.system, flex: 1, textAlign: 'center' as const, fontSize: 16, fontWeight: fw.medium },
  headerRight: { width: 40 },
  content: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32 },
  playerSection: { alignItems: 'center', justifyContent: 'center', marginBottom: 40, width: '100%', paddingVertical: 16 },
  playerCircle: {
    width: 160,
    height: 160,
    borderRadius: 80,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.12,
    shadowRadius: 20,
    elevation: 12,
  },
  playerTouchable: { width: 160, height: 160, borderRadius: 80, alignItems: 'center', justifyContent: 'center' },
  waveformRow: { flexDirection: 'row' as const, alignItems: 'center', justifyContent: 'center', gap: 4, marginTop: 20, height: 28 },
  waveBar: { width: 3, height: 28, borderRadius: 2 },
  liveIndicator: { flexDirection: 'row' as const, alignItems: 'center', gap: 6, marginTop: 16, paddingHorizontal: 12, paddingVertical: 5, borderRadius: 10, backgroundColor: 'rgba(212,87,78,0.1)' },
  liveDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: Colors.danger },
  liveText: { fontFamily: fontFamily.system, fontSize: 12, fontWeight: fw.bold, letterSpacing: 1 },
  infoSection: { alignItems: 'center', gap: 8, marginBottom: 32 },
  stationName: { fontFamily: fontFamily.system, fontSize: 20, fontWeight: fw.semibold, letterSpacing: -0.3, textAlign: 'center' as const },
  stationDesc: { fontFamily: fontFamily.system, fontSize: 14, fontWeight: fw.regular, textAlign: 'center' as const },
  errorSection: { alignItems: 'center', gap: 16 },
  errorText: { fontFamily: fontFamily.system, fontSize: 14, fontWeight: fw.regular, textAlign: 'center' as const },
  actionBtn: {
    flexDirection: 'row' as const,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingHorizontal: 36,
    paddingVertical: 18,
    borderRadius: 16,
    minWidth: 220,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 6,
  },
  actionBtnText: { fontFamily: fontFamily.system, fontSize: 15, fontWeight: fw.medium, color: '#fff' },
  disclaimer: { paddingHorizontal: 32 },
  disclaimerText: { fontFamily: fontFamily.system, fontSize: 12, fontWeight: fw.regular, textAlign: 'center' as const, lineHeight: 17 },
});

