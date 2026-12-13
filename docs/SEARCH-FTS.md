# Product search index

Full-text search reads the `search_tsv` column. After `pnpm run db:migrate-search`, rebuild every product row with `pnpm run db:refresh-search` (`scripts/refresh-product-search.ts`).
