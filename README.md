# Ilyantra – AI App Builder

Describe an app in plain English and watch **Gemini 3** write it live. Run it in the browser, refine it by chatting, then **export a runnable Vite project** or **share a read-only live link**.

> Next.js 16 · React 19 · Tailwind CSS 4 · MongoDB (Mongoose 9) · NextAuth v4 · `@google/genai` · Sandpack — plain JavaScript, no TypeScript.

## Features

- **Live streaming build** – the chat reply and the code arrive token by token, file by file. A Stop button cancels the model call.
- **Run in the browser** – generated apps run in an embedded [Sandpack](https://sandpack.codesandbox.io/) preview, with a code editor and file explorer you can edit by hand. Your edits are saved.
- **Refine by chatting** – follow-ups ("add dark mode") send the current files as context. The model returns small search/replace patches, or only the files that change, and they are merged server-side.
- **Export** – downloads a standalone **Vite + React + Tailwind** project (`npm install && npm run dev`).
- **Share** – one click creates a public, read-only link (`/share/<id>`) that you can switch back to private at any time.
- **Guest login** – "Try it as a guest" lets anyone use the app without signing up (can be disabled). Google sign-in is optional. A prompt typed before signing in is resumed automatically.
- **Several Gemini models** – pick a model per request from an allow-list; multiple API keys are supported with random selection and automatic failover when a key runs out of quota.
- **Mobile friendly** – Chat / App tabs on phones, file picker for the code view, scrollable preview.
- **Resilient UX** – failed generations roll the chat back and give your prompt text back; no "ghost" projects; greetings and small talk get a friendly reply without creating a project.
- **Self-repairing output** – icon imports that don't exist in `react-icons` are mapped to the closest real icon, and patches that don't match are retried with the full file.

## How it works

```
Browser                                   Next.js route handler                       Gemini
───────                                   ─────────────────────                       ──────
PromptBox ─► GlobalContext.generate ─────► POST /api/ai/generate ───────────────────► generateContentStream
   ▲            (state survives route       auth → rate limit → ownership                  │ text chunks
   │             changes, abortable)        build contents (history + current files)       ▼
   │                                                      GenerationParser  ◄──────────────┘
   └── NDJSON events: project · title · explanation · file-start/delta/end · done · error
                                            on success: merge files, save once to MongoDB
LiveBuild (streaming code)  ──►  AppSandbox (Sandpack preview/editor)  ──►  Export (JSZip → Vite project) / Share
```

The model answers in tagged blocks (`<file path="…">`) instead of JSON, so code never needs escaping and can be parsed *while it streams*.

### Project layout

```
src/
├── app/
│   ├── api/
│   │   ├── ai/generate/            streaming generation endpoint
│   │   ├── auth/[...nextauth]/     NextAuth (Google + guest)
│   │   └── project/                create · update · delete · save-files · share · get-*
│   ├── project/[projectId]/        workspace page (chat + code/preview)
│   ├── share/[projectId]/          public read-only view
│   └── page.jsx                    landing page with the prompt box
├── components/                     PromptBox · ChatView · CodeView · LiveBuild · AppSandbox · Sidebar · Header …
├── context/                        GlobalContext (generation state machine: stream, stop, rollback) and providers
├── lib/
│   ├── ai/                         models · prompts · streamParser · applyEdits · icons · intent · gemini
│   ├── auth.js                     NextAuth options (JWT carries the user id)
│   ├── exportProject.js            Sandpack files → standalone Vite project
│   ├── sandbox.js                  packages generated apps may import
│   └── rateLimit.js · dbConfig.js · apiResponse.js · apiCalls.js
└── models/                         Mongoose models (user, project)
```

## Getting started

**Requirements:** Node.js ≥ 20.19, a MongoDB database (local or [Atlas](https://www.mongodb.com/atlas)), and a [Gemini API key](https://aistudio.google.com/apikey).

```bash
git clone <your-repo-url>
cd <repo-folder>
npm install
cp .env.example .env.local      # then fill in the values (see below)
npm run dev                     # http://localhost:3000
```

### Environment variables

Copy [`.env.example`](.env.example) to `.env.local`. **Never commit `.env.local`** – it is git-ignored.

| Variable | Required | Description |
|---|---|---|
| `MONGODB_URI` | yes | MongoDB connection string |
| `NEXTAUTH_SECRET` | yes | Random secret for signing sessions – generate with `openssl rand -base64 32` |
| `NEXTAUTH_URL` | yes | Public URL of the app (`http://localhost:3000` locally, your domain in production) |
| `GEMINI_API_KEY` | yes | Gemini API key |
| `GEMINI_API_KEY_2` … `_5` | no | Extra keys (from different Google projects) – each request uses a random key and fails over when one is out of quota |
| `GEMINI_MODEL` | no | Default model id (see `src/lib/ai/models.js`); falls back to `gemini-3.8-flash` |
| `GEMINI_THINKING` | no | Reasoning effort for Gemini 3: `MINIMAL` · `LOW` · `MEDIUM` · `HIGH` |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | no | Enables "Sign in with Google". Authorised redirect URI: `<NEXTAUTH_URL>/api/auth/callback/google` |
| `ENABLE_GUEST_LOGIN` | no | `true` (default) shows the guest button; set `false` to turn anonymous usage off |
| `RATE_LIMIT_PER_HOUR` | no | Generations allowed per user per hour (default `20`) |

### Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Start the dev server |
| `npm run build` | Production build |
| `npm start` | Run the production build |
| `npm run lint` | Lint with ESLint |

## Deploying

Any host that runs Next.js works (Vercel, a Node server, Docker …):

1. Set the environment variables above in your host's settings, with `NEXTAUTH_URL` set to your real domain.
2. If you use Google sign-in, add `https://<your-domain>/api/auth/callback/google` as an authorised redirect URI.
3. Build and start: `npm run build && npm start`.

## Notes and limits

- **Long-running requests** – `/api/ai/generate` can run for minutes (`maxDuration = 300`). Choose a plan/platform that allows long-running responses.
- **Rate limiter is in memory** – use a shared store (Redis/Upstash) if you run several instances or serverless functions.
- **Preview needs internet** – Sandpack downloads its bundler and npm packages from CodeSandbox's CDN.
- **Packages in generated apps** – generated apps may import `react`, `react-icons`, `react-router-dom`, `date-fns`, `chart.js` + `react-chartjs-2`, `firebase` and `@google/generative-ai` (see `src/lib/sandbox.js`).
- **Guest accounts** – each guest click creates a throwaway user in the database; disable guest login if you don't want anonymous usage in production.

## Security

Every API route checks the session and project ownership, input is validated, model ids are allow-listed, file paths are sanitised, and generation is rate-limited per user. Secrets live only in environment variables.
