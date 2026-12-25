# The English, Explained | G10 B2 Study Hub

A calm, light-theme Grade 10 B2 English study app with sky-and-cloud scroll fades, 3-step contextual vocabulary, conversation-first grammar, instant-grading practice, writing frames, novel revision, and multi-key BYOK audio powered by Google AI Studio TTS.

## Quick Start

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Editing Curriculum Content

All curriculum content lives in plain, easy-to-edit JSON files inside `data/`:

- `data/vocab.json`: words, POS, unit/source tags, meanings, keywords, B2 dialogue, B1 dialogue
- `data/grammar.json`: dialogue-first grammar notes, comparison tables, common errors
- `data/practice.json`: MCQs with instant explanations
- `data/writing.json`: paragraph, essay, blog, and STAR interview outlines
- `data/literature.json`: *The Old Man and the Sea* & *Treasure Island* summaries, themes, Q&A

After editing any file, run:

```bash
npm run validate-data
```

## Audio Keys (BYOK, Up to 10 Keys)

Click **Audio Keys** in the top-right bar to paste up to 10 Google AI Studio API keys.
- Keys are saved **only in your browser's `localStorage`**.
- Requests go directly from your browser to Google's TTS API with automatic failover across keys.
- Zero API keys are ever committed to GitHub or stored on a server.
- Without a key, audio cleanly falls back to your browser's built-in speech voice.

## Security & GitHub / Vercel Deployment

- **Read-only live site:** There is no public write endpoint, CMS, or admin panel, so colleagues cannot alter your curriculum.
- **Security headers:** Configured in `next.config.ts` (`Content-Security-Policy`, `Strict-Transport-Security`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`).
- **GitHub protection:** Enable **2FA** on GitHub and Vercel, turn on **Branch Protection** for `main`, and keep `.env.local` out of Git (already in `.gitignore`).
- **Deploy:** Push to GitHub, import the repo into Vercel, and deploy.
