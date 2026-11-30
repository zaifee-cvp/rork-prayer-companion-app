import React, { useState, useMemo } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Modal, TextInput, FlatList } from 'react-native';
import { Check } from 'lucide-react-native';
import { useApp } from '@/providers/AppProvider';
import Colors from '@/constants/colors';
import cities from '@/constants/cities';
import { fontFamily, fontWeight as fw } from '@/constants/typography';
import EmptySearch from '@/components/EmptySearch';

interface CityPickerModalProps {
  visible: boolean;
  onClose: () => void;
}

/** City picker shared by Home ("Select location") and Settings. */
export default function CityPickerModal({ visible, onClose }: CityPickerModalProps) {
  const { theme, isDark, settings, updateSettings } = useApp();
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    if (!search.trim()) return cities;
    const q = search.toLowerCase();
    return cities.filter((c) => c.name.toLowerCase().includes(q) || c.country.toLowerCase().includes(q));
  }, [search]);

  const close = () => {
    setSearch('');
    onClose();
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
                hint="Only listed cities are available. Choose the nearest city in your time zone."
              />
            ) : null
          }
          renderItem={({ item }) => {
            const realIdx = cities.indexOf(item);
            const selected = realIdx === settings.selectedCityIndex;
            return (
              <TouchableOpacity
                style={[styles.row, selected && { backgroundColor: isDark ? 'rgba(107,158,145,0.08)' : 'rgba(107,158,145,0.04)' }]}
                onPress={() => {
                  updateSettings({ selectedCityIndex: realIdx });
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
  search: { margin: 16, borderRadius: 10, paddingHorizontal: 14 },
  searchInput: { fontFamily: fontFamily.system, fontSize: 15, paddingVertical: 10 },
  row: { flexDirection: 'row' as const, alignItems: 'center', gap: 8, paddingHorizontal: 16, paddingVertical: 14, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: 'rgba(0,0,0,0.04)' },
  rowText: { fontFamily: fontFamily.system, flex: 1, fontSize: 15, fontWeight: fw.regular },
  rowSub: { fontFamily: fontFamily.system, fontSize: 13, fontWeight: fw.regular },
});
