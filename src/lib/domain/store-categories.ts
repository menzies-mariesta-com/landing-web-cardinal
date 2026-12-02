/** Canonical storefront category tree (DB `category` rows). Lineage (relic/archive/genesis) is separate on `product`. */

export type StoreCategoryDef = {
	slug: string;
	name: string;
	sortOrder: number;
	description?: string;
};

export const STORE_ROOT_CATEGORIES: StoreCategoryDef[] = [
	{ slug: 'tech', name: 'Tech', sortOrder: 10, description: 'Electronics, gadgets, and accessories.' },
	{ slug: 'fashion', name: 'Fashion', sortOrder: 20, description: 'Clothing, shoes, and style.' },
	{ slug: 'cosmetic', name: 'Cosmetic', sortOrder: 30, description: 'Beauty, skincare, and personal care.' },
	{ slug: 'stationary', name: 'Stationary', sortOrder: 40, description: 'Paper goods, office, and school supplies.' },
	{ slug: 'home-living', name: 'Home & Living', sortOrder: 50, description: 'Furniture, décor, and household essentials.' },
	{ slug: 'sports-outdoors', name: 'Sports & Outdoors', sortOrder: 60, description: 'Fitness, recreation, and outdoor gear.' },
	{ slug: 'books-media', name: 'Books & Media', sortOrder: 70, description: 'Books, music, film, and collectibles.' },
	{ slug: 'food-beverage', name: 'Food & Beverage', sortOrder: 80, description: 'Pantry, snacks, and specialty foods.' },
	{ slug: 'toys-games', name: 'Toys & Games', sortOrder: 90, description: 'Games, puzzles, and play.' },
	{ slug: 'health-wellness', name: 'Health & Wellness', sortOrder: 100, description: 'Supplements, self-care, and wellness.' },
	{ slug: 'automotive', name: 'Automotive', sortOrder: 110, description: 'Car care and travel accessories.' },
	{ slug: 'pets', name: 'Pets', sortOrder: 120, description: 'Food, toys, and care for companion animals.' }
];

export const STORE_SUBCATEGORIES: (StoreCategoryDef & { parent: string })[] = [
	{ slug: 'phones-tablets', name: 'Phones & Tablets', parent: 'tech', sortOrder: 1 },
	{ slug: 'computers', name: 'Computers', parent: 'tech', sortOrder: 2 },
	{ slug: 'audio', name: 'Audio', parent: 'tech', sortOrder: 3 },
	{ slug: 'smart-home', name: 'Smart Home', parent: 'tech', sortOrder: 4 },
	{ slug: 'mens-fashion', name: "Men's Fashion", parent: 'fashion', sortOrder: 1 },
	{ slug: 'womens-fashion', name: "Women's Fashion", parent: 'fashion', sortOrder: 2 },
	{ slug: 'footwear', name: 'Footwear', parent: 'fashion', sortOrder: 3 },
	{ slug: 'accessories', name: 'Accessories', parent: 'fashion', sortOrder: 4 },
	{ slug: 'skincare', name: 'Skincare', parent: 'cosmetic', sortOrder: 1 },
	{ slug: 'makeup', name: 'Makeup', parent: 'cosmetic', sortOrder: 2 },
	{ slug: 'fragrance', name: 'Fragrance', parent: 'cosmetic', sortOrder: 3 },
	{ slug: 'hair-care', name: 'Hair Care', parent: 'cosmetic', sortOrder: 4 },
	{ slug: 'notebooks', name: 'Notebooks & Journals', parent: 'stationary', sortOrder: 1 },
	{ slug: 'writing', name: 'Writing Instruments', parent: 'stationary', sortOrder: 2 },
	{ slug: 'office-supplies', name: 'Office Supplies', parent: 'stationary', sortOrder: 3 },
	{ slug: 'art-craft', name: 'Art & Craft', parent: 'stationary', sortOrder: 4 },
	{ slug: 'kitchen', name: 'Kitchen', parent: 'home-living', sortOrder: 1 },
	{ slug: 'bed-bath', name: 'Bed & Bath', parent: 'home-living', sortOrder: 2 },
	{ slug: 'decor', name: 'Décor', parent: 'home-living', sortOrder: 3 }
];

/** Slugs from an older seed that mixed lineage names into categories. */
export const RETIRED_CATEGORY_SLUGS = [
	'archives',
	'genesis-lab',
	'objects',
	'apparel',
	'outerwear',
	'tops',
	'bags',
	'jewelry'
] as const;