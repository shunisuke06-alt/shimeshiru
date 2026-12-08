// 担当分の企業を巡回して締切候補を抽出し、crawler/out/shard-<n>.json に書き出す
// 使い方: node crawl.mjs --shard 0 --of 5 [--only slug1,slug2] [--force]
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import { CONFIG, DATA_FILE, OUT_DIR, STATE_DIR } from './lib/config.mjs';
import { extract } from './lib/extract.mjs';
import { fetchCompany } from './lib/fetch-company.mjs';

const arg = (k, d) => {
  const i = process.argv.indexOf(`--${k}`);
  return i >= 0 ? process.argv[i + 1] : d;
};
const shard = Number(arg('shard', 0));
const of = Number(arg('of', 1));
const only = arg('only', '') ? arg('only').split(',') : null;
const force = process.argv.includes('--force');

const today = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Tokyo' }).format(new Date());
const data = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
const targets = data.companies
  .filter((c) => !(c.crawl && c.crawl.skip))
  .filter((c) => (only ? only.includes(c.slug) : true))
  .filter((_, i) => (only ? true : i % of === shard));

fs.mkdirSync(OUT_DIR, { recursive: true });
fs.mkdirSync(STATE_DIR, { recursive: true });

const browser = await chromium.launch();
const results = [];
for (const company of targets) {
  const started = Date.now();
  const statePath = path.join(STATE_DIR, `${company.slug}.json`);
  const prev = fs.existsSync(statePath) ? JSON.parse(fs.readFileSync(statePath, 'utf8')) : null;
  const r = { slug: company.slug, name: company.name, status: 'ok', pages: 0, files: 0, blocked: [], errors: [] };
  try {
    const fetched = await fetchCompany(browser, company);
    Object.assign(r, { pages: fetched.pages.length, files: fetched.files.length, blocked: fetched.blocked, errors: fetched.errors, visited: fetched.pages.map((p) => p.url), fileUrls: fetched.files.map((f) => f.url) });
    if (!fetched.pages.length) {
      r.status = fetched.blocked.length ? 'blocked' : 'unreachable';
    } else if (!force && prev && prev.hash === fetched.hash && prev.result) {
      // 前回から内容が変わっていなければ、前回の抽出結果をそのまま使う
      r.status = 'unchanged';
      r.result = prev.result;
    } else {
      const model = company.crawl && company.crawl.strong ? CONFIG.strongModel : CONFIG.model;
      r.result = await extract(company, fetched, { today, model });
      fs.writeFileSync(statePath, JSON.stringify({ hash: fetched.hash, checkedAt: today, result: r.result }, null, 2));
    }
  } catch (e) {
    r.status = 'error';
    r.errors.push(String(e.message || e));
  }
  r.ms = Date.now() - started;
  results.push(r);
  const n = r.result ? r.result.events.length : 0;
  console.log(`[${r.status}] ${company.name}: ページ${r.pages} ファイル${r.files} 締切候補${n}件 (${Math.round(r.ms / 1000)}秒)`);
}
await browser.close();

const out = path.join(OUT_DIR, `shard-${only ? 'only' : shard}.json`);
fs.writeFileSync(out, JSON.stringify({ today, results }, null, 2));
console.log(`書き出し: ${out}`);
