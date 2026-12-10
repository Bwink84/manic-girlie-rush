// Manic Girlie Rush feedback relay (Cloudflare Worker).
// The game POSTs {text, at, day, loc}; this appends it to feedback.txt in a PRIVATE feedback repo.
// No IPs or device info are written. The IP is only held briefly in memory for the spam limit.
// Secrets/vars (set in the Cloudflare dashboard, never in the game):
//   GH_TOKEN  - fine-grained GitHub token, this repo only, "Contents: Read and write"
//   GH_REPO   - a PRIVATE repo, e.g. bwink84/manic-girlie-rush-feedback
//   GH_FILE   - optional, defaults to feedback.txt
const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type' };
const recent = new Map(); // per-instance soft rate limit: ip -> [timestamps]

export default {
  async fetch(req, env) {
    if (req.method === 'OPTIONS') return new Response(null, { headers: CORS });
    if (req.method !== 'POST') return new Response('POST only', { status: 405, headers: CORS });
    const ip = req.headers.get('CF-Connecting-IP') || '?', now = Date.now();
    const hits = (recent.get(ip) || []).filter(t => now - t < 3600e3);
    if (hits.length >= 5) return new Response('Slow down', { status: 429, headers: CORS });
    let m;
    try { m = JSON.parse((await req.text()).slice(0, 8000)); } catch { return new Response('Bad JSON', { status: 400, headers: CORS }); }
    const clean = (v, n) => String(v ?? '').replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g, '').slice(0, n);
    const text = clean(m.text, 1000).trim();
    if (!text) return new Response('Empty', { status: 400, headers: CORS });
    hits.push(now); recent.set(ip, hits);
    const when = new Date(Number(m.at) || now).toISOString().replace('T', ' ').slice(0, 16) + ' UTC';
    const entry = `---------------------------------------\n${when} | day ${clean(m.day, 6)} | ${clean(m.loc, 12) || '-'}\n${text}\n\n`;
    const file = env.GH_FILE || 'feedback.txt';
    const api = `https://api.github.com/repos/${env.GH_REPO}/contents/${file}`;
    const H = { Authorization: `Bearer ${env.GH_TOKEN}`, Accept: 'application/vnd.github+json', 'User-Agent': 'mgr-feedback-relay' };
    for (let tries = 0; tries < 4; tries++) {
      const cur = await fetch(api, { headers: H });
      let sha, old = 'MANIC GIRLIE RUSH - PLAYER FEEDBACK\n\n';
      if (cur.ok) { const j = await cur.json(); sha = j.sha; old = decodeURIComponent(escape(atob(j.content.replace(/\n/g, '')))); }
      else if (cur.status !== 404) return new Response('GitHub read failed', { status: 502, headers: CORS });
      const body = { message: 'Player feedback [skip ci]', content: btoa(unescape(encodeURIComponent(old + entry))), ...(sha ? { sha } : {}) };
      const put = await fetch(api, { method: 'PUT', headers: H, body: JSON.stringify(body) });
      if (put.ok) return new Response('ok', { headers: CORS });
      if (put.status !== 409 && put.status !== 422) return new Response('GitHub write failed', { status: 502, headers: CORS });
    }
    return new Response('Busy, try again', { status: 503, headers: CORS });
  }
};
