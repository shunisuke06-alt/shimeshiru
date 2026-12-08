import { Ionicons } from '@expo/vector-icons';
import { Link } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { HeroArt } from '../../components/art';
import { BookingCard, Brand, Countdown, Empty, EventRow, FilterBar, H, RankingCard, Screen, Section, StarToggle, T, usePass } from '../../components/ui';
import { allEvents, companies, dayDiff, dayKey, fmt, grouped, jstToday, meta, todayLabel, WEEKDAY, type Ev } from '../../lib/data';
import { usePrefs } from '../../lib/prefs';
import { C, industryOf, useLayout } from '../../lib/theme';

// 今日から7日間、日ごとの締切件数を棒で見せる
function WeekStrip({ evs }: { evs: Ev[] }) {
  const base = Date.parse(jstToday() + 'T00:00:00Z');
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(base + i * 86400e3);
    const key = d.toISOString().slice(0, 10);
    return { key, d: d.getUTCDate(), wd: d.getUTCDay(), n: evs.filter((e) => dayKey(e.deadline) === key).length };
  });
  const max = Math.max(1, ...days.map((d) => d.n));
  return (
    <View style={s.week}>
      <View style={s.weekHead}>
        <H style={s.weekH}>この7日間の締切</H>
        <T style={s.weekSum}>合計 {days.reduce((a, d) => a + d.n, 0)}件</T>
      </View>
      <View style={s.bars}>
        {days.map((d, i) => (
          <View key={d.key} style={s.barCol}>
            <T style={[s.barN, d.n === 0 && { color: C.faint }]}>{d.n || '–'}</T>
            <View style={s.barTrack}>
              <View style={[s.bar, { height: `${Math.max(d.n ? 18 : 6, (d.n / max) * 100)}%`, backgroundColor: i === 0 ? C.shu : d.n ? '#ffb47a' : '#efe8e0' }]} />
            </View>
            <T style={[s.barD, i === 0 && { color: C.shuDeep, fontWeight: '700' }]}>{i === 0 ? '今日' : `${d.d}`}</T>
            <T style={[s.barW, d.wd === 0 && { color: C.shu }, d.wd === 6 && { color: C.green }]}>{WEEKDAY[d.wd]}</T>
          </View>
        ))}
      </View>
    </View>
  );
}

// 締切が迫っている企業を大きめのカードで横に並べる
function Featured({ list }: { list: Ev[] }) {
  if (!list.length) return null;
  return (
    <View style={{ marginTop: 26 }}>
      <View style={s.featHead}>
        <Ionicons name="sparkles" size={17} color={C.shu} />
        <H style={s.featH}>締切が迫る注目の選考</H>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 12, paddingRight: 12, paddingBottom: 4 }}>
        {list.map((e) => {
          const m = industryOf(e.company.industry);
          return (
            <View key={e.company.slug + e.deadline}>
            <Link href={{ pathname: '/company/[slug]', params: { slug: e.company.slug } }} asChild>
              <Pressable>
                <View style={s.feat}>
                  <View style={[s.featTop, { backgroundColor: m.color }]}>
                    <View style={s.featCirc1} />
                    <View style={s.featCirc2} />
                    <View style={s.featIcon}><Ionicons name={m.icon as any} size={20} color={m.color} /></View>
                    <T style={s.featInd}>{e.company.industry}</T>
                  </View>
                  <View style={s.featBody}>
                    <H style={s.featName} numberOfLines={1}>{e.company.name}</H>
                    <T style={s.featTitle} numberOfLines={2}>{e.title}</T>
                    <View style={s.featFoot}>
                      <T style={s.featDl}>{fmt(e.deadline)}</T>
                      <Countdown ev={e} />
                    </View>
                  </View>
                </View>
              </Pressable>
            </Link>
            <View style={s.featStar}><StarToggle slug={e.company.slug} name={e.company.name} size={18} /></View>
            </View>
          );
        })}
      </ScrollView>
    </View>
  );
}

