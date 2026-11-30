import { Tabs } from "expo-router";
import { t } from '@/i18n';
import { Home, Clock, Compass, BookOpen, LayoutGrid } from "lucide-react-native";
import React from "react";
import { Platform, View, StyleSheet } from "react-native";
import { useApp } from "@/providers/AppProvider";

type IconType = typeof Home;

/** Tab icon with a small indicator bar under the active tab. */
function TabIcon({ Icon, color, size, focused }: { Icon: IconType; color: string; size: number; focused: boolean }) {
  return (
    <View style={styles.iconWrap}>
      <Icon size={size - 2} color={color} strokeWidth={focused ? 2.1 : 1.8} />
      <View style={[styles.indicator, { backgroundColor: focused ? color : 'transparent' }]} />
    </View>
  );
}

export default function TabLayout() {
  const { theme } = useApp();

  const icon = (Icon: IconType) =>
    function TabBarIcon({ color, size, focused }: { color: string; size: number; focused: boolean }) {
      return <TabIcon Icon={Icon} color={color} size={size} focused={focused} />;
    };

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: theme.accentText,
        tabBarInactiveTintColor: theme.tabBarInactive,
        tabBarStyle: {
          backgroundColor: theme.tabBar,
          borderTopColor: theme.border,
          borderTopWidth: 0.5,
          elevation: 0,
          shadowOpacity: 0,
          ...(Platform.OS === 'web' ? { height: 64 } : {}),
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '600' as const,
          letterSpacing: 0.1,
        },
      }}
    >
      <Tabs.Screen name="(home)" options={{ title: t('tabs.home'), tabBarIcon: icon(Home) }} />
      <Tabs.Screen name="prayer" options={{ title: t('tabs.prayer'), tabBarIcon: icon(Clock) }} />
      <Tabs.Screen name="qibla" options={{ title: t('tabs.qibla'), tabBarIcon: icon(Compass) }} />
      <Tabs.Screen name="quran" options={{ title: t('tabs.quran'), tabBarIcon: icon(BookOpen) }} />
      <Tabs.Screen name="more" options={{ title: t('tabs.more'), tabBarIcon: icon(LayoutGrid) }} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  iconWrap: { alignItems: 'center', justifyContent: 'center', gap: 3 },
  indicator: { width: 16, height: 3, borderRadius: 2 },
});
