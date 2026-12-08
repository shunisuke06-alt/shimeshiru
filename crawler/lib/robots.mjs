// robots.txt を確認し、巡回が禁止されているURLは開かない
const cache = new Map();

function parse(txt) {
  // User-agent: * と ShimeshiruBot 向けのルールだけを使う
  const groups = [];
  let cur = null;
  for (const raw of txt.split(/\r?\n/)) {
    const line = raw.replace(/#.*/, '').trim();
    if (!line) continue;
    const [k, ...rest] = line.split(':');
    const key = k.trim().toLowerCase();
    const val = rest.join(':').trim();
    if (key === 'user-agent') {
      if (!cur || cur.rules.length) groups.push((cur = { agents: [], rules: [] }));
      cur.agents.push(val.toLowerCase());
    } else if (cur && (key === 'disallow' || key === 'allow')) {
      cur.rules.push({ allow: key === 'allow', path: val });
    }
  }
  const mine = groups.filter((g) => g.agents.some((a) => a.includes('shimeshirubot')));
  const any = groups.filter((g) => g.agents.includes('*'));
  return (mine.length ? mine : any).flatMap((g) => g.rules);
}

function match(rulePath, p) {
  if (!rulePath) return false;
  const re = new RegExp('^' + rulePath.split('*').map((s) => s.replace(/[.+?^${}()|[\]\\]/g, '\\$&')).join('.*').replace(/\\\$$/, '$'));
  return re.test(p);
}

export async function allowed(url, userAgent) {
  const u = new URL(url);
  const key = u.origin;
  if (!cache.has(key)) {
    let rules = [];
    try {
      const res = await fetch(`${key}/robots.txt`, { headers: { 'user-agent': userAgent }, signal: AbortSignal.timeout(10000) });
      if (res.ok) rules = parse(await res.text());
    } catch {
      rules = [];
    }
    cache.set(key, rules);
  }
  const rules = cache.get(key);
  const p = u.pathname + u.search;
  // 一番長く一致したルールを採用する（Googleと同じ解釈）
  let best = null;
  for (const r of rules) {
    if (match(r.path, p) && (!best || r.path.length > best.path.length)) best = r;
  }
  return !best || best.allow || best.path === '';
}
