import React, { useState, useMemo } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Modal, TextInput, FlatList, ActivityIndicator, Linking } from 'react-native';
import { Check, Navigation2, MapPin, ChevronDown, ChevronUp } from 'lucide-react-native';
import { useApp } from '@/providers/AppProvider';
import Colors from '@/constants/colors';
import cities from '@/constants/cities';
import { fontFamily, fontWeight as fw } from '@/constants/typography';
import EmptySearch from '@/components/EmptySearch';
import { locateOnce, isValidCoordinate, formatCoordinate } from '@/utils/location';
import { touch } from '@/constants/layout';

interface CityPickerModalProps {
  visible: boolean;
  onClose: () => void;
}

/** City picker shared by Home ("Select location") and Settings. */
export default function CityPickerModal({ visible, onClose }: CityPickerModalProps) {
  const { theme, isDark, settings, updateSettings } = useApp();
  const [search, setSearch] = useState('');
  const [locating, setLocating] = useState(false);
  const [message, setMessage] = useState<{ text: string; settings?: boolean } | null>(null);
  const [manualOpen, setManualOpen] = useState(false);
  const [latText, setLatText] = useState('');
  const [lngText, setLngText] = useState('');
  const [nameText, setNameText] = useState('');
  const custom = settings.customLocation;

  const filtered = useMemo(() => {
    if (!search.trim()) return cities;
    const q = search.toLowerCase();
    return cities.filter((c) => c.name.toLowerCase().includes(q) || c.country.toLowerCase().includes(q));
  }, [search]);

  const close = () => {
    setSearch('');
    setMessage(null);
    setManualOpen(false);
    onClose();
  };

  const useMyLocation = async () => {
    setLocating(true);
    setMessage(null);
    const res = await locateOnce();
    setLocating(false);
    if (res.ok) {
      updateSettings({ customLocation: res.location });
      close();
      return;
    }
    if (res.reason === 'denied') setMessage({ text: 'Location permission is off. Allow it in Settings, or pick a city or enter coordinates below.', settings: true });
    else if (res.reason === 'unavailable') setMessage({ text: 'Location needs the latest app update. Pick a city or enter coordinates below.' });
    else setMessage({ text: 'Could not get your location. Check that location is on, or pick a city below.' });
  };

  const saveManual = () => {
    const lat = parseFloat(latText.replace(',', '.'));
    const lng = parseFloat(lngText.replace(',', '.'));
    if (!isValidCoordinate(lat, lng)) {
      setMessage({ text: 'Enter latitude from -90 to 90 and longitude from -180 to 180, e.g. 3.595 and 98.672.' });
      return;
    }
    updateSettings({ customLocation: { name: nameText.trim() || 'Custom location', lat, lng } });
    setLatText(''); setLngText(''); setNameText('');
    close();
  };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={close}>
      <View style={[styles.root, { backgroundColor: theme.background }]}>
        <View style={[styles.header, { borderBottomColor: theme.border }]}>
          <Text style={[styles.title, { color: theme.text }]}>Select City</Text>
          <TouchableOpacity onPress={close} hitSlop={12} accessibilityRole="button">
            <Text style={[styles.done, { color: theme.accentText }]}>Done</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.locBlock}>
          <TouchableOpacity
            style={[styles.locBtn, { backgroundColor: theme.active }]}
            onPress={useMyLocation}
            disabled={locating}
            accessibilityRole="button"
            accessibilityLabel="Use my location"
            testID="use-my-location"
          >
            {locating ? <ActivityIndicator color={theme.accentText} /> : <Navigation2 size={18} color={theme.accentText} strokeWidth={2} />}
            <Text style={[styles.locBtnText, { color: theme.accentText }]}>{locating ? 'Finding your location…' : 'Use my location'}</Text>
          </TouchableOpacity>
          {custom && (
            <View style={[styles.currentRow, { borderColor: theme.border }]} accessible accessibilityLabel={`Current location ${custom.name}, ${formatCoordinate(custom.lat, custom.lng)}`}>
              <MapPin size={16} color={theme.accentText} strokeWidth={2} />
              <View style={{ flex: 1 }}>
                <Text style={[styles.rowText, { color: theme.text }]}>{custom.name}</Text>
                <Text style={[styles.rowSub, { color: theme.textSecondary }]}>{formatCoordinate(custom.lat, custom.lng)}</Text>
              </View>
              <Check size={16} color={Colors.primary} strokeWidth={2} />
            </View>
          )}
          {message && (
            <Text style={[styles.message, { color: theme.textSecondary }]}>
              {message.text}
              {message.settings ? <Text style={{ color: theme.accentText }} onPress={() => Linking.openSettings()}>  Open Settings</Text> : null}
            </Text>
          )}
          <TouchableOpacity
            style={styles.manualToggle}
            onPress={() => setManualOpen((o) => !o)}
            accessibilityRole="button"
            accessibilityState={{ expanded: manualOpen }}
            testID="enter-coordinates"
          >
            <Text style={[styles.manualToggleText, { color: theme.text }]}>Enter coordinates</Text>
            {manualOpen ? <ChevronUp size={16} color={theme.textTertiary} /> : <ChevronDown size={16} color={theme.textTertiary} />}
          </TouchableOpacity>
          {manualOpen && (
            <View style={styles.manual}>
              <View style={styles.manualRow}>
                <View style={styles.flex1}>
                  <Text style={[styles.label, { color: theme.textSecondary }]}>Latitude</Text>
                  <TextInput style={[styles.input, { color: theme.text, backgroundColor: theme.surfaceSecondary }]} value={latText} onChangeText={setLatText} keyboardType="numbers-and-punctuation" placeholder="e.g. 3.595" placeholderTextColor={theme.textTertiary} accessibilityLabel="Latitude" testID="lat-input" />
                </View>
                <View style={styles.flex1}>
                  <Text style={[styles.label, { color: theme.textSecondary }]}>Longitude</Text>
                  <TextInput style={[styles.input, { color: theme.text, backgroundColor: theme.surfaceSecondary }]} value={lngText} onChangeText={setLngText} keyboardType="numbers-and-punctuation" placeholder="e.g. 98.672" placeholderTextColor={theme.textTertiary} accessibilityLabel="Longitude" testID="lng-input" />
                </View>
              </View>
              <Text style={[styles.label, { color: theme.textSecondary }]}>Place name (optional)</Text>
              <TextInput style={[styles.input, { color: theme.text, backgroundColor: theme.surfaceSecondary }]} value={nameText} onChangeText={setNameText} placeholder="e.g. Medan" placeholderTextColor={theme.textTertiary} accessibilityLabel="Place name" testID="place-input" />
              <TouchableOpacity style={[styles.saveBtn, { backgroundColor: Colors.primaryFill }]} onPress={saveManual} accessibilityRole="button" testID="save-coordinates">
                <Text style={styles.saveText}>Save location</Text>
              </TouchableOpacity>
            </View>
          )}
          <Text style={[styles.listHead, { color: theme.textTertiary }]}>OR CHOOSE A CITY</Text>
        </View>
        <View style={[styles.search, { backgroundColor: theme.surfaceSecondary }]}>
          <TextInput
            style={[styles.searchInput, { color: theme.text }]}
            placeholder="Search cities..."
            placeholderTextColor={theme.textTertiary}
            value={search}
            onChangeText={setSearch}
            accessibilityLabel="Search cities"
          />
        </View>
        <FlatList
          data={filtered}
          keyExtractor={(item) => `${item.name}-${item.country}`}
          keyboardShouldPersistTaps="handled"
          ListEmptyComponent={
            search.trim() ? (
              <EmptySearch
                query={search}
                noun="city"
                hint="Not listed? Use my location or enter coordinates above."
              />
            ) : null
          }
          renderItem={({ item }) => {
            const realIdx = cities.indexOf(item);
            const selected = !custom && realIdx === settings.selectedCityIndex;
            return (
              <TouchableOpacity
                style={[styles.row, selected && { backgroundColor: isDark ? 'rgba(107,158,145,0.08)' : 'rgba(107,158,145,0.04)' }]}
                onPress={() => {
                  updateSettings({ selectedCityIndex: realIdx, customLocation: null });
                  close();
                }}
                accessibilityRole="button"
                accessibilityState={{ selected }}
              >
                <Text style={[styles.rowText, { color: theme.text }]}>{item.name}</Text>
                <Text style={[styles.rowSub, { color: theme.textTertiary }]}>{item.country}</Text>
                {selected && <Check size={16} color={Colors.primary} strokeWidth={2} />}
              </TouchableOpacity>
            );
          }}
        />
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: { flexDirection: 'row' as const, justifyContent: 'space-between', alignItems: 'center', padding: 16, borderBottomWidth: StyleSheet.hairlineWidth },
  title: { fontFamily: fontFamily.system, fontSize: 16, fontWeight: fw.semibold },
  done: { fontFamily: fontFamily.system, fontSize: 15, fontWeight: fw.medium },
  search: { marginHorizontal: 16, marginVertical: 8, borderRadius: 10, paddingHorizontal: 14 },
  searchInput: { fontFamily: fontFamily.system, fontSize: 16, paddingVertical: 10 },
  row: { flexDirection: 'row' as const, alignItems: 'center', gap: 8, paddingHorizontal: 16, paddingVertical: 14, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: 'rgba(0,0,0,0.04)' },
  rowText: { fontFamily: fontFamily.system, flex: 1, fontSize: 15, fontWeight: fw.regular },
  locBlock: { paddingHorizontal: 16, paddingTop: 16, gap: 10 },
  locBtn: { flexDirection: 'row' as const, alignItems: 'center', justifyContent: 'center', gap: 8, minHeight: touch.min, borderRadius: 12 },
  locBtnText: { fontFamily: fontFamily.system, fontSize: 15, fontWeight: fw.semibold },
  currentRow: { flexDirection: 'row' as const, alignItems: 'center', gap: 10, padding: 12, borderRadius: 12, borderWidth: 1 },
  message: { fontFamily: fontFamily.system, fontSize: 13, lineHeight: 18 },
  manualToggle: { flexDirection: 'row' as const, alignItems: 'center', justifyContent: 'space-between', minHeight: touch.min },
  manualToggleText: { fontFamily: fontFamily.system, fontSize: 15, fontWeight: fw.medium },
  manual: { gap: 8 },
  manualRow: { flexDirection: 'row' as const, gap: 10 },
  flex1: { flex: 1 },
  label: { fontFamily: fontFamily.system, fontSize: 13, marginBottom: 4 },
  input: { fontFamily: fontFamily.system, fontSize: 16, borderRadius: 10, paddingHorizontal: 12, minHeight: 44 },
  saveBtn: { minHeight: touch.min, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginTop: 4 },
  saveText: { fontFamily: fontFamily.system, color: '#fff', fontSize: 15, fontWeight: fw.semibold },
  listHead: { fontFamily: fontFamily.system, fontSize: 12, fontWeight: fw.semibold, letterSpacing: 0.6, marginTop: 6, marginBottom: 2 },
  rowSub: { fontFamily: fontFamily.system, fontSize: 13, fontWeight: fw.regular },
});
