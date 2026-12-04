import { Link } from 'expo-router';
import { Linking, Pressable, ScrollView, StyleSheet, Text, View, type ViewStyle } from 'react-native';
import { daysLabel, fmt, industries, STATUS_LABEL, type Ev, type Status } from '../lib/data';
import { usePrefs } from '../lib/prefs';
import { BOOKING_URL, C } from '../lib/theme';

export function Screen({ children }: { children: React.ReactNode }) {
  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.paper }} contentContainerStyle={s.screen}>
      <View style={s.inner}>{children}</View>
    </ScrollView>
  );
}

export function H1({ children, sub }: { children: React.ReactNode; sub?: string }) {
  return (
    <View style={{ marginBottom: 14 }}>
      <Text style={s.h1}>{children}</Text>
      {sub ? <Text style={s.sub}>{sub}</Text> : null}
    </View>
  );
}

export function H2({ children }: { children: React.ReactNode }) {
  return <Text style={s.h2}>{children}</Text>;
}

export function Chip({ label, on, onPress, tone = 'ai' }: { label: string; on: boolean; onPress: () => void; tone?: 'ai' | 'shu' }) {
  const bg = on ? (tone === 'shu' ? C.shu : C.ai) : C.card;
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityState={{ selected: on }} style={[s.chip, { backgroundColor: bg, borderColor: on ? bg : C.line }]}>
      <Text style={[s.chipT, { color: on ? '#fff' : C.ink }]}>{label}</Text>
    </Pressable>
  );
}

// 業界とフォロー中で絞り込むバー。締切一覧とカレンダーで共通
export function FilterBar() {
  const { p, toggleInd, set, clearFilters } = usePrefs();
  const active = p.inds.length > 0 || p.onlyFollow;
  return (
    <View style={s.fbar}>
      <View style={s.row}>
        <Text style={s.label}>業界で絞り込み</Text>
        {active ? (
          <Pressable onPress={clearFilters} accessibilityRole="button">
            <Text style={s.link}>条件をクリア</Text>
          </Pressable>
        ) : null}
      </View>
      <View style={s.chips}>
        {industries.map((i) => (
          <Chip key={i} label={i} on={p.inds.includes(i)} onPress={() => toggleInd(i)} />
        ))}
      </View>
      <View style={[s.chips, { marginTop: 8 }]}>
        <Chip label="★ フォロー中の企業だけ" tone="shu" on={p.onlyFollow} onPress={() => set({ onlyFollow: !p.onlyFollow })} />
      </View>
    </View>
  );
}

export function usePass() {
  const { p, isFollowed } = usePrefs();
  return (e: Ev) => (!p.inds.length || p.inds.includes(e.company.industry)) && (!p.onlyFollow || isFollowed(e.company.slug));
}

const TONE: Record<Status, { bg: string; fg: string }> = {
  open: { bg: C.shuSoft, fg: C.shu },
  upcoming: { bg: C.aiSoft, fg: C.ai },
  closed: { bg: '#eeeeee', fg: C.sub },
};
export function Badge({ status }: { status: Status }) {
  return (
    <View style={[s.badge, { backgroundColor: TONE[status].bg }]}>
      <Text style={[s.badgeT, { color: TONE[status].fg }]}>{STATUS_LABEL[status]}</Text>
    </View>
  );
}

export function EventRow({ ev, more = 0 }: { ev: Ev; more?: number }) {
  const { isFollowed } = usePrefs();
  const urgent = ev.status === 'open' && /今日|あと[1-3]日$/.test(daysLabel(ev.deadline));
  return (
    <Link href={{ pathname: '/company/[slug]', params: { slug: ev.company.slug } }} asChild>
      <Pressable style={s.card}>
        <View style={s.rowTop}>
          <Text style={s.company} numberOfLines={1}>
            {isFollowed(ev.company.slug) ? <Text style={{ color: C.shu }}>★ </Text> : null}
            {ev.company.name}
          </Text>
          <Text style={[s.days, urgent && { color: C.shu }]}>{ev.status === 'upcoming' ? `${fmt(ev.opens!, false)}から` : daysLabel(ev.deadline)}</Text>
        </View>
        <Text style={s.title} numberOfLines={2}>
          {ev.kind}｜{ev.title}
        </Text>
        <View style={s.rowBottom}>
          <Badge status={ev.status} />
          <Text style={s.dl}>締切 {fmt(ev.deadline)}</Text>
          <Text style={s.ind}>{ev.company.industry}</Text>
        </View>
        {more > 0 ? <Text style={s.more}>ほか{more}件の締切</Text> : null}
      </Pressable>
    </Link>
  );
}

