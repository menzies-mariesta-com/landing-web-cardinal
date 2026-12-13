# Drizzle migrations

| File | Purpose |
|------|---------|
| `0000_flimsy_slapstick.sql` | Drizzle baseline snapshot (`pnpm run db:migrate` on empty DB) |
| `0001_product_search_fts.sql` | Manual FTS column + GIN index (`pnpm run db:migrate-search`; not in drizzle journal) |
| `0002_order_line_order_idx.sql` | `order_line.order_id` index (journal entry 2) |

Schema truth lives in `src/lib/server/db/schema/`. Local preview uses `pnpm run db:push`; production-like flows should run `pnpm run db:generate` when schema changes, then `pnpm run db:migrate`.