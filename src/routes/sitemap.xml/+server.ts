import type { RequestHandler } from './$types';
import { db } from '#lib/server/db/index.ts';
import * as s from '#lib/server/db/schema';
import { eq } from 'drizzle-orm';

export const GET: RequestHandler = async ({ url }) => {
	const products = await db
		.select({ slug: s.product.slug, updatedAt: s.product.updatedAt })
		.from(s.product)
		.where(eq(s.product.status, 'active'));
	const categories = await db
		.select({ slug: s.category.slug })
		.from(s.category)
		.where(eq(s.category.isActive, true));

	const origin = url.origin;
	const urls = [
		`${origin}/`,
		...categories.map((c) => `${origin}/c/${c.slug}`),
		...products.map((p) => `${origin}/p/${p.slug}`)
	];

	const xml = `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls
		.map((loc) => `<url><loc>${loc}</loc></url>`)
		.join('')}</urlset>`;

	return new Response(xml, { headers: { 'Content-Type': 'application/xml' } });
};