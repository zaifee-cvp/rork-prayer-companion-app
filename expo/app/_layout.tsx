import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import React, { useEffect, Component, ErrorInfo } from "react";
import { View, Text, TouchableOpacity, StyleSheet, Platform } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { StatusBar } from "expo-status-bar";
import { AppProvider, useApp } from "@/providers/AppProvider";
import { ReviewProvider } from "@/providers/ReviewProvider";
import Colors from "@/constants/colors";

import { t } from '@/i18n';
SplashScreen.preventAutoHideAsync();

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 2,
      staleTime: 5 * 60 * 1000,
    },
  },
});

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

class ErrorBoundary extends Component<{ children: React.ReactNode }, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false, error: null };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.log('[ErrorBoundary] Caught error:', error.message, info.componentStack);
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null });
  };

  render() {
    if (this.state.hasError) {
      return (
        <View style={ebStyles.container}>
          <Text style={ebStyles.title}>{t('layout.somethingWentWrong')}</Text>
          <Text style={ebStyles.message}>{this.state.error?.message || 'An unexpected error occurred'}</Text>
          <TouchableOpacity accessibilityRole="button" style={ebStyles.button} onPress={this.handleReset}>
            <Text style={ebStyles.buttonText}>{t('layout.tryAgain')}</Text>
          </TouchableOpacity>
        </View>
      );
    }
    return this.props.children;
  }
}

const ebStyles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 32, backgroundColor: '#1A1A1C' },
  title: { fontSize: 22, fontWeight: '600', color: '#F0EFED', marginBottom: 12, letterSpacing: -0.3 },
  message: { fontSize: 14, color: '#B5B5B8', textAlign: 'center', marginBottom: 24, lineHeight: 20 },
  button: { backgroundColor: Colors.primaryFill, paddingHorizontal: 28, paddingVertical: 14, borderRadius: 12 },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '500' },
});

function RootLayoutNav() {
  return (
    <Stack screenOptions={{ headerBackTitle: "Back" }}>
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="onboarding" options={{ headerShown: false, gestureEnabled: false }} />
      <Stack.Screen
        name="paywall"
        options={{
          headerShown: false,
          presentation: "modal",
        }}
      />
      <Stack.Screen
        name="dhikr"
        options={{
          headerShown: false,
          presentation: "modal",
        }}
      />
      <Stack.Screen
        name="radio"
        options={{
          headerShown: false,
          presentation: "modal",
        }}
      />
      <Stack.Screen name="+not-found" options={{ headerShown: false }} />
    </Stack>
  );
}

/** Web preview only: the app is a phone app, so on a wide browser it is shown in a
 * phone-width column instead of stretching edge to edge. Native builds are untouched. */
function WebFrame({ children }: { children: React.ReactNode }) {
  const { theme, isDark } = useApp();
  if (Platform.OS !== 'web') return <>{children}</>;
  return (
    <View style={[frameStyles.outer, { backgroundColor: isDark ? '#111113' : '#E9E7E1' }]}>
      <View style={[frameStyles.inner, { backgroundColor: theme.background }]}>{children}</View>
    </View>
  );
}

const frameStyles = StyleSheet.create({
  outer: { flex: 1, alignItems: 'center' },
  inner: { flex: 1, width: '100%', maxWidth: 480, overflow: 'hidden' },
});

export default function RootLayout() {
  useEffect(() => {
    SplashScreen.hideAsync();
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <ErrorBoundary>
          <AppProvider>
            <ReviewProvider>
              <StatusBar style="auto" />
              <WebFrame>
                <RootLayoutNav />
              </WebFrame>
            </ReviewProvider>
          </AppProvider>
        </ErrorBoundary>
      </GestureHandlerRootView>
    </QueryClientProvider>
  );
}
