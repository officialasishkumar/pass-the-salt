import { call, fail, why } from './_lib.js';

const KINDS = { read: '/sign/translations/', sign: '/sign/generations/' };

export default async function handler(req, res) {
  const { kind, id } = req.query;
  if (!Object.hasOwn(KINDS, String(kind)) || !/^[a-z0-9]{2,12}_[A-Za-z0-9_-]{6,80}$/.test(String(id))) return fail(res, 400, 'Unknown job.');
  try {
    const r = await call(KINDS[kind] + id);
    if (!r.ok) return fail(res, r.status, why(r));
    const j = r.body;
    const out = j.output || {};
    res.setHeader('Cache-Control', 'no-store');
    res.status(200).json({
      status: j.status,
      model: j.model,
      text: j.text ?? null,
      segments: j.segments ?? null,
      url: out.url || out.download_url || null,
      error: j.error?.message || null,
    });
  } catch {
    fail(res, 504, 'Sign-Speak did not answer.');
  }
}
