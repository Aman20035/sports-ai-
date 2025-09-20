# AI Website Builder 🚀

Generate a complete, responsive, and fully editable website from a plain‑English prompt. Text elements are clickable and editable, styles are modern (Tailwind), and you can download the generated HTML.

## Tech stack

- Next.js 14 (React 18, TypeScript)
- Tailwind CSS
- Zustand, Framer Motion, Lucide Icons
- Groq for AI (or offline smart‑template fallback)

## Requirements

- Node.js ≥ 18.18.0 (or ≥ 20)
- npm ≥ 9

Groq (optional, fallback still works):
- `GROQ_API_KEY` from `https://console.groq.com`

## One‑liner setup on another PC

Replace `<REPO_URL>` with your repo and `<YOUR_GROQ_KEY>` with your key (or leave empty to use fallback).

### Windows PowerShell
```powershell
git clone <REPO_URL>; cd buildit\buildit; npm install; Set-Content -Path .env.local -Value "GROQ_API_KEY=<YOUR_GROQ_KEY>`nGROQ_MODEL=llama-3.1-8b-instant`nAI_TEMP=0.6`nAI_MAX_TOKENS=3000" -Encoding UTF8; npm run dev
```

### macOS/Linux (bash/zsh)
```bash
git clone <REPO_URL> && cd buildit/buildit && npm install && printf "GROQ_API_KEY=<YOUR_GROQ_KEY>\nGROQ_MODEL=llama-3.1-8b-instant\nAI_TEMP=0.6\nAI_MAX_TOKENS=3000\n" > .env.local && npm run dev
```

Open http://localhost:3000, click “Get Started”, go to the Builder, enter a prompt, and Generate.

## Environment variables (.env.local)

```
GROQ_API_KEY=your_groq_key_here   # optional; fallback works without it
GROQ_MODEL=llama-3.1-8b-instant   # default model used by the API
AI_TEMP=0.6                       # sampling temperature
AI_MAX_TOKENS=3000                # output length cap
```

Notes:
- If the key is missing, the API returns a full high‑quality smart template (no 500s).
- You can also set `NEXT_PUBLIC_GROQ_API_KEY`; the API checks both.

## Scripts

```bash
npm run dev     # start dev server
npm run build   # build for production
npm start       # start production server
```

## How generation works

1. `/api/ai/generate-website` calls Groq (model defaults to `llama-3.1-8b-instant`).
2. The response is sanitized: markdown fences removed, fragments wrapped into a full HTML doc, Tailwind injected if missing.
3. If sections are sparse, a hero + features scaffold is added.
4. Text tags get `data-editable="text"` and unique `data-id`s; a small script enables on‑click editing and posts updates to the parent preview.
5. Without a key, an offline smart template is returned so the preview always works.

## Troubleshooting

- “Groq API key not found”: add `GROQ_API_KEY` to `.env.local`, then restart `npm run dev`.
- Blank preview/backticks: hard‑refresh and Generate again (the sanitizer fixes this).
- Node version error: use Node 18.18+ or 20+.