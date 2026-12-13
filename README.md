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
- **pnpm** 12.29.0 (`packageManager` in `package.json`)
- A **Neon** project with pooled and direct connection strings
- Optional: object storage credentials, transactional email API key, OAuth client IDs (see `.env.example`)

## Getting started

```sh
pnpm install
cp .env.example .env
```

Fill in `DATABASE_URL`, `DATABASE_URL_UNPOOLED`, `ORIGIN`, and `BETTER_AUTH_SECRET` at minimum. Then sync the schema and seed demo catalog data:

```sh
pnpm run db:push
pnpm run db:seed
pnpm run dev
```

Open the dev server URL (default `http://localhost:5173`). Paraglide messages are generated during dev/build from `messages/`; if imports fail after a fresh clone, run `pnpm run dev` or `pnpm run prepare` once.

## Scripts

| Command | Purpose |
|---------|---------|
| `pnpm run dev` | Local development server |
| `pnpm run build` | Production build |
| `pnpm run preview` | Preview the production build |
| `pnpm run check` | Typecheck with `svelte-check` |
| `pnpm run lint` | Prettier + ESLint |
| `pnpm run format` | Format with Prettier |
| `pnpm run test:unit` | Vitest (server project) |
| `pnpm run test:e2e` | Playwright end-to-end tests |
| `pnpm run test:e2e:smoke` | Shorter storefront smoke suite |
| `pnpm run db:push` | Push Drizzle schema to the database |
| `pnpm run db:seed` | Seed products, settings, demo users |
| `pnpm run db:studio` | Drizzle Studio |
| `pnpm run build:preview` | DB push + seed + build (Netlify deploy previews) |

## Environment variables

`.env.example` lists every variable with short comments. Required for local work:

- `DATABASE_URL` — pooled Postgres URL for the app
- `DATABASE_URL_UNPOOLED` — direct URL for Drizzle Kit
- `ORIGIN` — public site URL (auth callbacks)
- `BETTER_AUTH_SECRET` — signing secret (use a strong value in production)

Object storage (`S3_*`), email (`TRANSACTIONAL_EMAIL_*`), and OAuth keys are optional until you need uploads, mail, or social login.

## Project layout

```text
src/           Routes, UI components, server logic, domain types
static/        Public assets (favicon, images, robots.txt)
messages/      Paraglide source strings
drizzle/       SQL migrations
e2e/           Playwright specs
scripts/       DB helpers, verification, backlog tooling (local)
```

Application code lives under `src/`. Large generated planning files (`docs/CARDINAL_ROADMAP.md`, `docs/improvement-backlog.yaml`, and related backlog JSON) are gitignored; recreate them with `pnpm run backlog:roadmap` when you need the roadmap locally. CI regenerates the backlog YAML before validation. Configuration for build, lint, and deploy stays at the repo root (`vite.config.ts`, `drizzle.config.ts`, `netlify.toml`, `.github/workflows/`).

## Deployment

Production builds use `pnpm run build` and publish the Netlify adapter output (see `netlify.toml`). Deploy previews run `pnpm run build:preview` so the database schema and seed data are applied before the build.

Set production environment variables in the Netlify UI; never commit `.env` files.

For deploys to pass Netlify [secret scanning](https://docs.netlify.com/build/environment-variables/secrets-controller/):

- Set `ORIGIN` to your live site URL (for example `https://your-site.netlify.app`), not `http://localhost:5173`.
- Do not mark `ORIGIN` as a secret — it is public and is embedded in server build output.
- Drop `NEON_BRANCH` from Netlify if you added it via Neon CLI pull; this app only uses `NEON_BRANCH_ID` and `NEON_FUNCTION_HOST_SUFFIX`. If you keep it, leave it unmarked as secret (the value is often `production`, which matches normal English in the repo).

`netlify.toml` sets `SECRETS_SCAN_OMIT_KEYS` for `NEON_BRANCH` and `ORIGIN` as a safeguard when those keys are still present.

## License

Private (`package.json` → `"private": true`).