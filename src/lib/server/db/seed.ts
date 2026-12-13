import { neon } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-http';
import { eq, inArray } from 'drizzle-orm';
import {
	RETIRED_CATEGORY_SLUGS,
	STORE_ROOT_CATEGORIES,
	STORE_SUBCATEGORIES
} from '#lib/domain/store-categories.ts';
import * as schema from './schema.ts';

const dbUrl = process.env.DATABASE_URL;
if (!dbUrl) throw new Error('DATABASE_URL required');

const db = drizzle(neon(dbUrl), { schema });

const lineages = ['relic', 'archive', 'genesis'] as const;

async function ensureCategory(
	slug: string,
	name: string,
	path: string,
	sortOrder: number,
	parentId?: number,
	description?: string
) {
	const [existing] = await db.select().from(schema.category).where(eq(schema.category.slug, slug));
	if (existing) {
		await db
			.update(schema.category)
			.set({ name, path, sortOrder, parentId, description, isActive: true })
			.where(eq(schema.category.id, existing.id));
		return existing.id;
	}
	const [row] = await db
		.insert(schema.category)
		.values({ slug, name, path, parentId, sortOrder, description, isActive: true })
		.returning();
	return row.id;
}

async function main() {
	console.log('Seeding Cardinal…');

	if (RETIRED_CATEGORY_SLUGS.length) {
		await db
			.update(schema.category)
			.set({ isActive: false })
			.where(inArray(schema.category.slug, [...RETIRED_CATEGORY_SLUGS]));
	}

	const catMap = new Map<string, number>();

	for (const c of STORE_ROOT_CATEGORIES) {
		catMap.set(
			c.slug,
			await ensureCategory(c.slug, c.name, c.slug, c.sortOrder, undefined, c.description)
		);
	}

	for (const s of STORE_SUBCATEGORIES) {
		const parentId = catMap.get(s.parent);
		if (parentId) {
			catMap.set(
				s.slug,
				await ensureCategory(
					s.slug,
					s.name,
					`${s.parent}/${s.slug}`,
					s.sortOrder,
					parentId,
					s.description
				)
			);
		}
	}

	const methods = await db.select().from(schema.shippingMethod);
	if (methods.length === 0) {
		await db.insert(schema.shippingMethod).values({
			name: 'Standard',
			description: 'Flat rate shipping',
			rules: { type: 'flat', amountCents: 250000 },
			isActive: 1
		});
	}

	const coupons = await db.select().from(schema.coupon);
	if (coupons.length === 0) {
		await db.insert(schema.coupon).values({
			code: 'MARIESTA10',
			type: 'percent',
			value: 10,
			minSubtotalCents: 500000
		});
	}

	await db
		.insert(schema.setting)
		.values([
			{ key: 'store_name', value: 'Cardinal' },
			{
				key: 'cod_copy',
				value: 'Pay the courier on delivery. Bank transfer orders await manual confirmation.'
			},
			{ key: 'cod_fee_cents', value: '250' },
			{
				key: 'bank_transfer_instructions',
				value:
					'KBZ Bank — Account: 123-456-789 (Cardinal LLC).\nTransfer the exact order total in MMK or USD equivalent and put your order number in the transfer note.'
			},
			{ key: 'fx_usd_mmk', value: '2100' }
		])
		.onConflictDoNothing();

	const rootSlugs = STORE_ROOT_CATEGORIES.map((c) => c.slug);

	let n = 0;
	for (const lineage of lineages) {
		for (let i = 1; i <= 18; i++) {
			n++;
			const slug = `${lineage}-piece-${i}`;
			const title = `${lineage.charAt(0).toUpperCase() + lineage.slice(1)} Piece ${i}`;
			const [existing] = await db
				.select()
				.from(schema.product)
				.where(eq(schema.product.slug, slug));
			if (existing) continue;

			const [product] = await db
				.insert(schema.product)
				.values({
					slug,
					title,
					description: `MARIESTA Cardinal ${lineage} lineage tag · item ${i}.`,
					lineageTag: lineage,
					status: 'active',
					searchDocument: `${title} ${slug}`,
					avgRating: 4 + (i % 10) / 10,
					reviewCount: i % 7
				})
				.returning();

			const catSlug = rootSlugs[i % rootSlugs.length];
			const catId = catMap.get(catSlug);
			if (catId) {
				await db
					.insert(schema.productCategory)
					.values({ productId: product.id, categoryId: catId });
			}

			const [variant] = await db
				.insert(schema.productVariant)
				.values({
					productId: product.id,
					sku: `SKU-${lineage.toUpperCase()}-${i}`,
					priceCents: 1999 + i * 250,
					stockQty: 5 + (i % 12),
					lowStockThreshold: 3
				})
				.returning();

			await db.insert(schema.inventoryLedger).values({
				variantId: variant.id,
				delta: variant.stockQty,
				reason: 'seed_initial',
				refType: 'seed',
				refId: String(product.id)
			});

			await db.insert(schema.productImage).values({
				productId: product.id,
				storageKey: `seed/${slug}.webp`,
				alt: title,
				sortOrder: 0
			});
		}
	}

	const [decoy] = await db.select().from(schema.staffGroup).where(eq(schema.staffGroup.slug, 'owners'));
	if (decoy) {
		const members = await db
			.select({ userId: schema.staffGroupMember.userId })
			.from(schema.staffGroupMember)
			.where(eq(schema.staffGroupMember.groupId, decoy.id));
		if (members.length === 0) {
			await db.delete(schema.staffGroup).where(eq(schema.staffGroup.id, decoy.id));
		}
	}

	let [featured] = await db
		.select()
		.from(schema.featuredCollection)
		.where(eq(schema.featuredCollection.slug, 'staff-picks'));
	if (!featured) {
		[featured] = await db
			.insert(schema.featuredCollection)
			.values({ slug: 'staff-picks', title: 'Staff picks', sortOrder: 0, lineageTag: 'genesis' })
			.returning();
	}
	const pickProducts = await db.select({ id: schema.product.id }).from(schema.product).limit(8);
	for (let i = 0; i < pickProducts.length; i++) {
		await db
			.insert(schema.featuredCollectionProduct)
			.values({ collectionId: featured.id, productId: pickProducts[i].id, sortOrder: i })
			.onConflictDoNothing({
				target: [
					schema.featuredCollectionProduct.collectionId,
					schema.featuredCollectionProduct.productId
				]
			});
	}

	const guestToken = 'dev-guest-cart';
	let [guestCart] = await db.select().from(schema.cart).where(eq(schema.cart.guestToken, guestToken));
	if (!guestCart) {
		[guestCart] = await db.insert(schema.cart).values({ guestToken }).returning();
	}
	const [demoVariant] = await db.select().from(schema.productVariant).limit(1);
	if (demoVariant && guestCart) {
		await db
			.insert(schema.cartLine)
			.values({ cartId: guestCart.id, variantId: demoVariant.id, qty: 1 })
			.onConflictDoNothing({
				target: [schema.cartLine.cartId, schema.cartLine.variantId]
			});
	}

	const demoOrderNumber = 'DEV-GUEST-0001';
	const [existingDemoOrder] = await db
		.select({ id: schema.order.id })
		.from(schema.order)
		.where(eq(schema.order.orderNumber, demoOrderNumber));
	if (!existingDemoOrder && demoVariant) {
		const [demoProduct] = await db
			.select()
			.from(schema.product)
			.where(eq(schema.product.id, demoVariant.productId));
		const subtotal = demoVariant.priceCents;
		const [demoOrder] = await db
			.insert(schema.order)
			.values({
				orderNumber: demoOrderNumber,
				guestEmail: 'guest@example.dev',
				status: 'shipped',
				paymentStatus: 'paid_manual',
				subtotalCents: subtotal,
				totalCents: subtotal,
				shippingAddress: {
					line1: '12 Seed Street',
					city: 'Yangon',
					postal: '11181',
					country: 'MM'
				},
				paymentMethod: 'cod'
			})
			.returning();
		const [line] = await db
			.insert(schema.orderLine)
			.values({
				orderId: demoOrder.id,
				variantId: demoVariant.id,
				titleSnapshot: demoProduct?.title ?? 'Demo item',
				skuSnapshot: demoVariant.sku,
				unitPriceCents: demoVariant.priceCents,
				qty: 1
			})
			.returning();
		await db.insert(schema.orderEvent).values({
			orderId: demoOrder.id,
			type: 'placed',
			payload: { source: 'seed' }
		});
		await db.insert(schema.shipment).values({
			orderId: demoOrder.id,
			label: 'Seed shipment',
			carrier: 'local',
			trackingNumber: 'DEV-TRACK-1',
			shippedAt: new Date()
		});
		await db.insert(schema.paymentIntent).values({
			orderId: demoOrder.id,
			provider: 'manual',
			status: 'succeeded',
			amountCents: subtotal
		});
		void line;
	}

	console.log(`Seeded ${n} product slots across ${STORE_ROOT_CATEGORIES.length} categories.`);
}

main().catch((e) => {
	console.error(e);
	process.exit(1);
});
