import { randomUUID } from 'node:crypto';
import { call, fail, why } from './_lib.js';

// An English line in, a clip of the avatar signing it out.
export default async function handler(req, res) {
  if (req.method !== 'POST') return fail(res, 405, 'POST only.');
  const text = String(req.body?.text || '').replace(/\s+/g, ' ').trim();
  if (!text) return fail(res, 400, 'Write a line first.');
  if (text.length > 120) return fail(res, 400, 'Keep it under 120 letters.');
  try {
    const r = await call('/sign/generations', {
      method: 'POST',
      headers: { 'Idempotency-Key': randomUUID() },
      body: JSON.stringify({ model: process.env.SLG_MODEL || 'slg.3.md', input: { text } }),
    });
    if (!r.ok) return fail(res, r.status, why(r));
    res.status(202).json({ id: r.body.id, status: r.body.status });
  } catch {
    fail(res, 504, 'Sign-Speak did not answer.');
  }
}
