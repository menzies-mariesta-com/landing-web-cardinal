# Cardinal Constitution

## Core Principles

### I. Preserve the Existing Architecture

Every change MUST work within the boundaries the repository already defines: SvelteKit
routes and `+page.server.ts` load/action handlers, Drizzle ORM access under
`src/lib/server/db`, Better Auth for identity, and the `#lib/*` import aliases declared in
`package.json`. New abstractions MUST be justified against the existing modules before they
are introduced. Rewriting or relocating an established service boundary requires an explicit
note in the plan and in review.

Rationale: Cardinal is a brownfield application; architectural churn is the most expensive
form of change here and the easiest to introduce accidentally.

### II. Public Surface Compatibility Is Non-Negotiable

Existing route URLs, form action contracts, JSON API response shapes, and exported module
signatures MUST remain backward compatible unless a change is explicitly scoped as a breaking
one. When a change must break compatibility, the specification MUST name the affected surface
and the migration path for existing consumers.

Rationale: the storefront, admin console, and account areas are consumed by real users and by
Playwright suites that assert against these surfaces.

### III. Data Changes Are Reversible

Every database change MUST arrive as a numbered Drizzle migration in `drizzle/` (`0000`-style
prefix) and MUST be accompanied by a rollback plan. Schema changes MUST NOT be applied by
hand-editing an existing migration that has been shared. Authorization and permission logic
MUST be enforced server-side in the permission modules (`src/lib/domain/admin-permissions.ts`,
`src/lib/domain/seller-permissions.ts`, `src/lib/server/admin/permissions.ts`), never by
client-side hiding alone.

Rationale: production data is the least recoverable asset in this system, and this repository
deploys against Neon with real customer orders.

### IV. The Repository's Gates Define "Done"

A change is complete only when the repository's own checks pass:

- `pnpm run check` (svelte-check with the project TypeScript config)
- `pnpm run lint` (prettier check plus eslint)
- `pnpm run test:unit` (Vitest server project)
- the relevant Playwright e2e suites for any touched user journey

New behavior MUST ship with a test at the level where it can actually fail. Features that
touch a `verify:*` area MUST keep that verifier green.

Rationale: CI already encodes these gates; a change that cannot pass them is not deliverable.

### V. Money Is Exact in Storage and Grouped for Humans

Monetary amounts MUST be stored and computed in integer minor units and converted only at
display or settlement boundaries through `src/lib/currency/money.ts`. Every amount rendered in
UI, or typed into a price field, MUST group thousands separators and use the `Intl`-based
formatters in that module rather than ad-hoc string concatenation.

Rationale: Myanmar kyat amounts are large, so ungrouped figures are misread; floating-point
money is a correctness bug.

### VI. All User-Facing Copy Is Localized

User-facing strings MUST go through Paraglide with both shipped locales (`en`, `my`) updated in
the same change, using the message catalogs in `messages/`. Hardcoded display strings in
Svelte components or server responses are not acceptable for customer-facing surfaces.

Rationale: the storefront is genuinely bilingual; a partially translated surface is a defect,
not a follow-up.

### VII. Specifications Precede Implementation

Non-trivial work MUST begin with a feature specification and a plan, then tasks, before code is
written. Implementation MUST follow the generated task order unless a deviation is recorded.
Specification artifacts live under `specs/` and are reviewed alongside the code they govern.

Rationale: this constitution exists to make intent reviewable; skipping the artifacts defeats
the purpose.

## Additional Constraints

**Secrets and configuration.** Secrets MUST NOT be committed. `.env` is local-only and
`.env.example` is the documented template. The `local` and `neon` workspace profiles are
selected via `pnpm run workspace:*`; a change MUST NOT hardcode one profile's credentials or
endpoint shape into application code.

**Input validation.** Request bodies, query parameters, and form payloads MUST be validated with
Zod schemas at the server boundary before use.

**Accessibility.** Customer-facing pages MUST keep the axe-based checks in the Playwright suites
passing; new interactive components require an accessible name and keyboard operability.

**Dependency policy.** New runtime dependencies MUST be justified in the plan. Prefer the
existing stack (Svelte 5, SvelteKit, Drizzle, Better Auth, Tailwind, Zod) over adding a library
that duplicates a capability already present.

## Development Workflow

Work proceeds through the Spec Kit process gates: constitution (this document), then specify,
clarify, plan, tasks, analyze, implement, and converge. Review MUST confirm that the
implementation matches the specification and that the gates in Principle IV pass. Changes that
touch money, permissions, migrations, or localization MUST call out that fact in the review
description so a reviewer can apply the corresponding principle deliberately.

## Governance

This constitution supersedes informal practice for the areas it covers. Amendments are made by
editing `.specify/memory/constitution.md` through the constitution workflow, and MUST be
recorded with a semantic version bump: MAJOR for incompatible governance changes or removed or
redefined principles, MINOR for a new principle or materially expanded guidance, PATCH for
clarifications and wording. Every amendment MUST update the Last Amended date in ISO
`YYYY-MM-DD` form and MUST keep the version line consistent with the change described.

Reviewers MUST verify compliance with these principles when approving a change; any deliberate
exception MUST be documented in the plan or the pull request with its rationale. Complexity
beyond what a principle permits MUST be justified rather than assumed acceptable.

**Version**: 1.0.0 | **Ratified**: 2026-12-13 | **Last Amended**: 2026-12-13
