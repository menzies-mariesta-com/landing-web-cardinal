# Cardinal

Cardinal is a full-featured ecommerce storefront and admin console built with **SvelteKit 5**. It covers catalog browse and search, cart and checkout (including cash on delivery), customer accounts, reviews, and staff tooling—backed by **Neon Postgres**, **Better Auth**, and **Neon Object Storage**, with deployment aimed at **Netlify**.

## Stack

| Layer | Technology |
|-------|------------|
| UI | Svelte 5, Tailwind CSS 4 |
| App | SvelteKit 3 (Vite) |
| Data | Drizzle ORM, Neon Postgres |
| Auth | Better Auth (email, OAuth, 2FA, roles) |
| Media | S3-compatible storage (Neon) |
| i18n | Paraglide (`en`, `my`) |
| Tests | Vitest, Playwright (+ axe) |

## Prerequisites

- **Node.js 22** (matches Netlify CI)
- **Office (Neon):** a Neon project with pooled and direct connection strings
- **Home (local):** Postgres + S3-compatible storage (optional [Docker Compose](docker-compose.workspace.yml) stack)
- Optional: transactional email API key, OAuth client IDs (see `env/*.env.example`)

## Workspaces (local vs Neon)

Development uses two **profiles** so you can work at home without reaching Neon (e.g. when home Wi‑Fi blocks Neon). Switch manually before `dev` / DB commands:

| Workspace | When | Database | Object storage |
|-----------|------|----------|----------------|
| `local` | Home | Your Postgres (see compose file) | MinIO (compose) or your S3 endpoint |
| `neon` | Office | Neon Postgres | Neon Object Storage |

**Setup once:**

```sh
npm install
cp env/shared.env.example env/shared.env
cp env/local.env.example env/local.env
cp env/neon.env.example env/neon.env
# Edit env/neon.env with values from `neon env pull` when at the office
```

**Local infra (optional):**

```sh
npm run workspace:local
docker compose -f docker-compose.workspace.yml up -d
# MinIO creates the `uploads` bucket via the minio-init service
# Systemd / standalone MinIO: create bucket `uploads` once (the app never calls CreateBucket).
npm run db:push
npm run db:seed
npm run dev
```

**Neon (office):**

```sh
npm run workspace:neon
npm run workspace:status   # confirms which env files load
npm run db:push
npm run db:seed
npm run dev
```

Shortcuts: `npm run dev:local` and `npm run dev:neon` set the pin and start Vite. The active profile is stored in `.cardinal-workspace` (gitignored).

## Getting started

After workspace env files exist (see above), sync schema and seed:

```sh
npm run db:push
npm run db:seed
npm run dev
```

Open the dev server URL (default `http://localhost:5173`). Paraglide messages are generated during dev/build from `messages/`; if imports fail after a fresh clone, run `npm run dev` or `npm run prepare` once.

## Scripts

| Command | Purpose |
|---------|---------|
| `npm run workspace:local` / `workspace:neon` | Pin home or office profile |
| `npm run workspace:status` | Show active workspace and env files |
| `npm run dev` | Dev server (uses pinned workspace env) |
| `npm run dev:local` / `dev:neon` | Pin + dev server |
| `npm run build` | Production build |
| `npm run preview` | Preview the production build |
| `npm run check` | Typecheck with `svelte-check` |
| `npm run lint` | Prettier + ESLint |
| `npm run format` | Format with Prettier |
| `npm run test:unit` | Vitest (server project) |
| `npm run test:e2e` | Playwright end-to-end tests |
| `npm run test:e2e:smoke` | Shorter storefront smoke suite |
| `npm run db:push` | Push Drizzle schema to the database |
| `npm run db:seed` | Seed products, settings, demo users |
| `npm run db:studio` | Drizzle Studio |
| `npm run build:preview` | DB push + seed + build (Netlify deploy previews) |

## Environment variables

Variables live under `env/`:

- `env/shared.env` — `ORIGIN`, `BETTER_AUTH_SECRET`, OAuth, email, Stripe (both profiles)
- `env/local.env` — Postgres URLs, MinIO `S3_*` (home)
- `env/neon.env` — Neon Postgres, Neon storage, `NEON_*` function hosts (office)

Templates: `env/*.env.example`. Root `.env.example` points here; legacy root `.env` is not required. If you still have a root `.env` with `S3_*` from Neon, remove those keys or delete the file — `npm run workspace:status` warns when they disagree with `env/local.env` (MinIO).

## Project layout

```text
src/           Routes, UI components, server logic, domain types
static/        Public assets (favicon, images, robots.txt)
messages/      Paraglide source strings
drizzle/       SQL migrations
e2e/           Playwright specs
scripts/       DB helpers, verification, backlog tooling (local)
```

Application code lives under `src/`. Large generated planning files (`docs/CARDINAL_ROADMAP.md`, `docs/improvement-backlog.yaml`, and related backlog JSON) are gitignored; recreate them with `npm run backlog:roadmap` when you need the roadmap locally. CI regenerates the backlog YAML before validation. Configuration for build, lint, and deploy stays at the repo root (`vite.config.ts`, `drizzle.config.ts`, `netlify.toml`, `.github/workflows/`).

## Deployment

Production builds use `npm run build` and publish the Netlify adapter output (see `netlify.toml`). Deploy previews run `npm run build:preview` so the database schema and seed data are applied before the build.

Set production environment variables in the Netlify UI; never commit `.env` files.

For deploys to pass Netlify [secret scanning](https://docs.netlify.com/build/environment-variables/secrets-controller/):

- Set `ORIGIN` to your live site URL (for example `https://your-site.netlify.app`), not `http://localhost:5173`.
- Do not mark `ORIGIN` as a secret — it is public and is embedded in server build output.
- Drop `NEON_BRANCH` from Netlify if you added it via Neon CLI pull; this app only uses `NEON_BRANCH_ID` and `NEON_FUNCTION_HOST_SUFFIX`. If you keep it, leave it unmarked as secret (the value is often `production`, which matches normal English in the repo).

`netlify.toml` sets `SECRETS_SCAN_OMIT_KEYS` for `NEON_BRANCH` and `ORIGIN` as a safeguard when those keys are still present.

## License

Private (`package.json` → `"private": true`).