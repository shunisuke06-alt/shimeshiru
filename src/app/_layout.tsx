import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { PrefsProvider } from '../lib/prefs';
import { C } from '../lib/theme';

export default function RootLayout() {
  return (
    <PrefsProvider>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: C.paper },
          headerTintColor: C.ink,
          headerTitleStyle: { fontWeight: '800' },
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
