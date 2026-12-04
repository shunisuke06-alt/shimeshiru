import { Stack, useLocalSearchParams } from 'expo-router';
import { Linking, Pressable, Text, View } from 'react-native';
import { Badge, BookingCard, Empty, FollowButton, H1, H2, Screen, s } from '../../components/ui';
import { bySlug, daysLabel, fmt, statusOf } from '../../lib/data';
import { C } from '../../lib/theme';

export default function CompanyScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const c = bySlug[slug ?? ''];
  if (!c) {
    return (
      <Screen>
        <Empty>企業が見つかりませんでした。</Empty>
      </Screen>
    );
  }
  return (
    <Screen>
      <Stack.Screen options={{ title: c.name }} />
      <H1 sub={`${c.industry}｜人気ランキング${c.rank}位`}>{c.name}</H1>
      <FollowButton slug={c.slug} />

      <H2>締切・日程</H2>
      {c.events.length ? (
        [...c.events].sort((a, b) => Number(statusOf(a) === 'closed') - Number(statusOf(b) === 'closed')).map((e) => {
          const st = statusOf(e);
          return (
            <View key={e.title + e.deadline} style={s.card}>
              <View style={s.rowTop}>
                <Text style={s.company}>{e.kind}</Text>
                <Badge status={st} />
              </View>
              <Text style={s.title}>{e.title}</Text>
              {e.opens ? <Text style={s.dl}>受付開始 {fmt(e.opens)}</Text> : null}
              <Text style={[s.dl, { color: C.ink, fontWeight: '700', marginTop: 2 }]}>
                締切 {fmt(e.deadline)}　<Text style={{ color: C.shu }}>{st === 'closed' ? '' : daysLabel(e.deadline)}</Text>
              </Text>
              <Pressable onPress={() => Linking.openURL(e.source)} accessibilityRole="link">
                <Text style={[s.link, { marginTop: 8 }]}>公式ページで確認する</Text>
              </Pressable>
            </View>
          );
        })
      ) : (
        <Empty>{c.summary ?? '公式採用ページに28卒向けの日程はまだ出ていません。'}</Empty>
      )}
      {c.events.length && c.summary ? <Text style={[s.sub, { marginTop: 4 }]}>{c.summary}</Text> : null}

      <Pressable onPress={() => Linking.openURL(c.recruitUrl)} accessibilityRole="link">
        <Text style={[s.link, { marginTop: 16 }]}>{c.name}の公式採用ページ</Text>
      </Pressable>
      <BookingCard />
    </Screen>
  );
}
