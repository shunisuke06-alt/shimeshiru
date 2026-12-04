import { Ionicons } from '@expo/vector-icons';
import { Stack, useLocalSearchParams } from 'expo-router';
import { Linking, Pressable, StyleSheet, View } from 'react-native';
import { Badge, BookingCard, Empty, FollowButton, Screen, Section, T } from '../../components/ui';
import { bySlug, dayDiff, fmt, isPending, statusOf } from '../../lib/data';
import { C } from '../../lib/theme';

export default function CompanyScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const c = bySlug[slug ?? ''];
  if (!c) return <Screen><Empty>企業が見つかりませんでした。</Empty></Screen>;
  const evs = [...c.events].sort((a, b) => Number(statusOf(a) === 'closed') - Number(statusOf(b) === 'closed'));

  return (
    <Screen aside={<BookingCard />}>
      <Stack.Screen options={{ title: c.name }} />
      <View style={s.hero}>
        <View style={s.rank}><T style={s.rankN}>{c.rank}</T><T style={s.rankL}>位</T></View>
        <View style={{ flex: 1 }}>
          <T style={s.ind}>{c.industry}・就職人気ランキング{c.rank}位</T>
          <T style={s.name}>{c.name}</T>
        </View>
      </View>
      <View style={{ flexDirection: 'row', gap: 10, flexWrap: 'wrap', marginTop: 16 }}>
        <FollowButton slug={c.slug} />
        <Pressable onPress={() => Linking.openURL(c.recruitUrl)} style={s.out} accessibilityRole="link">
          <Ionicons name="open-outline" size={15} color={C.ink} />
          <T style={s.outT}>{isPending(c) ? '公式サイト' : '公式採用ページ'}</T>
        </Pressable>
      </View>

      <Section title="締切・日程" count={evs.length} band="warm">
        {evs.length ? evs.map((e) => {
          const stt = statusOf(e);
          const d = dayDiff(e.deadline);
          return (
            <View key={e.title + e.deadline} style={[s.ev, stt === 'closed' && { opacity: 0.6 }]}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <T style={s.kind}>{e.kind}</T>
                <Badge status={stt} />
                {stt === 'open' ? <T style={[s.left, d <= 3 && { color: C.shu }]}>{d === 0 ? '今日まで' : `あと${d}日`}</T> : null}
              </View>
              <T style={s.evT}>{e.title}</T>
              <View style={s.times}>
                {e.opens ? <T style={s.time}>受付開始　{fmt(e.opens)}</T> : null}
                <T style={[s.time, { color: C.ink }]}>締切　{fmt(e.deadline)}</T>
              </View>
              <Pressable onPress={() => Linking.openURL(e.source)} accessibilityRole="link" style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 10 }}>
                <T style={s.src}>確認元のページを開く</T>
                <Ionicons name="arrow-forward" size={14} color={C.ai} />
              </Pressable>
            </View>
          );
        }) : <Empty icon="time-outline">{c.summary ?? '公式採用ページに28卒向けの日程はまだ出ていません。'}</Empty>}
      </Section>
      {evs.length && c.summary ? <T style={s.summary}>{c.summary}</T> : null}
    </Screen>
  );
}

const s = StyleSheet.create({
  hero: { flexDirection: 'row', alignItems: 'center', gap: 16, marginTop: 4 },
  rank: { width: 64, height: 64, borderRadius: 14, backgroundColor: C.shu, alignItems: 'center', justifyContent: 'center', flexDirection: 'row' },
  rankN: { color: '#fff', fontSize: 26, fontWeight: '700' },
  rankL: { color: '#fff', fontSize: 12, fontWeight: '600', marginTop: 8 },
  ind: { fontSize: 13, color: C.sub },
  name: { fontSize: 24, fontWeight: '700', lineHeight: 32 },
  out: { flexDirection: 'row', alignItems: 'center', gap: 6, borderWidth: 1, borderColor: C.line, backgroundColor: C.card, borderRadius: 999, paddingHorizontal: 16, minHeight: 40 },
  outT: { fontSize: 14, fontWeight: '600' },
  ev: { backgroundColor: C.card, borderRadius: 10, padding: 16, borderWidth: 1, borderColor: C.line },
  kind: { fontSize: 13, fontWeight: '600', color: C.ai },
  left: { marginLeft: 'auto', fontSize: 14, fontWeight: '700' },
  evT: { fontSize: 15.5, fontWeight: '600', marginTop: 8, lineHeight: 23 },
  times: { marginTop: 8, gap: 2 },
  time: { fontSize: 13.5, color: C.sub },
  src: { fontSize: 13.5, fontWeight: '600', color: C.ai },
  summary: { fontSize: 13.5, color: C.sub, lineHeight: 21, marginTop: 14 },
});
