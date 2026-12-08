// 各ジョブの抽出結果を companies.json に反映し、確認用のレポートを作る
// 反映はプルリクエストとして出し、マージ（承認）されたものだけが公開される
import fs from 'node:fs';
import path from 'node:path';
import { DATA_FILE, OUT_DIR } from './lib/config.mjs';

const RE_DT = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/;
const KINDS = new Set(['インターン', '本選考', 'イベント']);
const toDate = (s) => new Date(`${s}:00+09:00`);
const norm = (s) => String(s || '').replace(/[\s　（）()【】「」・\-–—〜~]/g, '').toLowerCase();

const files = fs.existsSync(OUT_DIR) ? fs.readdirSync(OUT_DIR).filter((f) => /^shard-.*\.json$/.test(f)) : [];
if (!files.length) {
  console.log('巡回結果がありません');
  process.exit(0);
}
const shards = files.map((f) => JSON.parse(fs.readFileSync(path.join(OUT_DIR, f), 'utf8')));
const today = shards[0].today;
const results = shards.flatMap((s) => s.results);
const data = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
const bySlug = Object.fromEntries(data.companies.map((c) => [c.slug, c]));
const now = toDate(`${today}T00:00`);

const added = [];
const changed = [];
const rejected = [];
const summaries = [];
const counts = { ok: 0, unchanged: 0, blocked: 0, unreachable: 0, error: 0 };

for (const r of results) {
  counts[r.status] = (counts[r.status] || 0) + 1;
  const c = bySlug[r.slug];
  if (!c || !r.result) continue;
  const sources = new Set([...(r.visited || []), ...(r.fileUrls || []), c.recruitUrl]);

  for (const e of r.result.events || []) {
    // 形式・年度・出典が怪しいものは反映せず、レポートにだけ載せる
    const why = !KINDS.has(e.kind)
      ? '種類が不明'
      : !RE_DT.test(e.deadline) || (e.opens && !RE_DT.test(e.opens))
        ? '日付の形式が不正'
        : e.opens && e.opens > e.deadline
          ? '受付開始が締切より後'
          : toDate(e.deadline) < new Date(now.getTime() - 30 * 86400e3)
            ? '30日以上前に終了'
            : toDate(e.deadline) > new Date(now.getTime() + 400 * 86400e3)
              ? '1年以上先で年度が怪しい'
              : !sources.has(e.source)
                ? '出典URLが巡回したページにない'
                : null;
    if (why) {
      rejected.push({ name: c.name, e, why });
      continue;
    }
    const ev = { kind: e.kind, title: e.title, opens: e.opens || null, deadline: e.deadline, source: e.source };
    if (e.timeStated === false) ev.timeAssumed = true;
    const same = c.events.find((x) => norm(x.title) === norm(e.title));
    if (!same) {
      if (!c.events.some((x) => x.deadline === ev.deadline && norm(x.title).slice(0, 8) === norm(ev.title).slice(0, 8))) {
        c.events.push(ev);
        added.push({ name: c.name, ev, evidence: e.evidence });
      }
    } else if (same.deadline !== ev.deadline || (same.opens || null) !== ev.opens) {
      changed.push({ name: c.name, before: { ...same }, after: ev, evidence: e.evidence });
      Object.assign(same, ev);
    }
  }
  // 受付中・受付前の締切がない企業は、最新の募集状況の要約に差し替える
  const active = c.events.some((x) => toDate(x.deadline) >= now);
  if (!active && r.result.summary && r.result.summary !== c.summary) {
    summaries.push({ name: c.name, before: c.summary, after: r.result.summary });
    c.summary = r.result.summary;
  }
  c.events.sort((a, b) => a.deadline.localeCompare(b.deadline));
}

data.checkedAt = today;
fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2) + '\n');

// 確認用レポート（プルリクエストの本文になる）
const fmt = (s) => s.replace('T', ' ');
const lines = [];
lines.push(`## ${today} の自動巡回結果`);
lines.push('');
lines.push(`巡回 ${results.length}社｜取得 ${counts.ok}｜変化なし ${counts.unchanged}｜ブロック ${counts.blocked}｜到達不可 ${counts.unreachable}｜エラー ${counts.error}`);
lines.push('');
lines.push('**このプルリクエストをマージすると、下の内容がサイトに公開されます。** 内容がおかしいものは、該当行を修正するか、マージせずに閉じてください。');
lines.push('');
if (added.length) {
  lines.push(`### 追加される締切（${added.length}件）`);
  lines.push('| 企業 | 種類 | 内容 | 締切 | 根拠 | 出典 |');
  lines.push('|---|---|---|---|---|---|');
  for (const a of added) lines.push(`| ${a.name} | ${a.ev.kind} | ${a.ev.title} | ${fmt(a.ev.deadline)}${a.ev.timeAssumed ? '（時刻の記載なし）' : ''} | ${a.evidence || ''} | [開く](${a.ev.source}) |`);
  lines.push('');
}
if (changed.length) {
  lines.push(`### 変更される締切（${changed.length}件）`);
  lines.push('| 企業 | 内容 | 変更前 | 変更後 | 根拠 |');
  lines.push('|---|---|---|---|---|');
  for (const c of changed) lines.push(`| ${c.name} | ${c.after.title} | ${fmt(c.before.deadline)} | ${fmt(c.after.deadline)} | ${c.evidence || ''} |`);
  lines.push('');
}
if (summaries.length) {
  lines.push(`<details><summary>募集状況の説明を更新（${summaries.length}社）</summary>`);
  lines.push('');
  for (const s of summaries) lines.push(`- **${s.name}**：${s.after}`);
  lines.push('</details>');
  lines.push('');
}
if (rejected.length) {
  lines.push(`<details><summary>自動では反映しなかった候補（${rejected.length}件）</summary>`);
  lines.push('');
  for (const x of rejected) lines.push(`- ${x.name}｜${x.e.title}｜${x.e.deadline}｜理由：${x.why}`);
  lines.push('</details>');
  lines.push('');
}
const problems = results.filter((r) => r.status === 'blocked' || r.status === 'unreachable' || r.status === 'error');
if (problems.length) {
  lines.push(`<details><summary>読み取れなかった企業（${problems.length}社）</summary>`);
  lines.push('');
  for (const p of problems) lines.push(`- ${p.name}：${p.status === 'blocked' ? 'robots.txtで巡回禁止' : p.status === 'unreachable' ? 'ページを開けない' : 'エラー'}${p.errors[0] ? `（${p.errors[0].slice(0, 120)}）` : ''}`);
  lines.push('</details>');
}
const report = lines.join('\n');
fs.writeFileSync(path.join(OUT_DIR, 'report.md'), report + '\n');
console.log(report);

const changedAny = added.length + changed.length + summaries.length > 0;
if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, `changed=${changedAny}\nadded=${added.length}\nupdated=${changed.length}\n`);
