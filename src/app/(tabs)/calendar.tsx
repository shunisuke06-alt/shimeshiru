import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Empty, EventRow, FilterBar, PageHead, Screen, Section, T, usePass } from '../../components/ui';
import { allEvents, dayKey, jstToday, WEEKDAY, type Ev } from '../../lib/data';
import { usePrefs } from '../../lib/prefs';
import { C, useLayout } from '../../lib/theme';

export default function CalendarScreen() {
  const pass = usePass();
  const L = useLayout();
  const { isFollowed } = usePrefs();
  const today = jstToday();
  const [ty, tm] = today.split('-').map(Number);
  const [ym, setYm] = useState({ y: ty, m: tm });
  const [sel, setSel] = useState<string>(today);

  const byDay = new Map<string, Ev[]>();
  for (const e of allEvents().filter(pass)) {
    const k = dayKey(e.deadline);
    byDay.set(k, [...(byDay.get(k) ?? []), e]);
  }
  const pre = `${ym.y}-${String(ym.m).padStart(2, '0')}`;
  const first = new Date(Date.UTC(ym.y, ym.m - 1, 1)).getUTCDay();
  const days = new Date(Date.UTC(ym.y, ym.m, 0)).getUTCDate();
  const cells: (number | null)[] = [...Array(first).fill(null), ...Array.from({ length: days }, (_, i) => i + 1)];
  while (cells.length % 7) cells.push(null);
  const move = (n: number) => {
    const d = new Date(Date.UTC(ym.y, ym.m - 1 + n, 1));
    setYm({ y: d.getUTCFullYear(), m: d.getUTCMonth() + 1 });
  };
  const monthCount = [...byDay.entries()].filter(([k]) => k.startsWith(pre)).reduce((a, [, v]) => a + v.length, 0);
  const selEvs = byDay.get(sel) ?? [];
  const [, sm, sd] = sel.split('-').map(Number);
  const cellH = L.side ? 84 : 58;

  const list = (
    <Section title={`${sm}月${sd}日（${WEEKDAY[new Date(Date.UTC(ty, sm - 1, sd)).getUTCDay()]}）が締切`} count={selEvs.length}>
      {selEvs.length ? selEvs.map((e) => <EventRow key={e.company.slug + e.title} ev={e} />) : <Empty icon="calendar-clear-outline">この日が締切の選考はありません。{'\n'}印のある日を押してください。</Empty>}
    </Section>
  );

  return (
    <Screen aside={L.aside ? <View style={{ marginTop: -26 }}>{list}</View> : undefined}>
      <PageHead title="締切カレンダー" sub="日付を押すと、その日が締切の選考を表示します" />
      <FilterBar showKinds={false} />
      <View style={s.box}>
        <View style={s.head}>
          <T style={s.month}>{ym.y}年 {ym.m}月</T>
          <T style={s.count}>締切 {monthCount}件</T>
          <View style={{ flexDirection: 'row', gap: 6, marginLeft: 'auto' }}>
            <Pressable onPress={() => { setYm({ y: ty, m: tm }); setSel(today); }} style={s.todayBtn}><T style={s.todayT}>今日</T></Pressable>
            <Pressable onPress={() => move(-1)} style={s.nav} accessibilityLabel="前の月"><Ionicons name="chevron-back" size={18} color={C.ink} /></Pressable>
            <Pressable onPress={() => move(1)} style={s.nav} accessibilityLabel="次の月"><Ionicons name="chevron-forward" size={18} color={C.ink} /></Pressable>
          </View>
        </View>
        <View style={s.grid}>
          {WEEKDAY.map((w, i) => (
            <T key={w} style={[s.wd, i === 0 && { color: C.shu }, i === 6 && { color: C.ai }]}>{w}</T>
          ))}
          {cells.map((d, i) => {
            if (!d) return <View key={`e${i}`} style={[s.cell, { height: cellH }]} />;
            const k = `${pre}-${String(d).padStart(2, '0')}`;
            const evs = byDay.get(k) ?? [];
            const on = k === sel;
            const isToday = k === today;
            const past = k < today;
            return (
              <Pressable key={k} onPress={() => setSel(k)} style={({ hovered }: any) => [s.cell, { height: cellH }, hovered && !on && { backgroundColor: C.wash }, on && s.cellOn]} accessibilityLabel={`${ym.m}月${d}日 締切${evs.length}件`}>
                <View style={[s.num, isToday && { backgroundColor: on ? '#fff' : C.shu }]}>
                  <T style={[s.d, past && { color: C.faint }, on && { color: '#fff' }, isToday && { color: on ? C.shu : '#fff' }]}>{d}</T>
                </View>
                {evs.length ? (
                  L.side ? (
                    <T style={[s.cname, on && { color: '#fff', backgroundColor: 'rgba(255,255,255,.18)' }, past && { opacity: 0.5 }]} numberOfLines={1}>
                      {evs.some((e) => isFollowed(e.company.slug)) ? '★' : ''}{evs[0].company.name}{evs.length > 1 ? ` 他${evs.length - 1}` : ''}
                    </T>
                  ) : (
                    <View style={s.dots}>
                      {evs.slice(0, 3).map((e, j) => <View key={j} style={[s.dotS, { backgroundColor: on ? '#fff' : isFollowed(e.company.slug) ? C.shu : e.status === 'closed' ? C.faint : C.ink }]} />)}
                    </View>
                  )
                ) : null}
              </Pressable>
            );
          })}
        </View>
      </View>
      {!L.aside ? list : null}
    </Screen>
  );
}

const s = StyleSheet.create({
  box: { backgroundColor: C.card, borderWidth: 1, borderColor: C.line, borderRadius: 18, padding: 12, marginTop: 14 },
  head: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 4, paddingBottom: 10 },
  month: { fontSize: 20, fontWeight: '900' },
  count: { fontSize: 13, fontWeight: '700', color: C.sub },
  todayBtn: { height: 34, paddingHorizontal: 12, borderRadius: 10, borderWidth: 1, borderColor: C.line, justifyContent: 'center' },
  todayT: { fontSize: 13, fontWeight: '800' },
  nav: { width: 34, height: 34, borderRadius: 10, borderWidth: 1, borderColor: C.line, alignItems: 'center', justifyContent: 'center' },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  wd: { width: '14.2857%', textAlign: 'center', fontSize: 12, color: C.sub, fontWeight: '800', paddingVertical: 6 },
  cell: { width: '14.2857%', alignItems: 'center', paddingTop: 6, borderRadius: 12, gap: 4 },
  cellOn: { backgroundColor: C.ink },
  num: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  d: { fontSize: 14.5, fontWeight: '800' },
  dots: { flexDirection: 'row', gap: 3 },
  dotS: { width: 6, height: 6, borderRadius: 3 },
  cname: { fontSize: 11, fontWeight: '800', color: C.ai, backgroundColor: C.aiSoft, borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2, maxWidth: '94%', overflow: 'hidden' },
});
