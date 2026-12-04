import { Tabs } from 'expo-router';
import { Text, type ColorValue } from 'react-native';
import { C } from '../../lib/theme';

const icon = (ch: string) => ({ color }: { color: ColorValue }) => <Text style={{ color, fontSize: 18, fontWeight: '800' }}>{ch}</Text>;

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: C.paper },
        headerTitleStyle: { fontWeight: '800', color: C.ink },
        headerShadowVisible: false,
        tabBarActiveTintColor: C.shu,
        tabBarInactiveTintColor: C.sub,
        tabBarStyle: { backgroundColor: C.card, borderTopColor: C.line, height: 66, paddingTop: 4, paddingBottom: 6 },
        tabBarItemStyle: { paddingVertical: 2 },
        tabBarLabelStyle: { fontSize: 11, fontWeight: '700', lineHeight: 16 },
        sceneStyle: { backgroundColor: C.paper },
      }}
    >
      <Tabs.Screen name="index" options={{ title: '締切', headerTitle: 'シメシル', tabBarIcon: icon('〆') }} />
      <Tabs.Screen name="calendar" options={{ title: 'カレンダー', tabBarIcon: icon('▦') }} />
      <Tabs.Screen name="companies" options={{ title: '企業', tabBarIcon: icon('◎') }} />
      <Tabs.Screen name="mypage" options={{ title: 'フォロー', tabBarIcon: icon('★') }} />
    </Tabs>
  );
}
