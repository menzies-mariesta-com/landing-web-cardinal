import { refreshProductSearchIndex } from '#lib/server/catalog/search-fts.ts';

await refreshProductSearchIndex();
console.log('Refreshed product search_tsv for all rows');