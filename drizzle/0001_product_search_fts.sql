-- Full-text search index for product catalog (run via npm run db:migrate-search)

ALTER TABLE product ADD COLUMN IF NOT EXISTS search_tsv tsvector;

UPDATE product
SET search_tsv = to_tsvector(
	'english',
	coalesce(title, '') || ' ' || coalesce(search_document, '') || ' ' || coalesce(description, '')
)
WHERE search_tsv IS NULL;

CREATE INDEX IF NOT EXISTS product_search_tsv_gin ON product USING GIN (search_tsv);

CREATE OR REPLACE FUNCTION product_search_tsv_trigger() RETURNS trigger AS $$
BEGIN
	NEW.search_tsv := to_tsvector(
		'english',
		coalesce(NEW.title, '') || ' ' || coalesce(NEW.search_document, '') || ' ' || coalesce(NEW.description, '')
	);
	RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS product_search_tsv_update ON product;
CREATE TRIGGER product_search_tsv_update
	BEFORE INSERT OR UPDATE OF title, description, search_document ON product
	FOR EACH ROW EXECUTE FUNCTION product_search_tsv_trigger();