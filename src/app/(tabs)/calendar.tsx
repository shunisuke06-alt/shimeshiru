import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Empty, EventRow, FilterBar, H1, H2, Screen, usePass } from '../../components/ui';
import { allEvents, dayKey, fmt, jstToday, type Ev } from '../../lib/data';
import { usePrefs } from '../../lib/prefs';
import { C } from '../../lib/theme';

const WD = ['日', '月', '火', '水', '木', '金', '土'];

export default function CalendarScreen() {
  const pass = usePass();
  const { isFollowed } = usePrefs();
  const today = jstToday();
  const [ty, tm] = today.split('-').map(Number);
  const [ym, setYm] = useState({ y: ty, m: tm });
  const [sel, setSel] = useState<string>(today);

  const evs = allEvents().filter(pass);
  const byDay = new Map<string, Ev[]>();
  for (const e of evs) {
    const k = dayKey(e.deadline);
    byDay.set(k, [...(byDay.get(k) ?? []), e]);
  }

  const first = new Date(Date.UTC(ym.y, ym.m - 1, 1)).getUTCDay();
  const days = new Date(Date.UTC(ym.y, ym.m, 0)).getUTCDate();
  const cells: (number | null)[] = [...Array(first).fill(null), ...Array.from({ length: days }, (_, i) => i + 1)];
  while (cells.length % 7) cells.push(null);
  const key = (d: number) => `${ym.y}-${String(ym.m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
  const move = (n: number) => {
    const d = new Date(Date.UTC(ym.y, ym.m - 1 + n, 1));
    setYm({ y: d.getUTCFullYear(), m: d.getUTCMonth() + 1 });
  };
  const selEvs = byDay.get(sel) ?? [];
  const monthCount = [...byDay.keys()].filter((k) => k.startsWith(`${ym.y}-${String(ym.m).padStart(2, '0')}`)).reduce((a, k) => a + byDay.get(k)!.length, 0);

  return (
    <Screen>
      <H1 sub="日付を押すと、その日が締切の選考を表示します">締切カレンダー</H1>
      <FilterBar />
      <View style={c.box}>
        <View style={c.head}>
          <Pressable onPress={() => move(-1)} style={c.nav} accessibilityLabel="前の月"><Text style={c.navT}>‹</Text></Pressable>
          <Text style={c.month}>{ym.y}年{ym.m}月<Text style={c.count}>　締切{monthCount}件</Text></Text>
          <Pressable onPress={() => move(1)} style={c.nav} accessibilityLabel="次の月"><Text style={c.navT}>›</Text></Pressable>
        </View>
        <View style={c.grid}>
          {WD.map((w, i) => (
            <Text key={w} style={[c.wd, i === 0 && { color: C.shu }, i === 6 && { color: C.ai }]}>{w}</Text>
          ))}
          {cells.map((d, i) => {
            if (!d) return <View key={`e${i}`} style={c.cell} />;
            const k = key(d);
            const list = byDay.get(k) ?? [];
            const fol = list.some((e) => isFollowed(e.company.slug));
            const on = k === sel;
            return (
              <Pressable key={k} onPress={() => setSel(k)} style={[c.cell, on && c.cellOn]} accessibilityLabel={`${ym.m}月${d}日 締切${list.length}件`}>
                <Text style={[c.d, k === today && c.today, on && { color: '#fff' }]}>{d}</Text>
                {list.length ? (
                  <Text style={[c.n, on && { color: '#fff' }]}>{fol ? '★' : '●'}{list.length}</Text>
                ) : null}
              </Pressable>
            );
          })}
        </View>
      </View>
      <H2>{selEvs.length ? `${fmt(selEvs[0].deadline, false)}が締切` : '選んだ日の締切'}</H2>
      {selEvs.length ? selEvs.map((e) => <EventRow key={e.company.slug + e.title} ev={e} />) : <Empty>この日が締切の選考はありません。{'\n'}●のある日を押してください。</Empty>}
    </Screen>
  );
}

const c = StyleSheet.create({
  box: { backgroundColor: C.card, borderWidth: 1, borderColor: C.line, borderRadius: 12, padding: 10 },
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 },
  nav: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  navT: { fontSize: 26, color: C.ink, fontWeight: '700' },
  month: { fontSize: 17, fontWeight: '800', color: C.ink },
  count: { fontSize: 13, fontWeight: '600', color: C.sub },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  wd: { width: '14.2857%', textAlign: 'center', fontSize: 12, color: C.sub, fontWeight: '700', paddingVertical: 4 },
  cell: { width: '14.2857%', height: 52, alignItems: 'center', justifyContent: 'center', borderRadius: 10 },
  cellOn: { backgroundColor: C.ink },
  d: { fontSize: 15, color: C.ink, fontWeight: '600' },
  today: { color: C.shu, fontWeight: '900', textDecorationLine: 'underline' },
  n: { fontSize: 11, color: C.shu, fontWeight: '800', marginTop: 2 },
});
