import raw from '../data/companies.json';

export type Kind = string;
export type RawEvent = {
  kind: Kind;
  title: string;
  opens?: string | null;
  deadline: string;
  source: string;
};
export type Company = {
  rank: number;
  name: string;
  slug: string;
  industry: string;
  recruitUrl: string;
  site: string; // ロゴ表示用の企業ドメイン
  summary?: string;
  events: RawEvent[];
};
export type Status = 'open' | 'upcoming' | 'closed';
export type Ev = RawEvent & { company: Company; status: Status };

// 締切は日本時間（+09:00）で保存している
export const toDate = (s?: string | null) => (s ? new Date(`${s}:00+09:00`) : null);

export function statusOf(ev: RawEvent, now = new Date()): Status {
  const dl = toDate(ev.deadline)!;
  const op = toDate(ev.opens);
  if (dl < now) return 'closed';
  if (op && op > now) return 'upcoming';
  return 'open';
}

export const STATUS_LABEL: Record<Status, string> = { open: '受付中', upcoming: '受付前', closed: '終了' };

const WD = ['日', '月', '火', '水', '木', '金', '土'];
// 日本時間の年月日・曜日・時刻を取り出す
export function jst(s: string) {
  const j = new Date(toDate(s)!.getTime() + 9 * 3600e3);
  return { y: j.getUTCFullYear(), m: j.getUTCMonth() + 1, d: j.getUTCDate(), wd: j.getUTCDay(), hh: j.getUTCHours(), mm: j.getUTCMinutes() };
}
export function fmt(s: string, withTime = true) {
  const t = jst(s);
  const date = `${t.m}/${t.d}(${WD[t.wd]})`;
  if (!withTime) return date;
  const time = t.hh === 12 && t.mm === 0 ? '正午' : `${t.hh}:${String(t.mm).padStart(2, '0')}`;
  return `${date} ${time}`;
}
export const dayKey = (s: string) => {
  const t = jst(s);
  return `${t.y}-${String(t.m).padStart(2, '0')}-${String(t.d).padStart(2, '0')}`;
};

export function daysLabel(s: string, now = new Date()) {
  const ms = toDate(s)!.getTime() - now.getTime();
  if (ms < 0) return '終了';
  if (dayKey(s) === jstToday(now)) return '今日まで';
  return `あと${Math.ceil(ms / 86400e3)}日`;
}
export function jstToday(now = new Date()) {
  const j = new Date(now.getTime() + 9 * 3600e3);
  return `${j.getUTCFullYear()}-${String(j.getUTCMonth() + 1).padStart(2, '0')}-${String(j.getUTCDate()).padStart(2, '0')}`;
}

export const meta = { checkedAt: raw.checkedAt as string, gradYear: raw.gradYear as number, ranking: raw.ranking };
export const companies = raw.companies as Company[];
export const bySlug = Object.fromEntries(companies.map((c) => [c.slug, c]));
export const industries = [...new Set(companies.map((c) => c.industry))];
export const kinds = [...new Set(companies.flatMap((c) => c.events.map((e) => e.kind)))];

export function allEvents(now = new Date()): Ev[] {
  return companies
    .flatMap((c) => c.events.map((e) => ({ ...e, company: c, status: statusOf(e, now) })))
    .sort((a, b) => toDate(a.deadline)!.getTime() - toDate(b.deadline)!.getTime());
}

export function companyStatus(c: Company, now = new Date()): Status | 'none' {
  const st = c.events.map((e) => statusOf(e, now));
  if (st.includes('open')) return 'open';
  if (st.includes('upcoming')) return 'upcoming';
  return st.length ? 'closed' : 'none';
}

// 同じ企業の締切は先頭1件にまとめ、残りは件数で示す
export function grouped(list: Ev[]) {
  const seen = new Map<string, { ev: Ev; more: number }>();
  for (const e of list) {
    const g = seen.get(e.company.slug);
    if (g) g.more++;
    else seen.set(e.company.slug, { ev: e, more: 0 });
  }
  return [...seen.values()];
}

// 日本時間の暦日で「今日から何日後が締切か」（今日=0）
export function dayDiff(s: string, now = new Date()) {
  const a = Date.parse(jstToday(now) + 'T00:00:00Z');
  const b = Date.parse(dayKey(s) + 'T00:00:00Z');
  return Math.round((b - a) / 86400e3);
}

export const WEEKDAY = ['日', '月', '火', '水', '木', '金', '土'];
export function todayLabel(now = new Date()) {
  const j = new Date(now.getTime() + 9 * 3600e3);
  return `${j.getUTCMonth() + 1}月${j.getUTCDate()}日（${WEEKDAY[j.getUTCDay()]}）`;
}
export function timeOf(s: string) {
  const t = jst(s);
  return t.hh === 12 && t.mm === 0 ? '正午' : `${t.hh}:${String(t.mm).padStart(2, '0')}`;
}

// 締切をまだ確認できていない企業（採用ページのURLも企業の公式サイトを仮置き）
export const isPending = (c: Company) => !!c.summary && c.summary.startsWith('公式採用ページで28卒の日程を確認中');
