import { Ionicons } from '@expo/vector-icons';
import { Link } from 'expo-router';
import type { ReactNode } from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, Text, View, type ViewStyle } from 'react-native';
import { companies, dayDiff, industries, jst, kinds, STATUS_LABEL, timeOf, WEEKDAY, type Ev, type Status } from '../lib/data';

const companiesTop = (n: number) => [...companies].sort((a, b) => a.rank - b.rank).slice(0, n);
import { usePrefs } from '../lib/prefs';
import { BOOKING_URL, C, FONT, FONT_HEAD, industryOf, shadow, useLayout } from '../lib/theme';
import { LogoMark, TalkArt } from './art';

export type IconName = keyof typeof Ionicons.glyphMap;

// 文字はすべてこのTを通す（Webで和文フォントをそろえるため）
export function T(props: React.ComponentProps<typeof Text>) {
  return <Text {...props} style={[{ fontFamily: FONT, color: C.ink }, props.style]} />;
}

export function H(props: React.ComponentProps<typeof Text>) {
  return <Text {...props} style={[{ fontFamily: FONT_HEAD, color: C.ink, fontWeight: '700' }, props.style]} />;
}

export function IndustryIcon({ name, size = 22 }: { name: string; size?: number }) {
  const m = industryOf(name);
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: m.color, alignItems: 'center', justifyContent: 'center' }}>
      <Ionicons name={m.icon as IconName} size={size * 0.56} color="#fff" />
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

export function PageHead({ title, sub, children }: { title: string; sub?: string; children?: ReactNode }) {
  const L = useLayout();
  return (
    <View style={{ marginBottom: 16 }}>
      {!L.side ? <View style={{ marginBottom: 12 }}><Brand compact /></View> : null}
      <View style={st.hero}>
        <View style={st.heroBar} />
        <H style={st.h1}>{title}</H>
        {sub ? <T style={st.sub}>{sub}</T> : null}
        {children ? <View style={{ marginTop: 16 }}>{children}</View> : null}
      </View>
    </View>
  );
}

export function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
      <View style={{ width: compact ? 32 : 40, height: compact ? 32 : 40 }}><LogoMark size={compact ? 32 : 40} /></View>
      <View>
        <H style={[st.brand, compact && { fontSize: 18 }]}>シメシル</H>
        {!compact ? <T style={st.brandSub}>締切が、ひと目でわかる</T> : null}
      </View>
    </View>
  );
}

export type Band = 'hot' | 'warm' | 'plain' | 'green';
const BAND: Record<Band, { bg: string; fg: string; pill: string; pillT: string; icon: IconName }> = {
  hot: { bg: C.shu, fg: '#fff', pill: 'rgba(255,255,255,.25)', pillT: '#fff', icon: 'alarm' },
  warm: { bg: C.shuSoft, fg: C.shuDeep, pill: C.card, pillT: C.shuDeep, icon: 'hourglass-outline' },
  plain: { bg: C.wash, fg: C.ink, pill: C.card, pillT: C.sub, icon: 'calendar-outline' },
  green: { bg: C.aiSoft, fg: C.ai, pill: C.card, pillT: C.ai, icon: 'flag-outline' },
};

export function Section({ title, count, band = 'plain', note, children }: { title: string; count?: number; band?: Band; note?: string; children: ReactNode }) {
  const b = BAND[band];
  return (
    <View style={{ marginTop: 24 }}>
      <View style={[st.band, { backgroundColor: b.bg }]}>
        <Ionicons name={b.icon} size={17} color={b.fg} />
        <H style={[st.bandT, { color: b.fg }]}>{title}</H>
        {count != null ? <View style={[st.bandPill, { backgroundColor: b.pill }]}><T style={[st.bandPillT, { color: b.pillT }]}>{count}件</T></View> : null}
        {note ? <T style={[st.bandNote, { color: b.fg }]} numberOfLines={1}>{note}</T> : null}
      </View>
      <View style={{ gap: 10, marginTop: 12 }}>{children}</View>
    </View>
  );
}

