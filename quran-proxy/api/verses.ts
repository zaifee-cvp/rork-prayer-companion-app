/**
 * Quran Foundation content proxy for Prayer Companion (Vercel serverless function).
 *
 * The app calls  GET {EXPO_PUBLIC_QURAN_API_BASE}/verses/by_chapter/:n?translations=..&fields=..
 * exactly as it calls the public Quran.com API today. This function adds the
 * Quran Foundation OAuth2 client-credentials token server-side, so the client
 * secret never ships in the app.
 *
 * Env (set in Vercel, never in the app):
 *   QF_CLIENT_ID, QF_CLIENT_SECRET   from the Quran Foundation Developer Console
 *   QF_AUTH_URL     default https://oauth2.quran.foundation     (verify in the console)
 *   QF_API_BASE     default https://apis.quran.foundation/content/api/v4
 */
let token: { value: string; expires: number } | null = null;

async function getToken(): Promise<string> {
  if (token && token.expires > Date.now() + 60_000) return token.value;
  const auth = (process.env.QF_AUTH_URL || 'https://oauth2.quran.foundation').replace(/\/$/, '');
  const basic = Buffer.from(`${process.env.QF_CLIENT_ID}:${process.env.QF_CLIENT_SECRET}`).toString('base64');
  const res = await fetch(`${auth}/oauth2/token`, {
    method: 'POST',
    headers: { Authorization: `Basic ${basic}`, 'Content-Type': 'application/x-www-form-urlencoded' },
    body: 'grant_type=client_credentials&scope=content',
  });
  if (!res.ok) throw new Error(`token ${res.status}`);
  const data = (await res.json()) as { access_token: string; expires_in: number };
  token = { value: data.access_token, expires: Date.now() + data.expires_in * 1000 };
  return token.value;
}

const ALLOWED = new Set(['translations', 'fields', 'per_page', 'language', 'words', 'word_fields', 'page']);

export default async function handler(req: any, res: any) {
  const chapter = Number(req.query.chapter);
  if (!Number.isInteger(chapter) || chapter < 1 || chapter > 114) {
    res.status(400).json({ error: 'chapter must be 1-114' });
    return;
  }
  const qs = new URLSearchParams();
  for (const [k, v] of Object.entries(req.query)) if (ALLOWED.has(k) && typeof v === 'string') qs.set(k, v);
  try {
    const base = (process.env.QF_API_BASE || 'https://apis.quran.foundation/content/api/v4').replace(/\/$/, '');
    const upstream = await fetch(`${base}/verses/by_chapter/${chapter}?${qs}`, {
      headers: { 'x-auth-token': await getToken(), 'x-client-id': String(process.env.QF_CLIENT_ID) },
    });
    const body = await upstream.text();
    // Quran Foundation terms: content may be cached for at most 1 week.
    res.setHeader('Cache-Control', upstream.ok ? 'public, s-maxage=86400, max-age=3600' : 'no-store');
    res.setHeader('Content-Type', 'application/json');
    res.status(upstream.status).send(body);
  } catch {
    res.status(502).json({ error: 'upstream unavailable' });
  }
}
