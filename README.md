# Ask Without Asking

**A low-pressure help finder for NUST SEECS students** — an HCI semester project.

> Students should not have to figure out *how* to ask for help before they can *receive* help.

Ask Without Asking guides a student from “something is wrong and I don’t know who to ask” to a clear, respectful,
ready-to-send request — through a few short, category-specific questions, an explained contact recommendation, and
an editable message that the student always sends themselves.

> **Not an official university service.** This is a student project. It is not affiliated with, endorsed by or
> operated in partnership with NUST, SEECS or any university office. All directory entries are clearly labelled
> **demo** or **pending-verification** samples — none are real staff, emails or offices.

---

## Contents

1. [Problem statement](#problem-statement)
2. [Objectives](#objectives)
3. [Features](#features)
4. [Technology stack](#technology-stack)
5. [Architecture](#architecture)
6. [Folder structure](#folder-structure)
7. [Installation and running](#installation-and-running)
8. [Environment variables](#environment-variables)
9. [Database setup and seeding](#database-setup-and-seeding)
10. [API overview](#api-overview)
11. [Testing](#testing)
12. [Deployment](#deployment)
13. [Known limitations](#known-limitations)
14. [Further documentation](#further-documentation)

---

## Problem statement

SEECS students frequently struggle to get academic and administrative help because they:

- do not know whom to approach (instructor, TA, lab engineer or an office);
- are unsure which office owns their issue;
- find it hard to explain the problem clearly and formally;
- hesitate to ask because of discomfort or uncertainty;
- have to piece together information from WhatsApp groups, seniors, websites and emails.

## Objectives

1. Reduce the **uncertainty** of *who* to contact, with transparent, explained recommendations.
2. Reduce the **effort** of *how* to ask, by turning short answers into a well-structured request.
3. Reduce the **discomfort** of asking, through calm language, privacy by default and full user control.
4. Be usable by first-year and less technically confident students, meeting **WCAG 2.2 AA**.

## Features

| Area | What is implemented |
| --- | --- |
| **A. Category help finder** | 8 categories with icon, description and example; a native radio group with a clear selected state, keyboard arrows and a sticky “Continue” bar. |
| **“Not sure” guidance** | Two routes: *describe it in your own words* (deterministic keyword matching **in the browser**, showing the matched words) or *two quick questions* (decision tree). Always labelled as a suggestion, not an official decision. |
| **B. Guided questionnaire** | 4 short steps + review. Questions adapt per category and per answer (`showIf`). Progress indicator, Back/Continue, Required/Optional labels, examples, Zod validation with an error summary and focus on the first invalid field, “Change” links on the review, Start over, and answers preserved when moving backwards or refreshing. |
| **C. Contact recommendations** | Server-side, rule-based scoring on category, course, issue type and support type, plus a readable “who is usually the first step” table. Strongest match first, up to two alternatives, a natural-language explanation and per-contact reasons. Fallback to guidance contacts when nothing matches. |
| **D. Request builder** | Deterministic sentence templates filled with the student’s actual answers. Variants for instructors, TAs, lab engineers, IT support and offices. Standard and Short versions. Nothing is invented: unanswered items are left out, missing sign-off details become visible `[placeholders]`. |
| **E. Preview & editor** | Editable subject and body, regenerate / restore (with confirmation if edited), Copy message, Copy subject, Open in email app (`mailto:` with RFC 6068 encoding, recipient only for verified contacts), “Prepared — not sent” status, gap checker. **Never sends anything.** |
| **F. Privacy & accessibility** | No account or IDs; free text never leaves the browser; sessionStorage only; privacy table on the About page; skip link, focus management, live announcements, visible focus, ≥ 40 px targets, AA contrast, reduced motion, “Larger text” switch. |
| **Directory** | Search (debounced), category chips, department and contact-type filters, URL-synced state, result count, empty and error states. |
| **FAQ** | API-driven, grouped, accessible accordion. |
| **States** | Loading skeletons, network failure with retry, no results, missing information, invalid input, copy success/failure, incomplete request, 404. |

## Technology stack

| Layer | Choice |
| --- | --- |
| Frontend | React 19, Vite, TypeScript, Tailwind CSS v4 (design tokens via `@theme`), React Router 7, React Hook Form + Zod, Lucide icons, self-hosted Inter + Manrope fonts |
| Backend | Node.js 20+, Express 5, Zod validation, Helmet, CORS, Morgan (path-only logging) |
| Database | MongoDB + Mongoose 9; **demo mode** (in-memory sample data) when no database is configured |
| Testing | Vitest (unit + API with Supertest), mongodb-memory-server (real MongoDB path), Playwright end-to-end journeys |
| Tooling | ESLint (typescript-eslint, react-hooks), npm workspaces |

No paid APIs or external AI services are used.

## Architecture

```
 Browser (React SPA)                                         Node / Express API
 ┌──────────────────────────────────────────────┐   /api    ┌───────────────────────────────┐
 │ Pages ─ Guided flow ─ Directory ─ FAQ        │ ────────▶ │ routes → validate (Zod)        │
 │                                              │  JSON     │        → controllers           │
 │ On-device only:                              │           │        → services/recommendation│
 │  • answers & draft (sessionStorage)          │           │        → DataStore interface    │
 │  • keyword category matcher                  │           │           ├─ MongoStore (Mongoose)│
 │  • request builder (message text)            │           │           └─ MemoryStore (demo) │
 └──────────────────────────────────────────────┘           └───────────────────────────────┘
```

**Data minimisation by design:** the only student input that reaches the server is the structured trio *category,
course code, issue type, support type* (to look up contacts). The recommendation endpoint uses a `.strict()` Zod schema,
so any free-text field is rejected with HTTP 400. The message is generated entirely in the browser.

## Folder structure

```
ask-without-asking/
├── client/                         React + Vite frontend
│   ├── index.html
│   ├── public/favicon.svg
│   └── src/
│       ├── App.tsx                 routes (pages lazy-loaded)
│       ├── index.css               design tokens, base styles, focus & motion rules
│       ├── components/
│       │   ├── ui/                 Button, Card, Badge, Alert, Field, Accordion, ConfirmDialog, Toast, …
│       │   ├── layout/             Layout (skip link, focus mgmt), SiteHeader, SiteFooter, PageHeader, Logo
│       │   └── contacts/           ContactCard, ContactDetails, VerificationBadge
│       ├── features/guide/         questions config, schema, GuideContext, matcher, requestBuilder,
│       │                           QuestionField, StepProgress, ReviewStep, ResumeBanner (+ tests)
│       ├── lib/                    api client, types, useAsync, clipboard, mailto, text helpers (+ tests)
│       └── pages/                  Landing, Category, NotSure, Questionnaire, Recommendations,
│                                   Request, Directory, Faq, About, NotFound
├── server/                         Express API
│   ├── .env.example
│   ├── src/
│   │   ├── index.ts / app.ts / config.ts
│   │   ├── domain/types.ts         shared vocabulary (categories, roles, support types)
│   │   ├── data/                   SAMPLE categories, courses, contacts, FAQs
│   │   ├── models/                 Mongoose schemas
│   │   ├── store/                  DataStore interface, MongoStore, MemoryStore, initStore
│   │   ├── services/recommendation.ts
│   │   ├── controllers/ routes/ middleware/ validation/
│   │   ├── lib/                    seed, SUS scoring
│   │   └── scripts/                seed.ts, sus-score.ts
│   └── tests/                      recommendation, API, MongoDB, SUS
├── e2e/journeys.mjs                Playwright journeys + responsive checks
└── docs/                           schema, API, HCI justification, usability kit, future work
```

## Installation and running

**Prerequisites:** Node.js 20 or newer and npm. MongoDB is optional.

```bash
npm install
```

### Development (hot reload, demo data — no database needed)

```bash
npm run dev
```

- Web app: http://localhost:5173 (Vite proxies `/api` to the API)
- API: http://localhost:4000/api

With no `server/.env`, the API starts in **demo mode** using the sample directory in memory.

### Production-style single process

```bash
npm run build
```

```bash
SERVE_CLIENT=true npm start
```

Open http://localhost:4000 — the API also serves the built client.

## Environment variables

`server/.env` (copy from `server/.env.example`):

| Variable | Default | Purpose |
| --- | --- | --- |
| `PORT` | `4000` | API port |
| `DATA_MODE` | `auto` | `auto` = MongoDB if reachable, else demo; `mongodb` = require MongoDB; `demo` = always in-memory |
| `MONGODB_URI` | — | e.g. `mongodb://127.0.0.1:27017/ask-without-asking` |
| `AUTO_SEED` | `false` | Seed sample data automatically if the database is empty |
| `ENABLE_REQUEST_LOGGING` | `false` | Allow opt-in anonymous usage logs (category / issue type / contact id only) |
| `CORS_ORIGIN` | `http://localhost:5173` | Allowed browser origins (comma-separated) |
| `SERVE_CLIENT` | `false` | Serve `client/dist` from the API |

`client/.env` (optional, from `client/.env.example`):

| Variable | Purpose |
| --- | --- |
| `VITE_API_BASE_URL` | API origin when it is not same-origin / proxied (e.g. `https://api.example.com`) |

No secrets are committed; `.env` files are git-ignored.

## Database setup and seeding

1. Install and start MongoDB locally (or use a MongoDB Atlas connection string).
2. Create `server/.env` from the example and set `MONGODB_URI`.
3. Seed the **sample** directory:

```bash
npm run seed
```

This replaces the `helpcategories`, `courses`, `contacts` and `faqs` collections with the clearly labelled sample data
(it does not touch `requestlogs`). Alternatively set `AUTO_SEED=true` to seed on first start when the database is empty.

To add a **real, verified** contact, insert it with `verificationStatus: "verified"` only after checking an official
source. Only verified contacts get their email pre-filled in the “Open email” link. See
[docs/DATABASE_SCHEMA.md](docs/DATABASE_SCHEMA.md).

## API overview

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/api/health` | Status and data mode |
| GET | `/api/config` | Data mode and whether opt-in logging is enabled |
| GET | `/api/categories` · `/api/categories/:slug` | Help categories (with issue types and keywords) |
| GET | `/api/courses?q=` | Sample course list |
| GET | `/api/contacts?q=&category=&department=&role=&course=` | Search / filter the directory |
| GET | `/api/contacts/:id` | One contact |
| GET | `/api/departments` | Distinct departments |
| GET | `/api/faqs` | FAQ entries |
| POST | `/api/recommendations` | Ranked contacts + explanation from structured input |
| POST | `/api/requests` | Opt-in anonymous usage log (403 unless enabled) |

Full request/response details: [docs/API_DOCUMENTATION.md](docs/API_DOCUMENTATION.md).

## Testing

```bash
npm test
```

Runs server tests (recommendation logic, data integrity, REST API, **real MongoDB via mongodb-memory-server**, SUS scoring)
and client tests (request builder, keyword matcher, validation schema, mailto encoding, text helpers).
The MongoDB suite downloads a MongoDB binary the first time; if that is not possible it is skipped with a message.

```bash
npm run lint
```

```bash
npm run typecheck
```

End-to-end journeys (Playwright, Chromium). Start the app first, then run the journeys:

```bash
npm run build && SERVE_CLIENT=true DATA_MODE=demo npm start
```

```bash
npm run test:e2e
```

The script exercises the six required journeys plus robustness and keyboard checks, then checks 7 pages at 360 / 768 /
1024 / 1440 px for horizontal overflow and undersized targets, and saves screenshots to `e2e/screenshots/`.

### Latest results (recorded during development)

| Suite | Result |
| --- | --- |
| Server (Vitest) | 41 tests passed — including the real-MongoDB suite |
| Client (Vitest) | 23 tests passed |
| End-to-end (Playwright) | 8 / 8 journeys passed; no overflow or tiny targets on 7 pages × 4 widths |
| ESLint, TypeScript, production build | Clean |

## Deployment

The simplest deployment is one Node process:

1. `npm ci && npm run build`
2. Set `NODE_ENV=production`, `SERVE_CLIENT=true`, `PORT`, and either `MONGODB_URI` (+ `npm run seed`) or `DATA_MODE=demo`.
3. `npm start` behind any HTTPS reverse proxy (Render, Railway, Fly.io, a VPS with Nginx, …).

Alternatively host `client/dist` on a static host (Netlify, Vercel) with a SPA fallback to `index.html`, set
`VITE_API_BASE_URL` at build time, deploy the API separately and add the static origin to `CORS_ORIGIN`.

## Known limitations

- **Sample directory only.** No real NUST contacts are included; the team must verify and add real entries.
  Because no entry is verified, the “Open in my email app” button opens a draft *without* a recipient.
- **Rule-based language.** Messages are template-based. They read naturally for typical answers, but unusual phrasing
  in free-text answers is inserted as written (the student can edit everything).
- **English only**, and the keyword matcher only knows the listed English keywords (no Urdu/Roman Urdu yet).
- **Usability results are not included** — the evaluation kit is ready, but sessions with real participants have not
  yet been run (see [docs/USABILITY_TESTING.md](docs/USABILITY_TESTING.md)).
- Automated accessibility checks cover keyboard flow, focus, targets and overflow; a full manual screen-reader audit
  (NVDA / VoiceOver) is still recommended.
- The `mailto:` route depends on the student having an email app configured; long messages may be truncated by some
  clients (the UI warns and offers Copy instead).

## Further documentation

- [docs/DATABASE_SCHEMA.md](docs/DATABASE_SCHEMA.md)
- [docs/API_DOCUMENTATION.md](docs/API_DOCUMENTATION.md)
- [docs/HCI_DESIGN_JUSTIFICATION.md](docs/HCI_DESIGN_JUSTIFICATION.md)
- [docs/USABILITY_TESTING.md](docs/USABILITY_TESTING.md) (+ templates in `docs/templates/`)
- [docs/FUTURE_IMPROVEMENTS.md](docs/FUTURE_IMPROVEMENTS.md)