/* ---------- 絞り込み ---------- */
export function Chip({ label, on, onPress, icon, tone = 'ink' }: { label: string; on: boolean; onPress: () => void; icon?: IconName; tone?: 'ink' | 'shu' }) {
  const bg = on ? (tone === 'shu' ? C.shu : C.shu) : C.card;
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
  upcoming: { bg: C.wash, fg: C.sub },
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
    return <View style={[st.cdPill, { backgroundColor: C.aiSoft }]}><T style={[st.cdT, { color: C.ai }]}>{o.m}/{o.d}から受付</T></View>;
  }
  const d = dayDiff(ev.deadline);
  const hot = d <= 3;
  return (
    <View style={[st.cdPill, { backgroundColor: hot ? C.shu : C.card, borderColor: hot ? C.shu : C.line }]}>
      <T style={[st.cdT, { color: hot ? '#fff' : C.ink }]}>{d === 0 ? '今日まで' : `あと${d}日`}</T>
    </View>
  );
}

// 締切の近さでカードの色を変える：今日まで＞3日以内＞それ以降、受付前は緑
function toneOf(ev: Ev) {
  if (ev.status === 'upcoming') return { bg: '#f6fcf9', border: C.aiLine, stripe: C.ai, dateBg: C.aiSoft, dateFg: C.ai };
  if (ev.status === 'closed') return { bg: C.card, border: C.line, stripe: C.line, dateBg: C.wash, dateFg: C.faint };
  const d = dayDiff(ev.deadline);
  if (d === 0) return { bg: C.shuSoft, border: C.shuLine, stripe: C.shu, dateBg: C.shu, dateFg: '#fff' };
  if (d <= 3) return { bg: '#fffaf5', border: C.shuLine, stripe: C.shu, dateBg: C.shuSoft, dateFg: C.shuDeep };
  if (d <= 7) return { bg: C.card, border: '#f1dcc8', stripe: '#f7b37a', dateBg: C.shuSoft, dateFg: C.shuDeep };
  return { bg: C.card, border: C.line, stripe: '#d9d6d1', dateBg: C.wash, dateFg: C.ink };
}

// 一覧からその場でフォローできる☆。行の遷移とは別のボタンにする
export function StarToggle({ slug, name, size = 22 }: { slug: string; name: string; size?: number }) {
  const { isFollowed, toggleFollow } = usePrefs();
  const on = isFollowed(slug);
  return (
    <Pressable
      onPress={() => toggleFollow(slug)}
      hitSlop={6}
      accessibilityRole="button"
      accessibilityState={{ selected: on }}
      accessibilityLabel={on ? `${name}のフォローを外す` : `${name}をフォローする`}
      style={({ hovered }: any) => [st.star, on && st.starOn, hovered && !on && { backgroundColor: C.shuSoft }]}
    >
      <Ionicons name={on ? 'star' : 'star-outline'} size={size} color={on ? '#fff' : C.shu} />
    </Pressable>
  );
}

export function EventRow({ ev, more = 0 }: { ev: Ev; more?: number }) {
  const t = toneOf(ev);
  const j = jst(ev.deadline);
  return (
    <View style={[st.row, { backgroundColor: t.bg, borderColor: t.border, borderLeftColor: t.stripe }]}>
      <Link href={{ pathname: '/company/[slug]', params: { slug: ev.company.slug } }} asChild>
        <Pressable style={{ flex: 1, minWidth: 0 }}>
          <View style={st.rowLink}>
            <View style={[st.date, { backgroundColor: t.dateBg }]}>
              <T style={[st.dateM, { color: t.dateFg }]}>{j.m}月</T>
              <T style={[st.dateD, { color: t.dateFg }]}>{j.d}</T>
              <T style={[st.dateW, { color: t.dateFg }]}>{WEEKDAY[j.wd]}</T>
            </View>
            <View style={{ flex: 1, minWidth: 0 }}>
              <View style={st.rowTop}>
                <IndustryIcon name={ev.company.industry} size={20} />
                <T style={st.company} numberOfLines={1}>{ev.company.name}</T>
                <View style={{ marginLeft: 'auto' }}><Countdown ev={ev} /></View>
              </View>
              <T style={st.title} numberOfLines={2}>{ev.title}</T>
              <View style={st.meta}>
                <T style={st.tag}>{ev.kind}</T>
                <T style={[st.metaT, { color: industryOf(ev.company.industry).color }]}>{ev.company.industry}</T>
                <T style={st.metaT}>{timeOf(ev.deadline)}締切</T>
                {more > 0 ? <T style={st.more}>ほか{more}件の締切</T> : null}
              </View>
            </View>
          </View>
        </Pressable>
      </Link>
      <StarToggle slug={ev.company.slug} name={ev.company.name} />
    </View>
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
    <View style={st.book}>
      <View style={{ alignItems: 'center', marginBottom: 6 }}><TalkArt size={80} /></View>
      <H style={st.bookH}>締切に間に合うか、不安なら</H>
      <T style={st.bookB}>志望企業の選考スケジュールに合わせて、ES・面接の対策を一緒に組み立てます。</T>
      <Pressable onPress={() => Linking.openURL(BOOKING_URL)} accessibilityRole="link" style={({ hovered }: any) => [st.bookBtn, hovered && { opacity: 0.9 }]}>
        <Ionicons name="calendar-outline" size={17} color="#fff" />
        <T style={st.bookBtnT}>個別面談の日程を選ぶ</T>
      </Pressable>
    </View>
  );
}

