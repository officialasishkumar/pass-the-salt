// Sends the six table clips through the live site, as the "sample signer" button does,
// and applies the same rule as the page. Run: node tools/check_live.mjs <site>
import { readFileSync, writeFileSync } from 'node:fs';
const site = process.argv[2];
const html = readFileSync(new URL('../public/index.html', import.meta.url), 'utf8');
const rule = html.slice(html.indexOf('const STOP ='), html.indexOf('window.judge'));
const judge = new Function(rule + ';return judge')();
const lines = { salt:'Can you pass the salt?', day:'How was your day?', funny:'I will tell you why we are laughing.', more:'Do you want more food?', help:'Do you need help?', love:'I love you.' };
const must = { salt:'salt', day:'day', funny:'laughing', more:'food', help:'help', love:'love' };
const post = (b) => fetch(site + '/api/read', { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(b) }).then((r) => r.json());
const out = await Promise.all(Object.entries(lines).map(async ([id, line]) => {
  const t = Date.now();
  const j = await post({ data: readFileSync(new URL(`../public/clips/${id}.mp4`, import.meta.url)).toString('base64'), mime_type:'video/mp4' });
  if (!j.id) return { id, line, error: j.error };
  for (;;) {
    const r = await fetch(`${site}/api/job?kind=read&id=${j.id}`).then((r) => r.json());
    if (r.status === 'completed') return { id, line, read: r.text, model: r.model, seconds: (Date.now() - t) / 1000, ...judge(line, r.text, must[id]) };
    if (r.status === 'failed' || r.error) return { id, line, error: r.error };
    await new Promise((s) => setTimeout(s, 900));
  }
}));
console.log(JSON.stringify(out, null, 1));
writeFileSync(new URL('../evidence/live-check.json', import.meta.url), JSON.stringify({ site, at: new Date().toISOString(), out }, null, 1));
