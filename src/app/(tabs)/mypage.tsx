import { Ionicons } from '@expo/vector-icons';
import { Link } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { BookingCard, Empty, EventRow, FollowButton, H, IndustryIcon, PageHead, RankingCard, Screen, Section, T } from '../../components/ui';
import { allEvents, bySlug, companies } from '../../lib/data';
import { usePrefs } from '../../lib/prefs';
import { C } from '../../lib/theme';

export default function MyPage() {
  const { p } = usePrefs();
  const fol = p.follow.map((slug) => bySlug[slug]).filter(Boolean);
  const evs = allEvents().filter((e) => e.status !== 'closed' && p.follow.includes(e.company.slug));
  const noDates = fol.filter((c) => !c.events.length);

  return (
    <Screen aside={<><BookingCard /><RankingCard /></>}>
      <PageHead title="フォロー中" sub={`${fol.length}社をフォローしています`} />
      <View style={s.notice}>
        <Ionicons name="notifications" size={20} color={C.ai} />
        <View style={{ flex: 1 }}>
          <T style={s.nh}>更新のお知らせ（アプリ版で提供予定）</T>
          <T style={s.nb}>フォロー中の企業の締切や日程が更新されたら、プッシュ通知でお知らせします。同じ日の更新は1通にまとめます。</T>
        </View>
      </View>

      {!fol.length ? (
        <View style={{ marginTop: 20 }}>
          <Empty icon="star-outline">
            まだフォローしていません。{'\n'}
            <Link href="/companies" style={{ color: C.ai, fontWeight: '600' }}>企業一覧</Link>で「フォロー」を押すと、ここにまとまります。
          </Empty>
          <H style={{ fontSize: 16, marginTop: 24, marginBottom: 12 }}>人気企業からフォローを始める</H>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
            {companies.slice(0, 6).map((c) => (
              <View key={c.slug} style={s.pick}>
                <IndustryIcon name={c.industry} size={28} />
                <View style={{ flex: 1, minWidth: 0 }}>
                  <T style={{ fontSize: 14, fontWeight: '600' }} numberOfLines={1}>{c.name}</T>
                  <T style={{ fontSize: 12, color: C.faint }}>{c.industry}・{c.rank}位</T>
                </View>
                <FollowButton slug={c.slug} small />
              </View>
            ))}
          </View>
        </View>
      ) : (
        <>
          <Section title="受付中・これから受付" count={evs.length} band="warm">
            {evs.length ? evs.map((e) => <EventRow key={e.company.slug + e.title} ev={e} />) : <Empty>フォロー中の企業に、受付中・受付前の締切はありません。</Empty>}
          </Section>
          {noDates.length ? (
            <Section title="日程が未公開" count={noDates.length} band="plain">
              <View style={s.pills}>
                {noDates.map((c) => (
                  <Link key={c.slug} href={{ pathname: '/company/[slug]', params: { slug: c.slug } }} style={s.pill}>{c.name}</Link>
                ))}
              </View>
              <T style={s.nb}>日程が公開されたらお知らせします。</T>
            </Section>
          ) : null}
        </>
      )}
    </Screen>
  );
}

const s = StyleSheet.create({
  pick: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: C.card, borderWidth: 1, borderColor: C.line, borderRadius: 12, padding: 12, flexGrow: 1, flexBasis: 300 },
  notice: { flexDirection: 'row', gap: 12, backgroundColor: C.aiSoft, borderRadius: 10, padding: 16 },
  nh: { fontSize: 14.5, fontWeight: '600', color: C.ai },
  nb: { fontSize: 13.5, lineHeight: 20, color: C.sub, marginTop: 4 },
  pills: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  pill: { backgroundColor: C.card, borderWidth: 1, borderColor: C.line, borderRadius: 999, paddingHorizontal: 14, paddingVertical: 8, fontSize: 14, color: C.ink },
});
