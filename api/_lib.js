const BASE = 'https://api.sign-speak.com/v1';

export async function call(path, init = {}) {
  const key = (process.env.SIGN_SPEAK_API_KEY || '').trim();
  if (!key) return { ok: false, status: 503, body: { error: { message: 'The server has no API key yet.' } } };
  const r = await fetch(BASE + path, {
    ...init,
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json', ...(init.headers || {}) },
    signal: AbortSignal.timeout(25000),
  });
  const body = await r.json().catch(() => ({}));
  return { ok: r.ok, status: r.status, body };
}

export function fail(res, status, message) {
  res.status(status).json({ error: message });
}

export const why = (r) => r.body?.error?.message || `Sign-Speak answered ${r.status}.`;
