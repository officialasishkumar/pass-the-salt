# Pass the Salt: state

- Sign-Speak IRIS 5 Hackathon, closes 1 Jan 2027 10:29 IST. Solo entry (Asish).
- Live: https://pass-the-salt-two.vercel.app (Vercel; Cloudflare was not signed in on 1 Jan).
- Repo: https://github.com/officialasishkumar/pass-the-salt (public).
- Deploys: push to `main` (Vercel Git integration).
- Tested live 1 Jan 10:14 IST: all six clips, both salt samples, own line with read-back, camera path in headless Chrome fed the help clip as its camera (read "Do you need help?", passed). Not tested with a real person signing.
- Key: `.env.local` and the Vercel production secret `SIGN_SPEAK_API_KEY`. Never in git.
- Must stay up through 5 Jan 2027.