export function FollowButton({ slug, style }: { slug: string; style?: ViewStyle }) {
  const { isFollowed, toggleFollow } = usePrefs();
  const on = isFollowed(slug);
  return (
    <Pressable onPress={() => toggleFollow(slug)} accessibilityRole="button" style={[s.fav, on && { backgroundColor: C.shu, borderColor: C.shu }, style]}>
      <Text style={[s.favT, on && { color: '#fff' }]}>{on ? '★ フォロー中' : '☆ フォロー'}</Text>
    </Pressable>
  );
}

// 最終的な個別面談の予約導線
export function BookingCard() {
  return (
    <View style={s.book}>
      <Text style={s.bookH}>締切に間に合うか不安なら、個別面談へ</Text>
      <Text style={s.bookB}>志望企業の選考スケジュールに合わせて、ES・面接の対策を一緒に組み立てます。</Text>
      <Pressable onPress={() => Linking.openURL(BOOKING_URL)} accessibilityRole="link" style={({ pressed }) => [s.bookBtn, pressed && { opacity: 0.8 }]}>
        <Text style={s.bookBtnT}>個別面談の日程を選ぶ</Text>
      </Pressable>
    </View>
  );
}

export function Empty({ children }: { children: React.ReactNode }) {
  return (
    <View style={s.empty}>
      <Text style={s.emptyT}>{children}</Text>
    </View>
  );
}

export const s = StyleSheet.create({
  screen: { paddingHorizontal: 16, paddingTop: 16, paddingBottom: 48 },
  inner: { width: '100%', maxWidth: 760, alignSelf: 'center' },
  h1: { fontSize: 26, fontWeight: '800', color: C.ink, letterSpacing: 0.5 },
  h2: { fontSize: 18, fontWeight: '800', color: C.ink, marginTop: 22, marginBottom: 10 },
  sub: { fontSize: 14, color: C.sub, marginTop: 4, lineHeight: 21 },
  fbar: { backgroundColor: C.card, borderWidth: 1, borderColor: C.line, borderRadius: 12, padding: 12, marginBottom: 12 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  label: { fontSize: 13, fontWeight: '700', color: C.sub },
  link: { fontSize: 13, color: C.ai, fontWeight: '700', textDecorationLine: 'underline' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { borderWidth: 1, borderRadius: 999, paddingHorizontal: 14, minHeight: 36, justifyContent: 'center' },
  chipT: { fontSize: 14, fontWeight: '600' },
  card: { backgroundColor: C.card, borderWidth: 1, borderColor: C.line, borderRadius: 12, padding: 14, marginBottom: 10 },
  rowTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', gap: 8 },
  company: { flex: 1, fontSize: 16, fontWeight: '800', color: C.ink },
  days: { fontSize: 14, fontWeight: '800', color: C.ink },
  title: { fontSize: 14, color: C.ink, marginTop: 4, lineHeight: 20 },
  rowBottom: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 8, flexWrap: 'wrap' },
  badge: { borderRadius: 6, paddingHorizontal: 8, paddingVertical: 2 },
  badgeT: { fontSize: 12, fontWeight: '800' },
  dl: { fontSize: 13, color: C.sub },
  ind: { fontSize: 12, color: C.sub, marginLeft: 'auto' },
  more: { fontSize: 12, color: C.ai, marginTop: 6, fontWeight: '700' },
  fav: { borderWidth: 1, borderColor: C.shu, borderRadius: 999, paddingHorizontal: 14, minHeight: 36, justifyContent: 'center', alignSelf: 'flex-start' },
  favT: { color: C.shu, fontWeight: '800', fontSize: 14 },
  book: { backgroundColor: C.ai, borderRadius: 14, padding: 18, marginTop: 24 },
  bookH: { color: '#fff', fontSize: 17, fontWeight: '800' },
  bookB: { color: '#dfe6f3', fontSize: 14, lineHeight: 21, marginTop: 6 },
  bookBtn: { backgroundColor: '#fff', borderRadius: 10, minHeight: 46, justifyContent: 'center', alignItems: 'center', marginTop: 14 },
  bookBtnT: { color: C.ai, fontSize: 16, fontWeight: '800' },
  empty: { borderWidth: 1, borderStyle: 'dashed', borderColor: C.line, borderRadius: 12, padding: 18, alignItems: 'center' },
  emptyT: { color: C.sub, fontSize: 14, textAlign: 'center', lineHeight: 21 },
});
