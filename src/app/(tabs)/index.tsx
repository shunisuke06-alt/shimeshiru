import { Text, View } from 'react-native';
import { BookingCard, Chip, Empty, EventRow, FilterBar, H1, H2, Screen, s, usePass } from '../../components/ui';
import { allEvents, grouped, kinds, meta } from '../../lib/data';
import { usePrefs } from '../../lib/prefs';

export default function DeadlinesScreen() {
  const { p, set } = usePrefs();
  const pass = usePass();
  const evs = allEvents().filter((e) => e.status !== 'closed' && pass(e) && (p.kind === 'すべて' || e.kind === p.kind));
  const open = grouped(evs.filter((e) => e.status === 'open'));
  const upcoming = grouped(evs.filter((e) => e.status === 'upcoming'));

  return (
    <Screen>
      <H1 sub={`${meta.gradYear % 100}卒向け｜人気企業の公式採用ページだけを確認（${meta.checkedAt}時点）`}>締切が近い順</H1>
      <FilterBar />
      <View style={[s.chips, { marginBottom: 6 }]}>
        {['すべて', ...kinds].map((k) => (
          <Chip key={k} label={k} on={p.kind === k} onPress={() => set({ kind: k })} />
        ))}
      </View>

      <H2>受付中（{open.length}社）</H2>
      {open.length ? open.map(({ ev, more }) => <EventRow key={ev.company.slug + ev.deadline} ev={ev} more={more} />) : <Empty>条件に合う受付中の締切はありません。{'\n'}業界の絞り込みを外すと表示されます。</Empty>}

      <H2>これから受付（{upcoming.length}社）</H2>
      {upcoming.length ? upcoming.map(({ ev, more }) => <EventRow key={ev.company.slug + ev.deadline} ev={ev} more={more} />) : <Empty>条件に合う受付前の締切はありません。</Empty>}

      <BookingCard />
      <Text style={[s.sub, { marginTop: 16, fontSize: 12 }]}>日程は各社の公式採用ページで確認したものです。最新の情報は必ず各社のページでご確認ください。</Text>
    </Screen>
  );
}
