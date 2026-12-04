import { Ionicons } from '@expo/vector-icons';
import { Link } from 'expo-router';
import type { ReactNode } from 'react';
import { useState } from 'react';
import { Image, Linking, Pressable, ScrollView, StyleSheet, Text, View, type ViewStyle } from 'react-native';
import { dayDiff, fmt, industries, jst, kinds, STATUS_LABEL, timeOf, type Company, type Ev, type Status } from '../lib/data';
import { usePrefs } from '../lib/prefs';
import { BOOKING_URL, C, FONT, shadow, useLayout } from '../lib/theme';

export type IconName = keyof typeof Ionicons.glyphMap;

// 文字はすべてこのTを通す（Webで和文フォントをそろえるため）
export function T(props: React.ComponentProps<typeof Text>) {
  return <Text {...props} style={[{ fontFamily: FONT, color: C.ink }, props.style]} />;
}

/* ---------- 企業ロゴ ----------
   企業サイトのアイコン（ファビコン）を表示する。読み込めないときは頭文字にする */
export function Logo({ c, size = 44 }: { c: Company; size?: number }) {
  const [ng, setNg] = useState(false);
  const r = Math.round(size * 0.24);
  return (
    <View style={[st.logo, { width: size, height: size, borderRadius: r }]}>
      {ng ? (
        <T style={{ fontSize: size * 0.4, fontWeight: '600', color: C.ai }}>{c.name.slice(0, 1)}</T>
      ) : (
        <Image source={{ uri: `https://www.google.com/s2/favicons?domain=${c.site}&sz=128` }} onError={() => setNg(true)} style={{ width: size * 0.62, height: size * 0.62 }} resizeMode="contain" accessibilityLabel={`${c.name}のロゴ`} />
      )}
    </View>
  );
}

/* ---------- 画面の骨組み ---------- */
export function Screen({ children, aside }: { children: ReactNode; aside?: ReactNode }) {
  const L = useLayout();
  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.paper }} contentContainerStyle={{ paddingHorizontal: L.side ? 40 : 16, paddingTop: L.side ? 36 : 12, paddingBottom: 56 }}>
      <View style={[st.wrap, L.aside && aside ? { maxWidth: 1120 } : null]}>
        <View style={{ flex: 1, minWidth: 0 }}>{children}{!L.aside && aside ? <View style={{ marginTop: 28 }}>{aside}</View> : null}</View>
        {L.aside && aside ? <View style={st.aside}>{aside}</View> : null}
      </View>
    </ScrollView>
  );
}

export function PageHead({ title, sub, right }: { title: string; sub?: string; right?: ReactNode }) {
  const L = useLayout();
  return (
    <View style={{ marginBottom: 18 }}>
      {!L.side ? <Brand compact /> : null}
      <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', gap: 12, marginTop: L.side ? 0 : 14 }}>
        <View style={{ flex: 1 }}>
          <T style={st.h1}>{title}</T>
          {sub ? <T style={st.sub}>{sub}</T> : null}
        </View>
        {right}
      </View>
    </View>
  );
}

export function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
      <View style={[st.mark, compact && { width: 30, height: 30, borderRadius: 9 }]}>
        <T style={[st.markT, compact && { fontSize: 17 }]}>〆</T>
      </View>
      <View>
        <T style={[st.brand, compact && { fontSize: 17 }]}>シメシル</T>
        {!compact ? <T style={st.brandSub}>締切を、知る。</T> : null}
      </View>
    </View>
  );
}

export function Section({ title, count, tone, children }: { title: string; count?: number; tone?: 'shu' | 'ai'; children: ReactNode }) {
  const color = tone === 'shu' ? C.shu : tone === 'ai' ? C.ai : C.ink;
  return (
    <View style={{ marginTop: 26 }}>
      <View style={st.secHead}>
        {tone ? <View style={[st.dot, { backgroundColor: color }]} /> : null}
        <T style={st.h2}>{title}</T>
        {count != null ? <T style={st.count}>{count}件</T> : null}
      </View>
      <View style={{ gap: 10 }}>{children}</View>
    </View>
  );
}

