import { useEffect } from 'react';
import { SplashScreen, Stack, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useColorScheme } from 'react-native';
import { Store } from '../src/data/mmkv/store';
import { getDatabase } from '../src/data/db/database';
import { AnalyticsService } from '../src/services/AnalyticsService';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const router = useRouter();
  const colorScheme = useColorScheme();

  useEffect(() => {
    // Bootstrap DB + analytics, then route
    try {
      getDatabase(); // runs migrations
    } catch (e) {
      console.error('DB init failed', e);
    }

    AnalyticsService.flush().catch(() => {});

    const onboardingDone = Store.isOnboardingComplete();

    if (!onboardingDone) {
      router.replace('/onboarding');
    } else {
      router.replace('/(tabs)');
    }

    SplashScreen.hideAsync();
  }, [router]);

  return (
    <>
      <StatusBar style={colorScheme === 'dark' ? 'light' : 'dark'} />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="onboarding" />
        <Stack.Screen name="player/[sessionId]" options={{ animation: 'slide_from_bottom' }} />
      </Stack>
    </>
  );
}
