# Rumbo

Mobile app for leaders (*dirigentes*) of the **Comunidad de Nómadas Scout** branch of the Asociación Scouts de Colombia (ASC). Leaders record the personal progression of their Nómadas Scout, award rumbo badges, follow each nomad's phase, browse the competencies of the educational model and ask a normative assistant about the program. It works without a connection and syncs when one is available.

Course project for *Desarrollo de Aplicaciones para Dispositivos Móviles*. Pilot: Comunidad Westminster.

## Status

| Feature | Status |
|---|---|
| Backend schema, Row Level Security and normative catalog seed | Done |
| Leader sign-in with persistent session, usable offline | Done |
| Nomads: list with search and filters, create, edit, retire/reactivate, delete | Done |
| Progression records (4-step wizard), rumbo badges, phase and next-phase progress | Done |
| Offline-first storage and sync (SQLite + outbox), conflict handling | Done; needs migration `20261209100000` |
| Competency browser with the Cartografía's learning opportunities | Done; needs migration `20261209110000` and the seed |
| Glossary of program terms | Done |
| Normative assistant (RAG, `claude-haiku-5-5`, vector + keyword search) | Code done; needs migration `20261209120000`, API keys, ingestion and deployment |
| Brand identity (logos, rumbo and phase artwork, Jost typeface) | Done |
| Unit tests (phase rules, outbox coalescing) | Done |

## Tech stack

