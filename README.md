# Pass the Salt

Many Deaf people sit at family dinners where nobody signs, and get told "I'll tell you later".
This teaches the hearing people at that table the first six lines.

**Play:** https://pass-the-salt-two.vercel.app

1. Pick a dish. An avatar signs its line.
2. Sign it back to your camera.
3. IRIS 5 reads you and shows what a signer would have read.
4. If the key words came through, the dish crosses the table.

An empty plate takes any sentence you type. Its clip is read back first, and the badge says if the avatar signed it unclearly.

That check exists because the avatar's first salt clip was read as "Can you pass the train?" (`evidence/round-trip.json`).
It is still on the salt dish as "Unclear sample".

## Sign-Speak API

| What | Endpoint | Model |
|---|---|---|
| Read the player's signing | `POST /v1/sign/translations` | `iris.5.glance` |
| Make the clips and "Your own line" | `POST /v1/sign/generations` | `slg.3.md` |

- `api/read.js`, `api/sign.js` and `api/job.js` call the API. The key stays on the server.
- The model only reads. Plain code in `public/index.html` (`judge`) compares key words: half or more, including the line's main word, and the dish moves.
- The sample buttons send the avatar's clip through the same path, for people without a camera. It is labelled on screen.
- The recording goes to Sign-Speak to be read. This site keeps no copy.

## Limits

- No fluent signer has reviewed the clips or the pass rule yet.
- The avatar's signing is machine-made. Learn from Deaf teachers too.
- A pass means the key words were read. It does not grade your signing.

## Run it

```bash
echo "SIGN_SPEAK_API_KEY=..." > .env.local
npx vercel dev
node tools/check_live.mjs http://localhost:3000   # reads all six clips
```

`evidence/live-check.json` holds the last run against the live site.
