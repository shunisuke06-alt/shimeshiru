import { Link } from 'expo-router';
import { Text, View } from 'react-native';
import { BookingCard, Empty, EventRow, H1, H2, Screen, s } from '../../components/ui';
import { allEvents, bySlug } from '../../lib/data';
import { usePrefs } from '../../lib/prefs';
import { C } from '../../lib/theme';

export default function MyPage() {
  const { p } = usePrefs();
  const fol = p.follow.map((slug) => bySlug[slug]).filter(Boolean);
  const evs = allEvents().filter((e) => e.status !== 'closed' && p.follow.includes(e.company.slug));
  const noDates = fol.filter((c) => !c.events.length);

  return (
    <Screen>
      <H1 sub="フォロー中の企業の締切をまとめて確認できます">フォロー中（{fol.length}社）</H1>

      <View style={[s.card, { backgroundColor: C.aiSoft, borderColor: C.aiSoft }]}>
        <Text style={{ fontWeight: '800', color: C.ai, fontSize: 15 }}>更新のお知らせ（準備中）</Text>
        <Text style={[s.sub, { color: C.ink }]}>アプリ版では、フォロー中の企業の締切や日程が更新されたときに、プッシュ通知でお知らせします。同じ日の更新は1通にまとめます。</Text>
      </View>

      {!fol.length ? (
        <Empty>
          まだフォローしていません。{'\n'}
          <Link href="/companies" style={{ color: C.ai, fontWeight: '800', textDecorationLine: 'underline' }}>企業一覧</Link>
          から「☆ フォロー」を押してください。
        </Empty>
      ) : (
        <>
          <H2>受付中・これから受付</H2>
          {evs.length ? evs.map((e) => <EventRow key={e.company.slug + e.title} ev={e} />) : <Empty>フォロー中の企業に、受付中・受付前の締切はありません。</Empty>}
          {noDates.length ? (
            <>
              <H2>日程が未公開の企業</H2>
              <Text style={s.sub}>{noDates.map((c) => c.name).join('、')}{'\n'}公開されたらお知らせします。</Text>
            </>
          ) : null}
        </>
      )}
      <BookingCard />
    </Screen>
  );
}