export default function DeadlinesScreen() {
  const { p } = usePrefs();
  const pass = usePass();
  const L = useLayout();
  const active = allEvents().filter((e) => e.status !== 'closed');
  const evs = active.filter((e) => pass(e) && (p.kind === 'すべて' || e.kind === p.kind));
  const open = evs.filter((e) => e.status === 'open');
  const today = open.filter((e) => dayDiff(e.deadline) === 0);
  const week = open.filter((e) => { const d = dayDiff(e.deadline); return d >= 1 && d <= 7; });
  const later = open.filter((e) => dayDiff(e.deadline) > 7);
  const upcoming = evs.filter((e) => e.status === 'upcoming');
  const featured = grouped(active.filter((e) => e.status === 'open' && dayDiff(e.deadline) <= 14)).map((g) => g.ev).slice(0, 8);
  const rows = (list: Ev[]) => grouped(list).map(({ ev, more }) => <EventRow key={ev.company.slug + ev.deadline} ev={ev} more={more} />);

  return (
    <Screen aside={<><BookingCard /><RankingCard /></>}>
      {!L.side ? <View style={{ marginBottom: 12 }}><Brand compact /></View> : null}

      <View style={[s.hero, !L.side && { flexDirection: 'column', alignItems: 'stretch', padding: 20 }]}>
        <View style={{ flex: L.side ? 1 : undefined, minWidth: 0 }}>
          <T style={s.kicker}>{todayLabel()}更新｜{meta.gradYear % 100}卒向け</T>
          <H style={[s.title, !L.side && { fontSize: 24, lineHeight: 34 }]}>人気企業の締切を、{'\n'}もう見逃さない。</H>
          <T style={s.lead}>就職人気ランキング上位{companies.length}社の公式採用ページから、インターン・本選考・イベントの締切を集めています。</T>
        </View>
        <View style={[s.art, !L.side && { width: '100%', marginTop: 4 }]}><HeroArt width={L.side ? 260 : 190} /></View>
      </View>
      <View style={s.stats}>
        <View style={[s.stat, { borderColor: C.shuLine }]}><T style={s.statL}>今日まで</T><H style={[s.statN, { color: C.shu }]}>{today.length}<T style={s.statU}> 件</T></H></View>
        <View style={s.stat}><T style={s.statL}>7日以内</T><H style={s.statN}>{week.length}<T style={s.statU}> 件</T></H></View>
        <View style={[s.stat, { borderColor: C.aiLine }]}><T style={s.statL}>受付前</T><H style={[s.statN, { color: C.green }]}>{upcoming.length}<T style={s.statU}> 件</T></H></View>
      </View>

      <WeekStrip evs={active.filter((e) => e.status === 'open')} />
      <Featured list={featured} />

      <View style={{ marginTop: 30 }}>
        <View style={s.featHead}>
          <Ionicons name="list" size={17} color={C.shu} />
          <H style={s.featH}>締切が近い順</H>
        </View>
        <FilterBar />
      </View>

      {!open.length && !upcoming.length ? (
        <View style={{ marginTop: 20 }}><Empty>条件に合う締切はありません。{'\n'}絞り込みを減らすと表示されます。</Empty></View>
      ) : null}
      {today.length ? <Section title="今日まで" count={today.length} band="hot" note="今日中に応募が必要です">{rows(today)}</Section> : null}
      {week.length ? <Section title="7日以内" count={week.length} band="warm">{rows(week)}</Section> : null}
      {later.length ? <Section title="8日以降" count={later.length} band="plain">{rows(later)}</Section> : null}
      {upcoming.length ? <Section title="これから受付" count={upcoming.length} band="green" note="受付開始日を表示">{rows(upcoming)}</Section> : null}

      <T style={s.foot}>日程は各社の公式採用ページで確認したものです（確認日 {meta.checkedAt}）。応募前に必ず各社のページでご確認ください。</T>
    </Screen>
  );
}

const s = StyleSheet.create({
  hero: { flexDirection: 'row', alignItems: 'center', gap: 16, backgroundColor: C.shuSoft, borderRadius: 18, paddingVertical: 26, paddingHorizontal: 28, overflow: 'hidden' },
  kicker: { fontSize: 12.5, color: C.shuDeep, fontWeight: '600' },
  title: { fontSize: 30, lineHeight: 42, marginTop: 6 },
  lead: { fontSize: 13.5, lineHeight: 22, color: C.sub, marginTop: 10 },
  art: { width: 260, alignItems: 'center' },
  stats: { flexDirection: 'row', gap: 8, marginTop: 12 },
  stat: { flex: 1, backgroundColor: C.card, borderRadius: 12, paddingVertical: 10, paddingHorizontal: 14, borderWidth: 1, borderColor: C.line },
  statL: { fontSize: 12, color: C.sub },
  statN: { fontSize: 24, lineHeight: 30 },
  statU: { fontSize: 12, color: C.sub },

  week: { marginTop: 12, backgroundColor: C.card, borderRadius: 16, borderWidth: 1, borderColor: C.line, padding: 16 },
  weekHead: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 10 },
  weekH: { fontSize: 15 },
  weekSum: { fontSize: 12.5, color: C.sub },
  bars: { flexDirection: 'row', gap: 6 },
  barCol: { flex: 1, alignItems: 'center', gap: 4 },
  barN: { fontSize: 12.5, fontWeight: '700', color: C.ink },
  barTrack: { width: '100%', maxWidth: 46, height: 70, justifyContent: 'flex-end' },
  bar: { width: '100%', borderRadius: 8 },
  barD: { fontSize: 12.5, color: C.ink },
  barW: { fontSize: 11, color: C.faint, marginTop: -3 },

  featStar: { position: 'absolute', top: 12, right: 12 },
  featHead: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 12 },
  featH: { fontSize: 17 },
  feat: { width: 236, height: 196, backgroundColor: C.card, borderRadius: 16, borderWidth: 1, borderColor: C.line, overflow: 'hidden' },
  featTop: { height: 62, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 14, overflow: 'hidden' },
  featIcon: { width: 36, height: 36, borderRadius: 18, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  featInd: { color: '#fff', fontSize: 13, fontWeight: '700' },
  featCirc1: { position: 'absolute', right: -18, top: -22, width: 80, height: 80, borderRadius: 40, backgroundColor: 'rgba(255,255,255,.16)' },
  featCirc2: { position: 'absolute', right: 46, bottom: -30, width: 50, height: 50, borderRadius: 25, backgroundColor: 'rgba(255,255,255,.12)' },
  featBody: { padding: 14, gap: 4, flex: 1 },
  featName: { fontSize: 15.5 },
  featTitle: { fontSize: 13, lineHeight: 19, color: C.sub },
  featFoot: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 'auto' },
  featDl: { fontSize: 12.5, color: C.ink },
  foot: { fontSize: 12, color: C.faint, marginTop: 28, lineHeight: 19 },
});
