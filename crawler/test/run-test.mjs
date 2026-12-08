// 外部サイトを使わずに巡回〜反映の流れを確かめるテスト
// 架空企業のサイトを手元で立ち上げ、APIキーなしの簡易抽出（MOCK_LLM）で動かす
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const pages = {
  '/robots.txt': 'User-agent: *\nDisallow: /private/\n',
  '/recruit/': `<html><head><title>テスト商事 新卒採用</title></head><body>
    <h1>新卒採用</h1>
    <a href="/recruit/internship/">28卒向けインターンシップ</a>
    <a href="/private/secret.html">社内向け（巡回禁止）</a>
    <a href="https://job.mynavi.jp/28/">マイナビ</a>
    <a href="/mypage/login">マイページ</a>
    <a href="/company/">会社概要</a></body></html>`,
  '/recruit/internship/': `<html><head><title>インターンシップ</title></head><body>
    <h2>28卒向け 冬季インターンシップ</h2>
    <p>エントリー締切：2027年1月15日 12:00 締切</p>
    <a href="/recruit/internship/detail.html">コース詳細</a></body></html>`,
  '/recruit/internship/detail.html': `<html><head><title>コース詳細</title></head><body>
    <h2>2028年卒 本選考</h2><p>エントリーシート 2027年3月1日 23:59 締切</p></body></html>`,
  '/private/secret.html': '<html><body>2027年1月1日 10:00 締切</body></html>',
  '/company/': '<html><body>会社概要</body></html>',
};
const server = http.createServer((req, res) => {
  const body = pages[req.url];
  res.writeHead(body ? 200 : 404, { 'content-type': req.url.endsWith('.txt') ? 'text/plain' : 'text/html; charset=utf-8' });
  res.end(body || 'not found');
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${server.address().port}`;

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'crawl-test-'));
const dataFile = path.join(tmp, 'companies.json');
fs.writeFileSync(dataFile, JSON.stringify({ checkedAt: '2026-12-01', gradYear: 2028, companies: [
  { rank: 1, name: 'テスト商事', slug: 'test', industry: '商社', recruitUrl: `${base}/recruit/`, site: '127.0.0.1', summary: '', events: [] },
] }, null, 2));
const env = { ...process.env, MOCK_LLM: '1', CRAWL_DATA_FILE: dataFile, CRAWL_STATE_DIR: path.join(tmp, 'state'), CRAWL_OUT_DIR: path.join(tmp, 'out') };
// 子プロセスは非同期で動かす（同期だとこのプロセスのテスト用サーバーが応答できない）
const run = async (f, args = []) => (await promisify(execFile)('node', [path.join(here, '..', f), ...args], { env, encoding: 'utf8' })).stdout;

let ok = true;
const check = (cond, msg) => { console.log(`${cond ? 'OK ' : 'NG '} ${msg}`); if (!cond) ok = false; };

const log1 = await run('crawl.mjs', ['--shard', '0', '--of', '1']);
const shard = JSON.parse(fs.readFileSync(path.join(tmp, 'out', 'shard-0.json'), 'utf8')).results[0];
check(shard.status === 'ok', `1回目の巡回が成功（${shard.status}）`);
check(shard.visited.some((u) => u.endsWith('/detail.html')), '2階層目のコース詳細までたどれた');
check(!shard.visited.some((u) => u.includes('/private/')), 'robots.txtで禁止されたページは開いていない');
check(!shard.visited.some((u) => /mypage|mynavi/.test(u)), 'マイページ・就活サイトは開いていない');
await run('merge.mjs');
const merged = JSON.parse(fs.readFileSync(dataFile, 'utf8')).companies[0];
check(merged.events.length === 2, `締切2件を反映（${merged.events.map((e) => e.deadline).join(', ')}）`);
check(fs.readFileSync(path.join(tmp, 'out', 'report.md'), 'utf8').includes('追加される締切（2件）'), 'レポートに追加分が載る');

fs.rmSync(path.join(tmp, 'out'), { recursive: true });
await run('crawl.mjs', ['--shard', '0', '--of', '1']);
const second = JSON.parse(fs.readFileSync(path.join(tmp, 'out', 'shard-0.json'), 'utf8')).results[0];
check(second.status === 'unchanged', `2回目は内容が同じなので抽出を省略（${second.status}）`);
await run('merge.mjs');
check(JSON.parse(fs.readFileSync(dataFile, 'utf8')).companies[0].events.length === 2, '2回目で締切が重複しない');

server.close();
console.log(log1.trim());
console.log(ok ? '\nすべて成功' : '\n失敗あり');
process.exit(ok ? 0 : 1);
