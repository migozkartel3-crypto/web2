const crypto = require('crypto');
const OWNER = 'migozkartel3-crypto';
const REPO = 'web2';
const BRANCH = 'main';
const COOKIE = 'bg_admin';
const SESSION_SECONDS = 12 * 60 * 60;
const attempts = new Map();

function json(res, status, value) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(value));
}
function secretReady() {
  return typeof process.env.ADMIN_SESSION_SECRET === 'string' && process.env.ADMIN_SESSION_SECRET.length >= 32;
}
function signature(payload) {
  return crypto.createHmac('sha256', process.env.ADMIN_SESSION_SECRET || '').update(payload).digest('base64url');
}
function makeCookie(value, maxAge) {
  return COOKIE + '=' + value + '; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=' + maxAge;
}
function issue(username) {
  const payload = Buffer.from(JSON.stringify({ username, exp: Math.floor(Date.now() / 1000) + SESSION_SECONDS })).toString('base64url');
  return payload + '.' + signature(payload);
}
function validSession(req) {
  if (!secretReady()) return false;
  const cookie = String(req.headers.cookie || '').split(';').map(x => x.trim()).find(x => x.startsWith(COOKIE + '='));
  if (!cookie) return false;
  const parts = cookie.slice(COOKIE.length + 1).split('.');
  if (parts.length !== 2) return false;
  const [payload, supplied] = parts;
  const expected = signature(payload);
  const a = Buffer.from(supplied), b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return false;
  try {
    const s = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    return !!s.username && Number.isFinite(s.exp) && s.exp > Date.now() / 1000;
  } catch { return false; }
}
function sameOrigin(req) {
  const origin = req.headers.origin;
  const host = String(req.headers['x-forwarded-host'] || req.headers.host || '').split(',')[0].trim();
  if (!origin || !host) return false;
  try { return new URL(origin).host === host; } catch { return false; }
}
function body(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  try { return JSON.parse(String(req.body || '')); } catch { return null; }
}
function sameSecret(a, b) {
  const x = crypto.createHash('sha256').update(String(a)).digest();
  const y = crypto.createHash('sha256').update(String(b)).digest();
  return crypto.timingSafeEqual(x, y);
}
function ipKey(req) { return String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || 'unknown').split(',')[0].trim(); }

module.exports = async function handler(req, res) {
  // Parse the actual URL path. On Vercel's catch-all API function, the generated query key is not consistently populated for static projects.
  const pathname = new URL(String(req.url || '/'), 'https://vercel.invalid').pathname;
  const path = pathname.replace(/^\/api\/admin\/?/, '').split('/').filter(Boolean);
  res.setHeader('Cache-Control', 'no-store');
  if (!secretReady()) return json(res, 503, { error: 'Admin sign-in is not configured in Vercel yet.' });

  if (path.length === 1 && path[0] === 'login') {
    if (req.method !== 'POST') return json(res, 405, { error: 'Method not allowed.' });
    if (!sameOrigin(req)) return json(res, 403, { error: 'Request origin was not accepted.' });
    const ip = ipKey(req), now = Date.now(), state = attempts.get(ip);
    if (state && state.until > now && state.count >= 10) return json(res, 429, { error: 'Too many sign-in attempts. Try again in 15 minutes.' });
    const data = body(req) || {};
    const expectedUser = process.env.ADMIN_USERNAME || '';
    const expectedPass = process.env.ADMIN_PASSWORD || '';
    if (!expectedUser || expectedPass.length < 16 || !process.env.GITHUB_TOKEN) return json(res, 503, { error: 'Admin sign-in is not fully configured in Vercel yet.' });
    const ok = sameSecret(data.username || '', expectedUser) && sameSecret(data.password || '', expectedPass);
    if (!ok) {
      const next = !state || state.until <= now ? { count: 1, until: now + 15 * 60 * 1000 } : { count: state.count + 1, until: state.until };
      attempts.set(ip, next);
      return json(res, 401, { error: 'Sign-in failed. Check your username and password.' });
    }
    attempts.delete(ip);
    res.setHeader('Set-Cookie', makeCookie(issue(expectedUser), SESSION_SECONDS));
    return json(res, 200, { ok: true });
  }

  if (path.length === 1 && path[0] === 'session') {
    if (req.method !== 'GET') return json(res, 405, { error: 'Method not allowed.' });
    return validSession(req) ? json(res, 200, { ok: true }) : json(res, 401, { error: 'Please sign in.' });
  }

  if (path.length === 1 && path[0] === 'logout') {
    if (req.method !== 'POST') return json(res, 405, { error: 'Method not allowed.' });
    if (!sameOrigin(req)) return json(res, 403, { error: 'Request origin was not accepted.' });
    res.setHeader('Set-Cookie', makeCookie('', 0));
    return json(res, 200, { ok: true });
  }

  if (path[0] !== 'github' || path[1] !== 'repos' || path[2] !== OWNER || path[3] !== REPO) return json(res, 404, { error: 'Not found.' });
  if (!validSession(req)) return json(res, 401, { error: 'Your admin session has expired. Sign in again.' });
  if (!process.env.GITHUB_TOKEN) return json(res, 503, { error: 'The private GitHub token is not configured in Vercel yet.' });
  if (!['GET', 'PUT'].includes(req.method)) return json(res, 405, { error: 'Method not allowed.' });
  if (req.method === 'PUT' && !sameOrigin(req)) return json(res, 403, { error: 'Request origin was not accepted.' });

  let githubPath = '/repos/' + OWNER + '/' + REPO;
  if (path.length > 4) {
    if (path[4] !== 'contents' || path.length < 6) return json(res, 404, { error: 'Not found.' });
    const fileParts = path.slice(5);
    if (fileParts.some(p => !p || p === '.' || p === '..' || p.includes(String.fromCharCode(92)) || p.includes(String.fromCharCode(0)))) return json(res, 400, { error: 'Invalid file path.' });
    githubPath += '/contents/' + fileParts.map(encodeURIComponent).join('/');
  } else if (req.method !== 'GET') return json(res, 405, { error: 'Method not allowed.' });

  const url = new URL('https://api.github.com' + githubPath);
  if (req.method === 'GET' && path.length > 4 && typeof req.query.ref === 'string') url.searchParams.set('ref', req.query.ref);
  let payload;
  if (req.method === 'PUT') {
    payload = body(req);
    if (!payload || typeof payload.message !== 'string' || typeof payload.content !== 'string' || payload.branch !== BRANCH || (payload.sha != null && typeof payload.sha !== 'string')) return json(res, 400, { error: 'Invalid website update.' });
    if (JSON.stringify(payload).length > 4 * 1024 * 1024) return json(res, 413, { error: 'The website update is too large.' });
  }
  try {
    const upstream = await fetch(url, {
      method: req.method,
      headers: { Authorization: 'Bearer ' + process.env.GITHUB_TOKEN, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28', ...(payload ? { 'Content-Type': 'application/json' } : {}) },
      ...(payload ? { body: JSON.stringify(payload) } : {})
    });
    const text = await upstream.text();
    let result;
    try { result = JSON.parse(text); } catch { result = { error: 'GitHub returned an unreadable response.' }; }
    if (!upstream.ok) return json(res, upstream.status, { error: result.message || 'GitHub could not update the website.' });
    return json(res, 200, result);
  } catch {
    return json(res, 502, { error: 'Could not reach GitHub. Try again.' });
  }
};