/* ---------- 絞り込み ---------- */
export function Chip({ label, on, onPress, icon, tone = 'ink' }: { label: string; on: boolean; onPress: () => void; icon?: IconName; tone?: 'ink' | 'shu' }) {
  const bg = on ? (tone === 'shu' ? C.shu : C.ai) : C.card;
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityState={{ selected: on }} style={({ hovered }: any) => [st.chip, { backgroundColor: bg, borderColor: on ? bg : C.line }, hovered && !on && { borderColor: C.faint }]}>
      {icon ? <Ionicons name={icon} size={14} color={on ? '#fff' : tone === 'shu' ? C.shu : C.sub} /> : null}
      <T style={[st.chipT, { color: on ? '#fff' : C.ink }]}>{label}</T>
    </Pressable>
  );
}

export function FilterBar({ showKinds = true }: { showKinds?: boolean }) {
  const { p, toggleInd, set, clearFilters } = usePrefs();
  const active = p.inds.length > 0 || p.onlyFollow || (showKinds && p.kind !== 'すべて');
  return (
    <View style={st.filter}>
      <View style={st.fRow}>
        <T style={st.fLabel}>業界</T>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6, paddingRight: 8 }} style={{ flex: 1 }}>
          {industries.map((i) => (
            <Chip key={i} label={i} on={p.inds.includes(i)} onPress={() => toggleInd(i)} />
          ))}
        </ScrollView>
      </View>
      <View style={[st.fRow, { marginTop: 10 }]}>
        <T style={st.fLabel}>{showKinds ? '種類' : '表示'}</T>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10, alignItems: 'center', paddingRight: 8 }} style={{ flex: 1 }}>
          {showKinds ? (
            <View style={st.seg}>
              {['すべて', ...kinds].map((k) => (
                <Pressable key={k} onPress={() => set({ kind: k })} style={[st.segI, p.kind === k && st.segOn]} accessibilityRole="button" accessibilityState={{ selected: p.kind === k }}>
                  <T style={[st.segT, p.kind === k && { color: C.ink, fontWeight: '600' }]}>{k}</T>
                </Pressable>
              ))}
            </View>
          ) : null}
          <Chip label="フォロー中だけ" icon="star" tone="shu" on={p.onlyFollow} onPress={() => set({ onlyFollow: !p.onlyFollow })} />
          {active ? (
            <Pressable onPress={() => { clearFilters(); set({ kind: 'すべて' }); }} accessibilityRole="button" hitSlop={8}>
              <T style={st.clear}>クリア</T>
            </Pressable>
          ) : null}
        </ScrollView>
      </View>
    </View>
  );
}

export function usePass() {
  const { p, isFollowed } = usePrefs();
  return (e: Ev) => (!p.inds.length || p.inds.includes(e.company.industry)) && (!p.onlyFollow || isFollowed(e.company.slug));
}

/* ---------- 締切の行 ---------- */
const TONE: Record<Status, { bg: string; fg: string }> = {
  open: { bg: C.greenSoft, fg: C.green },
  upcoming: { bg: C.aiSoft, fg: C.ai },
  closed: { bg: C.wash, fg: C.sub },
};
export function Badge({ status }: { status: Status }) {
  return (
    <View style={[st.badge, { backgroundColor: TONE[status].bg }]}>
      <T style={[st.badgeT, { color: TONE[status].fg }]}>{STATUS_LABEL[status]}</T>
    </View>
  );
}

export function Countdown({ ev }: { ev: Ev }) {
  if (ev.status === 'closed') return <T style={[st.cd, { color: C.faint }]}>終了</T>;
  if (ev.status === 'upcoming') {
    const o = jst(ev.opens!);
    return <T style={[st.cd, { color: C.ai }]}>{o.m}/{o.d}から受付</T>;
  }
  const d = dayDiff(ev.deadline);
  return <T style={[st.cd, d <= 3 ? { color: C.shu } : { color: C.sub }]}>{d === 0 ? '今日まで' : `あと${d}日`}</T>;
}

