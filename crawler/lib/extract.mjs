// 集めたページ・PDF・画像をClaudeに読ませ、28卒の締切だけを取り出す
import { CONFIG } from './config.mjs';

const IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/gif', 'image/webp']);

function buildPrompt(company, pages, today) {
  const body = [];
  let used = 0;
  for (const p of pages) {
    const chunk = `### ページ: ${p.title}\nURL: ${p.url}\n\n${p.text}`;
    if (used + chunk.length > CONFIG.maxTextChars) {
      body.push(chunk.slice(0, Math.max(0, CONFIG.maxTextChars - used)));
      break;
    }
    body.push(chunk);
    used += chunk.length;
  }
  return `あなたは新卒採用の締切情報を正確に記録する担当者です。
以下は「${company.name}」の公式新卒採用ページから集めた本文です（PDF・画像が添付されている場合はそれも読んでください）。
今日は ${today}（日本時間）です。

## やること
${CONFIG.gradYear}年卒（28卒、${CONFIG.gradYear}年3月〜9月卒業予定の学生）が応募できる、インターン・本選考・イベントの「応募締切」を抜き出してください。

## 守るルール
- ページに明記されている日付だけを使う。推測で日付を作らない。
- 27卒（2027年卒）向けや、年度が判断できない古い情報は含めない。曜日が書かれていれば、その年の曜日と一致するか確かめ、一致しなければ含めない。
- 年が省略されている日付は、前後の文脈（28卒向けの募集であること、今日の日付）から年を決める。決められなければ含めない。
- 時刻が書かれていなければ 23:59 とし、"timeStated": false にする。「正午」は 12:00。
- 受付開始日が書かれていれば opens に入れる。なければ null。
- kind は「インターン」「本選考」「イベント」のいずれか。
- source は、その締切が書かれていたページまたはPDF・画像のURLをそのまま入れる。
- 締切が1つも見つからなければ events は空配列にする。
- summary には、締切日時の有無にかかわらず、28卒向けの募集状況を日本語1〜2文でまとめる（例：「冬季インターンのエントリーを受け付けている。締切はマイページで案内」）。

## 出力
次のJSONだけを出力する。前置きや説明は書かない。
{"events":[{"kind":"インターン","title":"プログラム名","opens":"YYYY-MM-DDTHH:MM"|null,"deadline":"YYYY-MM-DDTHH:MM","timeStated":true,"source":"URL","evidence":"根拠となる原文（40字以内）"}],"summary":"…"}

## 本文
${body.join('\n\n')}`;
}

export async function extract(company, fetched, { today, model = CONFIG.model, apiKey = process.env.ANTHROPIC_API_KEY } = {}) {
  if (process.env.MOCK_LLM) return mockExtract(company, fetched);
  if (!apiKey) throw new Error('ANTHROPIC_API_KEY が設定されていません');

  const content = [];
  for (const f of fetched.files) {
    if (f.kind === 'pdf') {
      content.push({ type: 'document', source: { type: 'base64', media_type: 'application/pdf', data: f.data }, title: f.url });
    } else if (IMAGE_TYPES.has(f.mediaType)) {
      content.push({ type: 'text', text: `次の画像の出典URL: ${f.url}` });
      content.push({ type: 'image', source: { type: 'base64', media_type: f.mediaType, data: f.data } });
    }
  }
  content.push({ type: 'text', text: buildPrompt(company, fetched.pages, today) });

  let lastErr;
  for (let attempt = 0; attempt < 3; attempt++) {
    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-api-key': apiKey, 'anthropic-version': '2023-06-01' },
      body: JSON.stringify({ model, max_tokens: 2000, messages: [{ role: 'user', content }] }),
    });
    if (res.status === 429 || res.status >= 500) {
      lastErr = new Error(`Claude API ${res.status}`);
      await new Promise((r) => setTimeout(r, 5000 * (attempt + 1)));
      continue;
    }
    const json = await res.json();
    if (!res.ok) throw new Error(`Claude API ${res.status}: ${JSON.stringify(json).slice(0, 300)}`);
    const text = (json.content || []).filter((b) => b.type === 'text').map((b) => b.text).join('');
    const m = text.match(/\{[\s\S]*\}/);
    if (!m) throw new Error('Claudeの応答にJSONがありません');
    const out = JSON.parse(m[0]);
    return { ...out, usage: json.usage, model };
  }
  throw lastErr;
}

// APIキーなしで動作確認するための簡易抽出（テスト専用）
function mockExtract(company, fetched) {
  const events = [];
  const re = /(\d{4})年(\d{1,2})月(\d{1,2})日[^\n]{0,20}?(\d{1,2}):(\d{2})?[^\n]{0,10}締切/;
  for (const p of fetched.pages) {
    for (const line of p.text.split('\n')) {
      const m = line.match(re);
      if (m && /28卒|2028/.test(p.text)) {
        const [, y, mo, d, h = '23', mi = '59'] = m;
        events.push({ kind: 'インターン', title: line.replace(re, '').trim().slice(0, 40) || 'インターン', opens: null, deadline: `${y}-${mo.padStart(2, '0')}-${d.padStart(2, '0')}T${h.padStart(2, '0')}:${mi}`, timeStated: true, source: p.url, evidence: line.slice(0, 40) });
      }
    }
  }
  return { events, summary: events.length ? '28卒向けの締切が公式ページに掲載されている。' : '公式ページに28卒の締切日時の記載はない。', usage: null, model: 'mock' };
}
