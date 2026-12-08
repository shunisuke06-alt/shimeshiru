// 巡回の設定。数値を変えるだけで深さ・量・コストを調整できる
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
export const ROOT = path.resolve(here, '..', '..');
export const DATA_FILE = process.env.CRAWL_DATA_FILE || path.join(ROOT, 'src', 'data', 'companies.json');
export const STATE_DIR = process.env.CRAWL_STATE_DIR || path.join(ROOT, 'crawler', 'state');
export const OUT_DIR = process.env.CRAWL_OUT_DIR || path.join(ROOT, 'crawler', 'out');

export const CONFIG = {
  // 1つの巡回ジョブが受け持つ企業数。企業が増えるとジョブ数が自動で増える
  companiesPerShard: 20,
  // 1社あたりに開くページの上限と、たどる深さ（採用トップ=0）
  maxPagesPerCompany: 12,
  maxDepth: 2,
  // 1社あたりに読ませるPDFと画像の上限
  maxPdfs: 3,
  maxImages: 3,
  maxPdfBytes: 8 * 1024 * 1024,
  maxImageBytes: 4 * 1024 * 1024,
  // Claudeに渡す本文の上限（文字数）
  maxTextChars: 60000,
  // ページ読み込みの待ち時間（ミリ秒）
  navTimeout: 30000,
  settleMs: 1500,
  // 同じサイトへのアクセス間隔（ミリ秒）。相手サーバーに負荷をかけない
  politeDelayMs: 1500,
  userAgent: 'ShimeshiruBot/1.0 (+https://shimeshiru.vercel.app/about; 28卒の締切情報を公式ページから確認しています)',
  // 抽出に使うモデル。読み違いが続く企業だけ上位モデルに切り替えられる
  model: process.env.CRAWL_MODEL || 'claude-haiku-5-5',
  strongModel: process.env.CRAWL_STRONG_MODEL || 'claude-sonnet-5-5',
  gradYear: 2028,
};

// 締切に関係しそうなリンクだけをたどる
export const LINK_KEYWORDS = [
  'インターン', 'internship', 'intern', '仕事体験', 'オープンカンパニー', 'open company',
  'イベント', 'event', 'セミナー', 'seminar', '説明会', 'workshop', 'ワークショップ',
  '募集要項', '採用情報', '新卒', 'newgrad', 'new-grad', 'graduate', 'fresh', 'shinsotsu', 'saiyo', 'recruit',
  'スケジュール', 'schedule', '日程', '選考', 'エントリー', 'entry', 'コース', 'course', 'program', 'プログラム',
  '2028', '28卒', '28年卒',
];

// たどらないリンク（マイページ・ログイン・就活サイト・SNSなど）
export const LINK_DENY = [
  /mypage|my-page|login|signin|sign-in|logout|password|register/i,
  /mynavi\.jp|rikunabi\.com|onecareer\.jp|career-tasu\.jp|gaishishukatsu\.com|unistyleinc\.com|offerbox\.jp|goodfind\.jp|openwork\.jp|en-japan\.com|doda\.jp|labbase\.jp/i,
  /twitter\.com|x\.com|instagram\.com|facebook\.com|youtube\.com|tiktok\.com|line\.me|linkedin\.com|note\.com/i,
  /privacy|cookie|sitemap|contact|inquiry|faq/i,
  /\.(zip|docx?|xlsx?|pptx?|mp4|mov)(\?|$)/i,
];

// 画像のうち、日程表らしいものだけを読む
export const IMAGE_HINT = /(schedule|スケジュール|日程|flow|フロー|calendar|カレンダー|step|選考)/i;