export function EventRow({ ev, more = 0 }: { ev: Ev; more?: number }) {
  const { isFollowed } = usePrefs();
  const L = useLayout();
  const hot = ev.status === 'open' && dayDiff(ev.deadline) <= 3;
  return (
    <Link href={{ pathname: '/company/[slug]', params: { slug: ev.company.slug } }} asChild>
      <Pressable>
        <View style={[st.row, hot && { borderLeftColor: C.shu, borderLeftWidth: 3 }]}>
          <Logo c={ev.company} size={L.side ? 48 : 38} />
          <View style={{ flex: 1, minWidth: 0 }}>
            <View style={st.rowTop}>
              <T style={st.company} numberOfLines={1}>{ev.company.name}</T>
              {isFollowed(ev.company.slug) ? <Ionicons name="star" size={13} color={C.shu} /> : null}
            </View>
            <T style={st.title} numberOfLines={2}>{ev.title}</T>
            <View style={st.meta}>
              <T style={st.tag}>{ev.kind}</T>
              <T style={st.metaT}>{ev.company.industry}</T>
              {more > 0 ? <T style={st.more}>ほか{more}件の締切</T> : null}
            </View>
          </View>
          <View style={st.when}>
            <T style={st.whenD}>{fmt(ev.deadline, false)}</T>
            <T style={st.whenT}>{timeOf(ev.deadline)}締切</T>
            <Countdown ev={ev} />
          </View>
        </View>
      </Pressable>
    </Link>
  );
}

export function FollowButton({ slug, style, small }: { slug: string; style?: ViewStyle; small?: boolean }) {
  const { isFollowed, toggleFollow } = usePrefs();
  const on = isFollowed(slug);
  return (
    <Pressable onPress={() => toggleFollow(slug)} accessibilityRole="button" accessibilityState={{ selected: on }} style={[st.fav, small && { minHeight: 34, paddingHorizontal: 12 }, on && { backgroundColor: C.shu, borderColor: C.shu }, style]}>
      <Ionicons name={on ? 'star' : 'star-outline'} size={15} color={on ? '#fff' : C.shu} />
      <T style={[st.favT, on && { color: '#fff' }]}>{on ? 'フォロー中' : 'フォロー'}</T>
    </Pressable>
  );
}

/* ---------- 面談予約 ---------- */
export function BookingCard() {
  return (
    <View style={[st.book, shadow]}>
      <View style={st.bookIcon}><Ionicons name="chatbubbles" size={20} color={C.ai} /></View>
      <T style={st.bookH}>締切に間に合うか、不安なら</T>
      <T style={st.bookB}>志望企業の選考スケジュールに合わせて、ES・面接の対策を一緒に組み立てます。</T>
      <Pressable onPress={() => Linking.openURL(BOOKING_URL)} accessibilityRole="link" style={({ hovered }: any) => [st.bookBtn, hovered && { opacity: 0.9 }]}>
        <Ionicons name="calendar-outline" size={17} color="#fff" />
        <T style={st.bookBtnT}>個別面談の日程を選ぶ</T>
      </Pressable>
    </View>
  );
}

export function Empty({ icon = 'search', children }: { icon?: IconName; children: ReactNode }) {
  return (
    <View style={st.empty}>
      <Ionicons name={icon} size={22} color={C.faint} />
      <T style={st.emptyT}>{children}</T>
    </View>
  );
}

