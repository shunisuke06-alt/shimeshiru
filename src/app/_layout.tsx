import { Stack } from 'expo-router';
import { useEffect } from 'react';
import { Platform } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { PrefsProvider } from '../lib/prefs';
import { C } from '../lib/theme';

export default function RootLayout() {
  // Webでは見出し用の書体をGoogle Fontsから読み込む
  useEffect(() => {
    if (Platform.OS !== 'web' || document.getElementById('gf-zen')) return;
    const l = document.createElement('link');
    l.id = 'gf-zen';
    l.rel = 'stylesheet';
    l.href = 'https://fonts.googleapis.com/css2?family=Zen+Kaku+Gothic+New:wght@500;700&display=swap';
    document.head.appendChild(l);
  }, []);
  return (
    <PrefsProvider>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: C.paper },
          headerTintColor: C.ink,
          headerTitleStyle: { fontWeight: '600' },
          contentStyle: { backgroundColor: C.paper },
          headerBackTitle: '戻る',
          headerShadowVisible: false,
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false, title: 'シメシル' }} />
        <Stack.Screen name="company/[slug]" options={{ title: '企業' }} />
      </Stack>
    </PrefsProvider>
  );
}
