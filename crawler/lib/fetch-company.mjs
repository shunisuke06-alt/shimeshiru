// 1社分の公式採用ページを開き、締切に関係するページ・PDF・画像を集める
import crypto from 'node:crypto';
import { CONFIG, IMAGE_HINT, LINK_DENY, LINK_KEYWORDS } from './config.mjs';
import { allowed } from './robots.mjs';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// 企業のドメイン内だけをたどる（採用サイトが別ドメインの場合も許可する）
function sameSite(url, hosts) {
  try {
    const h = new URL(url).hostname;
    return hosts.some((x) => h === x || h.endsWith('.' + x));
  } catch {
    return false;
  }
}

function baseDomain(host) {
  const parts = host.split('.');
  // co.jp / or.jp / ne.jp などは3つ、それ以外は2つを残す
  const keep = /\.(co|or|ne|ac|go)\.jp$/.test(host) ? 3 : 2;
  return parts.slice(-keep).join('.');
}

function scoreLink(text, href) {
  const s = `${text} ${href}`.toLowerCase();
  let score = 0;
  for (const k of LINK_KEYWORDS) if (s.includes(k.toLowerCase())) score += 1;
  if (/2028|28卒|28年卒/.test(s)) score += 3;
  if (/締切|スケジュール|schedule|募集要項|インターン|internship/i.test(s)) score += 2;
  return score;
}

export async function fetchCompany(browser, company) {
  const start = [company.recruitUrl, ...((company.crawl && company.crawl.extraUrls) || [])];
  const hosts = [...new Set(start.map((u) => baseDomain(new URL(u).hostname)).concat(company.site ? [baseDomain(company.site)] : []))];
  const ctx = await browser.newContext({ userAgent: CONFIG.userAgent, locale: 'ja-JP' });
  const page = await ctx.newPage();
  const seen = new Set();
  const queue = start.map((url) => ({ url, depth: 0, score: 99 }));
  const pages = [];
  const pdfs = new Map();
  const images = new Map();
  const blocked = [];
  const errors = [];

  while (queue.length && pages.length < CONFIG.maxPagesPerCompany) {
    queue.sort((a, b) => b.score - a.score || a.depth - b.depth);
    const { url, depth } = queue.shift();
    const norm = url.split('#')[0];
    if (seen.has(norm)) continue;
    seen.add(norm);
    if (!(await allowed(norm, CONFIG.userAgent))) {
      blocked.push(norm);
      continue;
    }
    try {
      await page.goto(norm, { waitUntil: 'domcontentloaded', timeout: CONFIG.navTimeout });
      await page.waitForTimeout(CONFIG.settleMs);
      const finalUrl = page.url();
      const data = await page.evaluate(() => {
        const text = document.body ? document.body.innerText : '';
        const links = [...document.querySelectorAll('a[href]')].map((a) => ({ text: (a.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 80), href: a.href }));
        const imgs = [...document.querySelectorAll('img[src]')].map((i) => ({ src: i.currentSrc || i.src, alt: i.alt || '', w: i.naturalWidth, h: i.naturalHeight }));
        return { title: document.title, text, links, imgs };
      });
      pages.push({ url: finalUrl, title: data.title, text: data.text.replace(/\n{3,}/g, '\n\n').trim() });

      for (const l of data.links) {
        const href = l.href.split('#')[0];
        if (!/^https?:/.test(href) || LINK_DENY.some((re) => re.test(href))) continue;
        if (/\.pdf(\?|$)/i.test(href)) {
          if (sameSite(href, hosts) && !pdfs.has(href)) pdfs.set(href, { url: href, label: l.text, score: scoreLink(l.text, href) });
          continue;
        }
        if (!sameSite(href, hosts) || depth + 1 > CONFIG.maxDepth) continue;
        const sc = scoreLink(l.text, href);
        if (sc > 0 && !seen.has(href)) queue.push({ url: href, depth: depth + 1, score: sc });
      }
      for (const im of data.imgs) {
        if (!sameSite(im.src, hosts) || images.has(im.src)) continue;
        if (IMAGE_HINT.test(`${im.alt} ${im.src}`) && im.w >= 300) images.set(im.src, { url: im.src, alt: im.alt, page: finalUrl });
      }
    } catch (e) {
      errors.push(`${norm}: ${String(e.message || e).split('\n')[0]}`);
    }
    await sleep(CONFIG.politeDelayMs);
  }
  await ctx.close();

  // PDFと画像は関係が深そうなものから上限まで取得する
  const files = [];
  const pick = async (list, kind, max, limit, type) => {
    for (const f of list.slice(0, max)) {
      try {
        if (!(await allowed(f.url, CONFIG.userAgent))) {
          blocked.push(f.url);
          continue;
        }
        const res = await fetch(f.url, { headers: { 'user-agent': CONFIG.userAgent }, signal: AbortSignal.timeout(30000) });
        if (!res.ok) continue;
        const buf = Buffer.from(await res.arrayBuffer());
        if (buf.length > limit) continue;
        const mediaType = type || res.headers.get('content-type') || 'application/octet-stream';
        files.push({ kind, url: f.url, label: f.label || f.alt || '', mediaType: mediaType.split(';')[0], data: buf.toString('base64') });
        await sleep(CONFIG.politeDelayMs);
      } catch (e) {
        errors.push(`${f.url}: ${String(e.message || e).split('\n')[0]}`);
      }
    }
  };
  await pick([...pdfs.values()].sort((a, b) => b.score - a.score), 'pdf', CONFIG.maxPdfs, CONFIG.maxPdfBytes, 'application/pdf');
  await pick([...images.values()], 'image', CONFIG.maxImages, CONFIG.maxImageBytes);

  // 前回と同じ内容ならClaudeを呼ばずに済ませるための指紋
  const hash = crypto
    .createHash('sha256')
    .update(pages.map((p) => p.url + '\n' + p.text).join('\n----\n'))
    .update(files.map((f) => f.url + f.data.length).join('|'))
    .digest('hex');

  return { pages, files, blocked, errors, hash };
}