export const st = StyleSheet.create({
  wrap: { width: '100%', maxWidth: 760, alignSelf: 'center', flexDirection: 'row', gap: 32, alignItems: 'flex-start' },
  aside: { width: 300, gap: 16, position: 'sticky' as any, top: 0 },
  h1: { fontSize: 24, fontWeight: '700', lineHeight: 34 },
  h2: { fontSize: 17, fontWeight: '700' },
  sub: { fontSize: 13.5, color: C.sub, marginTop: 4, lineHeight: 21 },
  mark: { width: 38, height: 38, borderRadius: 11, backgroundColor: C.shu, alignItems: 'center', justifyContent: 'center' },
  markT: { color: '#fff', fontSize: 22, fontWeight: '700', marginTop: -2 },
  brand: { fontSize: 19, fontWeight: '700', letterSpacing: 1, color: C.ink },
  brandSub: { fontSize: 11, color: C.sub, marginTop: 1, letterSpacing: 1 },
  secHead: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  count: { fontSize: 13, color: C.faint, fontWeight: '700' },

  filter: { backgroundColor: C.wash, borderRadius: 12, padding: 12 },
  fRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  fLabel: { fontSize: 12, fontWeight: '600', color: C.faint, width: 28 },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 5, borderWidth: 1, borderRadius: 999, paddingHorizontal: 13, height: 32 },
  chipT: { fontSize: 13, fontWeight: '400' },
  seg: { flexDirection: 'row', backgroundColor: '#e9edf2', borderRadius: 8, padding: 3 },
  segI: { paddingHorizontal: 12, height: 30, justifyContent: 'center', borderRadius: 8 },
  segOn: { backgroundColor: C.card, ...(shadow as object) },
  segT: { fontSize: 13, fontWeight: '400', color: C.sub },
  clear: { fontSize: 13, fontWeight: '700', color: C.ai, textDecorationLine: 'underline' },

  row: { flexDirection: 'row', gap: 14, backgroundColor: C.card, borderRadius: 10, paddingVertical: 14, paddingHorizontal: 14, borderWidth: 1, borderColor: C.line, alignItems: 'center' },
  logo: { backgroundColor: C.card, borderWidth: 1, borderColor: C.line, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  when: { alignItems: 'flex-end', minWidth: 76 },
  whenD: { fontSize: 14, fontWeight: '600', color: C.ink },
  whenT: { fontSize: 11.5, color: C.faint, marginTop: 1 },
  date: { width: 58, height: 66, borderRadius: 12, backgroundColor: C.wash, alignItems: 'center', justifyContent: 'center' },
  dateM: { fontSize: 11, fontWeight: '600', color: C.sub },
  dateD: { fontSize: 24, fontWeight: '700', lineHeight: 28 },
  dateW: { fontSize: 11, fontWeight: '700', color: C.sub },
  rowTop: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  company: { fontSize: 15, fontWeight: '600', flexShrink: 1 },
  title: { fontSize: 14, color: C.ink, lineHeight: 21, marginTop: 2 },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap', marginTop: 2 },
  tag: { fontSize: 11.5, color: C.ai, borderWidth: 1, borderColor: '#cfe0ff', paddingHorizontal: 6, paddingVertical: 1, borderRadius: 4, overflow: 'hidden' },
  metaT: { fontSize: 12, color: C.faint },
  more: { fontSize: 12, color: C.ai, marginLeft: 4 },
  cd: { fontSize: 12.5, fontWeight: '600', marginTop: 2 },
  cdPill: { backgroundColor: C.wash, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 3 },
  cdT: { fontSize: 12.5, fontWeight: '700' },
  badge: { borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3, alignSelf: 'flex-start' },
  badgeT: { fontSize: 12, fontWeight: '600' },

  fav: { flexDirection: 'row', alignItems: 'center', gap: 6, borderWidth: 1, borderColor: C.shu, borderRadius: 999, paddingHorizontal: 16, minHeight: 40, alignSelf: 'flex-start', backgroundColor: C.card },
  favT: { color: C.shu, fontWeight: '600', fontSize: 14 },

  book: { backgroundColor: C.aiSoft, borderRadius: 14, padding: 20 },
  bookIcon: { width: 40, height: 40, borderRadius: 20, backgroundColor: C.card, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  bookH: { fontSize: 16, fontWeight: '700' },
  bookB: { fontSize: 14, lineHeight: 21, color: C.sub, marginTop: 6 },
  bookBtn: { flexDirection: 'row', gap: 8, backgroundColor: C.shu, borderRadius: 999, minHeight: 48, justifyContent: 'center', alignItems: 'center', marginTop: 16 },
  bookBtnT: { color: '#fff', fontSize: 15, fontWeight: '700' },

  empty: { backgroundColor: C.wash, borderRadius: 12, padding: 22, alignItems: 'center', gap: 8 },
  emptyT: { color: C.sub, fontSize: 14, textAlign: 'center', lineHeight: 21 },
  card: { backgroundColor: C.card, borderRadius: 16, padding: 16, borderWidth: 1, borderColor: C.line },
  link: { fontSize: 14, color: C.ai, fontWeight: '700' },
});