- [Expo](https://expo.dev) SDK 58 with Expo Router (routes in `src/app/`), React Compiler and typed routes
- TypeScript (strict mode)
- [React Native Paper](https://oss.callstack.com/react-native-paper/) (Material Design 3) with the [Jost](https://fonts.google.com/specimen/Jost) typeface
- [expo-sqlite](https://docs.expo.dev/versions/v58.0.0/sdk/sqlite/) as the local database, [NetInfo](https://github.com/react-native-netinfo/react-native-netinfo) for connectivity
- [Supabase](https://supabase.com): Postgres, Auth, Row Level Security, Edge Functions, pgvector
- Assistant: Claude Haiku 5.5 (`claude-haiku-5-5`) through the Anthropic SDK, embeddings with Voyage `voyage-4`
- Jest with `jest-expo`

Target platform: Android first; iOS towards the end of the project.

## Project structure

```
rumbo/
├── src/
│   ├── app/                      Screens and navigation (Expo Router)
│   │   ├── _layout.tsx           Providers (theme, auth, sync), protected routes
│   │   ├── sign-in.tsx
│   │   └── (app)/                Authenticated area; waits for the first sync
│   │       ├── (tabs)/           Nómadas, Competencias, Asistente, Cuenta
│   │       ├── nomads/           new, [id] (profile), [id]/edit, record, badge
│   │       ├── competencies/[id] Competency detail
│   │       ├── glossary.tsx
│   │       └── sync.tsx          Sync status sheet
│   ├── components/               Reusable UI (badges, phase card, screen states…)
│   ├── content/                  Static program content (glossary)
│   ├── context/                  Auth context (session, cached leader profile)
│   ├── features/                 Feature modules
│   │   ├── catalog/              Normative catalog + Cartografía content
│   │   ├── nomads/
│   │   ├── progression/          Records, badges, phase rules (phase.ts)
│   │   ├── sync/                 Outbox, sync engine, SyncProvider
│   │   └── assistant/            Client for the assistant Edge Function
│   ├── lib/                      Supabase client, SQLite (db/), formatting, ids
│   └── theme/                    Brand colors, tokens, artwork, Paper themes
├── assets/brand/                 Logos and artwork extracted from the official PDFs
├── scripts/                      Knowledge ingestion and assistant evaluation
├── refs/                         Official program documents (sources)
└── supabase/
    ├── functions/assistant/      Edge Function of the normative assistant
    ├── migrations/               Versioned SQL migrations
    └── seed.sql                  Catalog, Cartografía content, pilot structure
```

## Architecture

### Local-first data

SQLite on the device is the source of truth for every screen. Screens read through live queries (`useLiveQuery`) that re-run when a table they watch changes, so a change made offline shows up at once.

- **Writes** go to SQLite and, in the same transaction, to an **outbox** of pending operations. The outbox merges what has not reached the server yet: edits fold into a pending creation, consecutive edits merge into one patch, and deleting a nomad drops its queued changes (or sends nothing if the nomad was never uploaded).
- **Push** sends the outbox in order. Records and badges have client-generated UUIDs and are append-only, so re-sending them is idempotent. A progression record and its strategies are written atomically by the `record_progression` RPC.
- **Pull** is incremental, by a server-maintained `synced_at` column, in pages of 500. Server deletions arrive as tombstones in `deleted_row` (only the id, no personal data). The catalog and the Cartografía content are refreshed every 12 hours.
- **Conflicts.** A nomad edit carries the `updated_at` it was based on. If someone else edited the nomad in the meantime, the edit is applied (last write wins) and the leader sees a notice in the sync sheet. If the server rejects a change (for example, the nomad was deleted), the change is undone locally and explained there too.
- **Triggers.** Sync runs on sign-in, when the connection returns, when the app comes to the foreground, every 5 minutes and shortly after a local change. Network and server errors retry with exponential backoff (15 s up to 5 min).
- **Offline sign-in.** The leader profile is cached, so the app opens without a connection even if the access token has expired. Signing in as a different leader or community on the same device wipes the local data. Signing out also wipes it, even offline.

### Other principles

- **Feature modules.** Each `features/<name>/` folder holds the domain types, the repository contract, its SQLite implementation and a single entry point (`index.ts`).
- **Security in the database.** Leaders only see and modify data of their own community, enforced by Row Level Security in Postgres. The app holds only the publishable key; all other secrets live in Supabase.
- **Protected routes.** `Stack.Protected` exposes the authenticated area only with a session *and* a leader linked to a community.

### Normative assistant (RAG)

```
App ──question──▶ Edge Function `assistant`
                    1. checks the JWT and that the user is a leader
                    2. takes one unit of the daily quota (default 40)
                    3. embeds the question (Voyage voyage-4)
                    4. hybrid search in knowledge_chunk: vector + Spanish full text,
                       fused by reciprocal rank
                    5. Claude Haiku 5.5 answers only from those fragments, citing [n]
App ◀──answer + cited sources (document, page, excerpt)
```

- The knowledge base holds the Cartografía Nómada 2026, the Guía para el Dirigente de Comunidad, the Proyecto Educativo 2022–2032 and the Jefe de Comunidad profile, split into chunks with their page numbers.
- The app sends only the question and the earlier turns of the current chat, never nomad data. The conversation is not stored; the server keeps only a per-leader daily count.
- The assistant needs a connection; the screen says so when offline.

## Data model

| Group | Tables |
|---|---|
| Organization | `scout_group`, `community`, `leader` |
| Nomads | `nomad`, `deleted_row` (tombstones for sync) |
| Normative catalog (read-only, seeded) | `growth_area`, `educational_priority`, `competency`, `performance_level`, `leader_action` |
| Cartografía content (read-only, seeded) | `growth_area.intro`, `competency_guide`, `learning_opportunity` |
| Progression (append-only) | `progression_record`, `applied_strategy`, `badge_progress` |
| Assistant (service role only) | `knowledge_chunk`, `assistant_usage` |

The progression phase is computed from the latest badge of each rumbo, not stored. The rules follow the **Cartografía Nómada 2026** (p. 28), which prevails over the Guía:

| Phase | Rumbos at N1 or above | at N2 or above | at N3 |
|---|---|---|---|
| Nómada Caminante de los Bosques | 4 | 1 | 0 |
| Nómada Pionero de la Montaña | 6 | 2 | 0 |
| Nómada Visionario de los Ríos | 6 | 6 | 3 |
| Nómada Líder del Sol | 6 | 6 | 6 |

The catalog is transcribed from the *Guía para el Dirigente de Comunidad*: 6 growth areas, 22 educational priorities, 22 competencies, 3 performance levels and 14 leader actions. The Cartografía content adds an introduction per rumbo, a title and motivational line per competency, and 132 suggested learning opportunities (2 per competency and level), each with its printed page.

### Leader deletion policy

Records, badges and nomad edits keep the leader who made them (`created_by`, `updated_by`, `recorded_by`, `awarded_by`) with `ON DELETE RESTRICT`. This is deliberate: the progression history is evidence for the nomad's badges and must keep its author. A leader who leaves is **not deleted**: ban the user in Supabase Auth (Authentication → Users → the user → *Ban user*), which blocks sign-in and keeps the history intact. Deleting the Auth user fails while authored rows exist.

## Getting started

### Prerequisites

- Node.js LTS (24+) and npm
- A Supabase project
- An Android device with a development build, or Expo Go while it bundles every native module used (SQLite, NetInfo)
- For the assistant: an Anthropic API key, a Voyage AI API key, the [Supabase CLI](https://supabase.com/docs/guides/local-development) and poppler (`pdftotext`, `pdfinfo`)

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Copy `.env.example` to `.env` and fill it in. `.env` is ignored by git.

```dotenv
EXPO_PUBLIC_SUPABASE_URL=https://<project>.supabase.co
EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=<publishable-key>
```

Only `EXPO_PUBLIC_` variables reach the app. Use the publishable (or legacy anon) key there. **Never** put the `service_role`, Anthropic or Voyage keys in the app; the other variables in `.env.example` are for the scripts only.

### 3. Set up the database

Run in the Supabase SQL Editor, in this order:

| # | File | Live database |
|---|---|---|
| 1 | `supabase/migrations/20261102180000_initial_schema.sql` | applied |
| 2 | `supabase/migrations/20261102190000_rls_policies.sql` | applied |
| 3 | `supabase/migrations/20261208120000_security_and_fk_indexes.sql` | applied |
| 4 | `supabase/migrations/20261209100000_offline_sync.sql` | **pending** |
| 5 | `supabase/migrations/20261209110000_competency_guide.sql` | **pending** |
| 6 | `supabase/migrations/20261209120000_assistant_rag.sql` | **pending** |
| 7 | `supabase/seed.sql` (safe to re-run) | re-run after 5 |

Migration 4 is required for sync: without it the app cannot complete the first sync. Without 5 the competency browser shows only the Guía's statements.

The first two migrations were reconstructed from the live database on 2026-12-08. If you adopt the Supabase CLI against that project, mark the applied ones instead of re-running them:

```bash
npx supabase migration repair --status applied 20261102180000 20261102190000 20261208120000
```

In Authentication settings, disable public sign-ups: leader accounts are created by an administrator.

### 4. Create leaders

1. Create each user in **Authentication → Users → Add user**.
2. Link it to a community with the `insert into public.leader` template at the end of `supabase/seed.sql`, using the user's Auth id.

### 5. Run

```bash
npx expo start
```

Use `npx expo start -c` to clear the bundler cache if routes or styles look stale.

### 6. Set up the assistant (optional)

Secrets for the Edge Function (never in the app): in the dashboard, **Edge Functions → Secrets**, add `ANTHROPIC_API_KEY`, `VOYAGE_API_KEY` and optionally `ASSISTANT_DAILY_LIMIT` (questions per leader per day, default 40). Or with the CLI:

```bash
npx supabase secrets set ANTHROPIC_API_KEY=... VOYAGE_API_KEY=...
```

Deploy the function from the dashboard (**Edge Functions → Deploy a new function → Via Editor**, name it `assistant` and paste `supabase/functions/assistant/index.ts`) or with the CLI:

```bash
npx supabase functions deploy assistant
```

Then:

```bash

# Build the knowledge base from refs/ (needs SUPABASE_URL,
# SUPABASE_SERVICE_ROLE_KEY and VOYAGE_API_KEY in .env)
node scripts/ingest-knowledge.mjs --dry-run   # chunk counts only
npm run ingest:knowledge

# Check answers against scripts/assistant-eval.json
# (needs EVAL_EMAIL / EVAL_PASSWORD of a test leader in .env)
npm run eval:assistant
```

Re-run the ingestion whenever a document in `refs/` changes; it replaces that document's chunks.

## Scripts

| Command | What it does |
|---|---|
| `npm start` | Start the dev server |
| `npm run lint` | ESLint (`expo lint`) |
| `npm run typecheck` | `tsc --noEmit` |
| `npm test` | Unit tests (Jest) |
| `npm run ingest:knowledge` | Rebuild the assistant's knowledge base |
| `npm run eval:assistant` | Evaluate the deployed assistant |

## Sources and brand assets

The program content comes from the official documents in `refs/`:

- *Cartografía Nómada 2026*: phase rules, rumbo introductions, competency titles and the suggested learning opportunities. It prevails when sources differ.
- *Guía para el Dirigente de Comunidad*: normative catalog, leader actions, glossary definitions.
- *Proyecto Educativo 2022–2032* and the *Jefe de Comunidad* profile: assistant knowledge base.

Logos, the six rumbo artworks and the four phase artworks in `assets/brand/` were extracted from the Cartografía PDF (vector pages rendered with `pdftocairo`, embedded images with `pdfimages`). The app icon and splash use the Nómadas emblem in white on the brand blue `#233E97`. Futura, the brand typeface, is licensed, so the app uses Jost, its closest open alternative. The artwork belongs to the Asociación Scouts de Colombia; replace it with official files if the ASC provides them.

## Data protection

The app follows Colombian Law 1581 of 2012 as design constraints:

- Only Nomads registered in the ASC are recorded, with minimal data (first and last name).
- No sensitive data (health, guardians' contacts, ID documents) is stored.
- Deleting a Nomad permanently erases all of their progression data, on the server and on every device (tombstones carry only the id).
- Local data is wiped on sign-out or when another leader signs in on the device.
- The assistant never receives nomad data, and conversations are not stored.
- No third-party advertising or analytics.

Pending institutional items (not solved in code): guardians' authorization, data-processing policy and international data transfer due to Supabase, Anthropic and Voyage hosting.

## Conventions

- Code, comments, commit messages and technical docs in English; UI in Spanish.
- Scout domain terms without a faithful translation stay in Spanish (e.g. *rumbo*); see the in-app glossary.
- Schema changes are always versioned SQL migrations.
