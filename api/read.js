import { randomUUID } from 'node:crypto';
import { call, fail, why } from './_lib.js';

export const config = { api: { bodyParser: { sizeLimit: '4mb' } } };

// A short clip in, a translation job out. IRIS 5 reads the signing.
export default async function handler(req, res) {
  if (req.method !== 'POST') return fail(res, 405, 'POST only.');
  let { data, mime_type } = req.body || {};
  const { generation_id } = req.body || {};
  if (generation_id !== undefined) {
    // "Your own line", sample signer: fetch the clip we generated, then read it like any other.
    if (!/^[a-z0-9]{2,12}_[A-Za-z0-9_-]{6,80}$/.test(String(generation_id))) return fail(res, 400, 'Unknown clip.');
    try {
      const g = await call('/sign/generations/' + generation_id);
      if (!g.ok) return fail(res, g.status, why(g));
      const clip = await fetch(g.body.output?.url || g.body.output?.download_url, { signal: AbortSignal.timeout(20000) });
      if (!clip.ok) return fail(res, 502, 'The clip could not be fetched.');
      data = Buffer.from(await clip.arrayBuffer()).toString('base64');
      mime_type = 'video/mp4';
    } catch {
      return fail(res, 502, 'The clip could not be fetched.');
    }
  }
  const mime = String(mime_type || '').split(';')[0];
  if (!/^video\/(mp4|webm|quicktime)$/.test(mime)) return fail(res, 400, 'Send an MP4 or WebM clip.');
  if (typeof data !== 'string' || data.length < 1000) return fail(res, 400, 'The clip is empty.');
  if (generation_id === undefined && data.length > 4_000_000) return fail(res, 413, 'The clip is too long.');
  try {
    const r = await call('/sign/translations', {
      method: 'POST',
      headers: { 'Idempotency-Key': randomUUID() },
      body: JSON.stringify({ model: 'iris.5.glance', input: { data, mime_type: mime } }),
    });
    if (!r.ok) return fail(res, r.status, why(r));
    res.status(202).json({ id: r.body.id, status: r.body.status });
  } catch {
    fail(res, 504, 'Sign-Speak did not answer.');
  }
}
