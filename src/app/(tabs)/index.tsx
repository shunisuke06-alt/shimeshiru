import { StyleSheet, View } from 'react-native';
import { BookingCard, Empty, EventRow, FilterBar, PageHead, Screen, Section, T, usePass } from '../../components/ui';
import { allEvents, dayDiff, grouped, meta, todayLabel, type Ev } from '../../lib/data';
import { usePrefs } from '../../lib/prefs';
import { C, shadow, useLayout } from '../../lib/theme';

function Stat({ n, label, tone }: { n: number; label: string; tone: 'shu' | 'ink' | 'ai' }) {
  const color = tone === 'shu' ? C.shu : tone === 'ai' ? C.ai : C.ink;
  return (
    <View style={[s.stat, tone === 'shu' && { backgroundColor: C.shu, borderColor: C.shu }]}>
      <T style={[s.statN, { color: tone === 'shu' ? '#fff' : color }]}>{n}<T style={[s.statU, tone === 'shu' && { color: '#fff' }]}>件</T></T>
      <T style={[s.statL, tone === 'shu' && { color: 'rgba(255,255,255,.9)' }]}>{label}</T>
    </View>
  );
}

export default function DeadlinesScreen() {
  const { p } = usePrefs();
  const pass = usePass();
  const L = useLayout();
  const all = allEvents().filter((e) => e.status !== 'closed');
  const evs = all.filter((e) => pass(e) && (p.kind === 'すべて' || e.kind === p.kind));
  const open = evs.filter((e) => e.status === 'open');
  const today = open.filter((e) => dayDiff(e.deadline) === 0);
  const week = open.filter((e) => { const d = dayDiff(e.deadline); return d >= 1 && d <= 7; });
  const later = open.filter((e) => dayDiff(e.deadline) > 7);
  const upcoming = evs.filter((e) => e.status === 'upcoming');
  const rows = (list: Ev[]) => grouped(list).map(({ ev, more }) => <EventRow key={ev.company.slug + ev.deadline} ev={ev} more={more} />);

  return (
    <Screen aside={<BookingCard />}>
      <PageHead title="締切が近い順" sub={`${todayLabel()}時点｜${meta.gradYear % 100}卒向け・人気企業${30}社の公式採用ページから`} />

      <View style={[s.stats, !L.side && { gap: 8 }]}>
        <Stat n={today.length} label="今日まで" tone="shu" />
        <Stat n={week.length} label="7日以内" tone="ink" />
        <Stat n={upcoming.length} label="これから受付" tone="ai" />
      </View>

      <FilterBar />

      {!open.length && !upcoming.length ? (
        <View style={{ marginTop: 24 }}><Empty>条件に合う締切はありません。{'\n'}絞り込みを減らすと表示されます。</Empty></View>
      ) : null}
      {today.length ? <Section title="今日まで" count={today.length} tone="shu">{rows(today)}</Section> : null}
      {week.length ? <Section title="7日以内" count={week.length}>{rows(week)}</Section> : null}
      {later.length ? <Section title="8日以降" count={later.length}>{rows(later)}</Section> : null}
      {upcoming.length ? <Section title="これから受付" count={upcoming.length} tone="ai">{rows(upcoming)}</Section> : null}

      <T style={s.foot}>日程は各社の公式採用ページで確認したものです（確認日 {meta.checkedAt}）。応募前に必ず各社のページでご確認ください。</T>
    </Screen>
  );
}

const s = StyleSheet.create({
  stats: { flexDirection: 'row', gap: 12, marginBottom: 14 },
  stat: { flex: 1, backgroundColor: C.card, borderRadius: 16, paddingVertical: 14, paddingHorizontal: 16, borderWidth: 1, borderColor: C.line, ...(shadow as object) },
  statN: { fontSize: 30, fontWeight: '900', lineHeight: 34 },
  statU: { fontSize: 13, fontWeight: '800', color: C.sub },
  statL: { fontSize: 12.5, fontWeight: '800', color: C.sub, marginTop: 2 },
  foot: { fontSize: 12, color: C.faint, marginTop: 28, lineHeight: 19 },
});