// 右の欄：人気ランキングの上位
export function RankingCard({ limit = 8 }: { limit?: number }) {
  return (
    <View style={st.side}>
      <View style={st.sideHead}><Ionicons name="trophy" size={16} color={C.shu} /><H style={st.sideH}>人気企業ランキング</H></View>
      {companiesTop(limit).map((c, i) => (
        <Link key={c.slug} href={{ pathname: '/company/[slug]', params: { slug: c.slug } }} asChild>
          <Pressable>
            <View style={[st.rankRow, i > 0 && { borderTopWidth: 1, borderTopColor: C.line }]}>
              <T style={[st.rankNo, i < 3 && { color: '#fff', backgroundColor: C.shu }]}>{c.rank}</T>
              <IndustryIcon name={c.industry} size={18} />
              <T style={st.rankName} numberOfLines={1}>{c.name}</T>
              <T style={st.rankInd}>{c.industry}</T>
            </View>
          </Pressable>
        </Link>
      ))}
      <Link href="/companies" style={st.sideMore}>すべての企業を見る</Link>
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
  hero: { backgroundColor: C.shuSoft, borderRadius: 14, paddingVertical: 20, paddingHorizontal: 22, overflow: 'hidden' },
  heroBar: { position: 'absolute', left: 0, top: 0, bottom: 0, width: 5, backgroundColor: C.shu },
  band: { flexDirection: 'row', alignItems: 'center', gap: 8, borderRadius: 10, paddingVertical: 10, paddingHorizontal: 14 },
  bandT: { fontSize: 16 },
  bandPill: { borderRadius: 999, paddingHorizontal: 9, paddingVertical: 2 },
  bandPillT: { fontSize: 12, fontWeight: '600' },
  bandNote: { marginLeft: 'auto', fontSize: 12, opacity: 0.85, flexShrink: 1 },
  date: { width: 54, height: 60, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  dateM: { fontSize: 10.5, fontWeight: '600' },
  dateD: { fontSize: 21, fontWeight: '700', lineHeight: 25 },
  dateW: { fontSize: 10.5 },
  side: { backgroundColor: C.card, borderRadius: 14, borderWidth: 1, borderColor: C.line, padding: 16 },
  sideHead: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 8 },
  sideH: { fontSize: 15 },
  rankRow: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 9 },
  rankNo: { width: 22, height: 22, borderRadius: 6, textAlign: 'center', lineHeight: 22, fontSize: 12, fontWeight: '700', color: C.sub, backgroundColor: C.wash, overflow: 'hidden' },
  rankName: { flex: 1, fontSize: 13.5 },
  rankInd: { fontSize: 11.5, color: C.faint },
  sideMore: { marginTop: 8, fontSize: 13, color: C.shuDeep, fontFamily: FONT as any },
  wrap: { width: '100%', maxWidth: 760, alignSelf: 'center', flexDirection: 'row', gap: 32, alignItems: 'flex-start' },
  aside: { width: 300, gap: 16 },
  h1: { fontSize: 26, lineHeight: 36 },
  h2: { fontSize: 17, fontWeight: '700' },
  sub: { fontSize: 13.5, color: C.sub, marginTop: 4, lineHeight: 21 },
  mark: { width: 38, height: 38, borderRadius: 11, backgroundColor: C.shu, alignItems: 'center', justifyContent: 'center' },
  markT: { color: '#fff', fontSize: 22, fontWeight: '700', marginTop: -2 },
  brand: { fontSize: 20, letterSpacing: 1.5 },
  brandSub: { fontSize: 11, color: C.sub, marginTop: 1, letterSpacing: 1 },
  secHead: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  count: { fontSize: 13, color: C.faint, fontWeight: '700' },

  filter: { backgroundColor: C.card, borderRadius: 12, padding: 12, borderWidth: 1, borderColor: C.line },
  fRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  fLabel: { fontSize: 12, fontWeight: '600', color: C.faint, width: 28 },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 5, borderWidth: 1, borderRadius: 999, paddingHorizontal: 13, height: 32 },
  chipT: { fontSize: 13, fontWeight: '400' },
  seg: { flexDirection: 'row', backgroundColor: C.wash, borderRadius: 8, padding: 3 },
  segI: { paddingHorizontal: 12, height: 30, justifyContent: 'center', borderRadius: 8 },
  segOn: { backgroundColor: C.card, ...(shadow as object) },
  segT: { fontSize: 13, fontWeight: '400', color: C.sub },
  clear: { fontSize: 13, fontWeight: '700', color: C.ai, textDecorationLine: 'underline' },

  row: { flexDirection: 'row', gap: 10, borderRadius: 12, paddingVertical: 12, paddingHorizontal: 12, borderWidth: 1, borderLeftWidth: 4, alignItems: 'center' },
  rowLink: { flexDirection: 'row', gap: 14, alignItems: 'center' },
  star: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: C.shuLine, backgroundColor: C.card },
  starOn: { backgroundColor: C.shu, borderColor: C.shu },
  logo: { backgroundColor: C.card, borderWidth: 1, borderColor: C.line, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  when: { alignItems: 'flex-end', minWidth: 76 },
  whenD: { fontSize: 14, fontWeight: '600', color: C.ink },
  whenT: { fontSize: 11.5, color: C.faint, marginTop: 1 },
  rowTop: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  company: { fontSize: 15, fontWeight: '600', flexShrink: 1 },
  title: { fontSize: 14, color: C.ink, lineHeight: 21, marginTop: 2 },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap', marginTop: 2 },
  tag: { fontSize: 11.5, color: C.ai, borderWidth: 1, borderColor: C.aiLine, backgroundColor: C.card, paddingHorizontal: 6, paddingVertical: 1, borderRadius: 4, overflow: 'hidden' },
  metaT: { fontSize: 12, color: C.faint },
  more: { fontSize: 12, color: C.ai, marginLeft: 4 },
  cd: { fontSize: 12.5, fontWeight: '600', marginTop: 2 },
  cdPill: { borderRadius: 999, paddingHorizontal: 10, paddingVertical: 3, borderWidth: 1, borderColor: 'transparent' },
  cdT: { fontSize: 12, fontWeight: '700' },
  badge: { borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3, alignSelf: 'flex-start' },
  badgeT: { fontSize: 12, fontWeight: '600' },

  fav: { flexDirection: 'row', alignItems: 'center', gap: 6, borderWidth: 1, borderColor: C.shu, borderRadius: 999, paddingHorizontal: 16, minHeight: 40, alignSelf: 'flex-start', backgroundColor: C.card },
  favT: { color: C.shu, fontWeight: '600', fontSize: 14 },

  book: { backgroundColor: C.aiSoft, borderRadius: 14, padding: 20, borderWidth: 1, borderColor: C.aiLine },
  bookIcon: { width: 40, height: 40, borderRadius: 20, backgroundColor: C.card, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  bookH: { fontSize: 16, textAlign: 'center' },
  bookB: { fontSize: 13.5, lineHeight: 21, color: C.sub, marginTop: 6, textAlign: 'center' },
  bookBtn: { flexDirection: 'row', gap: 8, backgroundColor: C.shu, borderRadius: 999, minHeight: 48, justifyContent: 'center', alignItems: 'center', marginTop: 16 },
  bookBtnT: { color: '#fff', fontSize: 15, fontWeight: '700' },

  empty: { backgroundColor: C.wash, borderRadius: 12, padding: 22, alignItems: 'center', gap: 8 },
  emptyT: { color: C.sub, fontSize: 14, textAlign: 'center', lineHeight: 21 },
  card: { backgroundColor: C.card, borderRadius: 16, padding: 16, borderWidth: 1, borderColor: C.line },
  link: { fontSize: 14, color: C.ai, fontWeight: '700' },
});
