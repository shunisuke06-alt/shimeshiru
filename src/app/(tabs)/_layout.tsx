import { Ionicons } from '@expo/vector-icons';
import { router, Tabs } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Brand, T, type IconName } from '../../components/ui';
import { usePrefs } from '../../lib/prefs';
import { C, useLayout } from '../../lib/theme';

const ITEMS: Record<string, { label: string; icon: IconName; on: IconName; href: string }> = {
  index: { href: '/', label: '締切', icon: 'flame-outline', on: 'flame' },
  calendar: { href: '/calendar', label: 'カレンダー', icon: 'calendar-outline', on: 'calendar' },
  companies: { href: '/companies', label: '企業', icon: 'business-outline', on: 'business' },
  mypage: { href: '/mypage', label: 'フォロー', icon: 'star-outline', on: 'star' },
};

// 幅が広いときは左のメニュー、スマホでは下のタブにする
function NavBar({ state }: any) {
  const L = useLayout();
  const ins = useSafeAreaInsets();
  const { p } = usePrefs();
  const items = state.routes.map((r: any, i: number) => {
    const it = ITEMS[r.name];
    const on = state.index === i;
    const go = () => { if (!on) router.navigate(it.href as any); };
    return { key: r.key, it, on, go, badge: r.name === 'mypage' && p.follow.length ? p.follow.length : 0 };
  });

  if (L.side) {
    return (
      <View style={s.side}>
        <View style={{ paddingHorizontal: 10, marginBottom: 28 }}><Brand /></View>
        {items.map(({ key, it, on, go, badge }: any) => (
          <Pressable key={key} onPress={go} accessibilityRole="tab" accessibilityState={{ selected: on }} style={({ hovered }: any) => [s.sItem, on && s.sOn, hovered && !on && { backgroundColor: C.wash }]}>
            <Ionicons name={on ? it.on : it.icon} size={19} color={on ? C.shu : C.sub} />
            <T style={[s.sT, on && { color: C.ink }]}>{it.label}</T>
            {badge ? <T style={s.badge}>{badge}</T> : null}
          </Pressable>
        ))}
        <T style={s.note}>28卒向け｜人気企業の公式採用ページだけを確認しています</T>
      </View>
    );
  }
  return (
    <View style={[s.bottom, { paddingBottom: Math.max(ins.bottom, 8) }]}>
      {items.map(({ key, it, on, go, badge }: any) => (
        <Pressable key={key} onPress={go} accessibilityRole="tab" accessibilityState={{ selected: on }} style={s.bItem}>
          <View>
            <Ionicons name={on ? it.on : it.icon} size={22} color={on ? C.shu : C.faint} />
            {badge ? <View style={s.bDot} /> : null}
          </View>
          <T style={[s.bT, on && { color: C.ink }]}>{it.label}</T>
        </Pressable>
      ))}
    </View>
  );
}

export default function TabsLayout() {
  const L = useLayout();
  return (
    <Tabs
      tabBar={(props) => <NavBar {...props} />}
      screenOptions={{ headerShown: false, tabBarPosition: L.side ? 'left' : 'bottom', sceneStyle: { backgroundColor: C.paper } }}
    >
      <Tabs.Screen name="index" options={{ title: '締切 | シメシル' }} />
      <Tabs.Screen name="calendar" options={{ title: 'カレンダー | シメシル' }} />
      <Tabs.Screen name="companies" options={{ title: '企業 | シメシル' }} />
      <Tabs.Screen name="mypage" options={{ title: 'フォロー | シメシル' }} />
    </Tabs>
  );
}

const s = StyleSheet.create({
  side: { width: 232, paddingTop: 32, paddingHorizontal: 16, backgroundColor: C.paper, borderRightWidth: 1, borderRightColor: C.line, gap: 4 },
  sItem: { flexDirection: 'row', alignItems: 'center', gap: 12, height: 46, paddingHorizontal: 12, borderRadius: 12 },
  sOn: { backgroundColor: C.card, borderWidth: 1, borderColor: C.line },
  sT: { fontSize: 15, fontWeight: '800', color: C.sub },
  badge: { marginLeft: 'auto', fontSize: 12, fontWeight: '900', color: '#fff', backgroundColor: C.shu, borderRadius: 999, paddingHorizontal: 7, paddingVertical: 1, overflow: 'hidden' },
  note: { marginTop: 'auto', marginBottom: 24, fontSize: 11.5, lineHeight: 18, color: C.faint, paddingHorizontal: 10 },
  bottom: { flexDirection: 'row', backgroundColor: 'rgba(255,255,255,0.97)', borderTopWidth: 1, borderTopColor: C.line, paddingTop: 8 },
  bItem: { flex: 1, alignItems: 'center', gap: 3, minHeight: 48, justifyContent: 'center' },
  bT: { fontSize: 11, fontWeight: '800', color: C.faint },
  bDot: { position: 'absolute', top: -1, right: -4, width: 8, height: 8, borderRadius: 4, backgroundColor: C.shu },
});
