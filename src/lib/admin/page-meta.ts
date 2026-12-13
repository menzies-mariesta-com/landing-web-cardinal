export const adminShellHeaderClass =
	'flex h-14 shrink-0 items-center gap-2 border-b border-border bg-surface px-4';

export type AdminPageMeta = {
	title: string;
	description: string;
};

const pages: Record<string, AdminPageMeta> = {
	'/admin': {
		title: 'Dashboard',
		description: 'You oversee the store and manage sellers. Sellers change products, stock, and orders.'
	},
	'/admin/products': {
		title: 'Products',
		description: 'Catalog, pricing, inventory, and lineage tags.'
	},
	'/admin/categories': {
		title: 'Categories',
		description: 'Browse hierarchy and add storefront categories.'
	},
	'/admin/orders': {
		title: 'Orders',
		description: 'All customer orders with payment and fulfillment status.'
	},
	'/admin/returns': {
		title: 'Returns',
		description: 'Return requests awaiting approval or rejection.'
	},
	'/admin/reviews': {
		title: 'Reviews',
		description: 'Moderate customer ratings before they go live.'
	},
	'/admin/promos': {
		title: 'Promotions',
		description: 'Coupon codes and discount rules.'
	},
	'/admin/settings': {
		title: 'Settings',
		description: 'Store name, checkout copy, and global options.'
	},
	'/admin/import': {
		title: 'Import CSV',
		description: 'Bulk-create products from a spreadsheet export.'
	},
	'/admin/team': {
		title: 'Team & permissions',
		description: 'Invite admins and sellers. Admins manage people. Sellers change the catalog.'
	},
	'/admin/featured': {
		title: 'Featured collections',
		description: 'Curate storefront hero picks and ordered product lists.'
	},
	'/admin/audit': {
		title: 'Audit log',
		description: 'Staff actions across catalog, orders, settings, and team.'
	},
	'/admin/partnership': {
		title: 'Partnership program',
		description: 'Sell page content and seller applications.'
	},
	'/admin/membership': {
		title: 'Plans',
		description: 'Publish consumer membership and seller plans. Seller plans show on pricing.'
	},
	'/admin/organizations': {
		title: 'Seller organizations',
		description: 'Marketplace shops, suspension, and platform org.'
	},
	'/admin/moderation': {
		title: 'Listing moderation',
		description: 'Approve draft products from marketplace sellers.'
	}
};

const CATALOG_OVERSIGHT_PREFIXES = [
	'/admin/products',
	'/admin/categories',
	'/admin/orders',
	'/admin/returns',
	'/admin/reviews',
	'/admin/promos',
	'/admin/import',
	'/admin/featured'
];

export function catalogOversightPath(pathname: string): boolean {
	return CATALOG_OVERSIGHT_PREFIXES.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));
}

export function adminPageMeta(pathname: string): AdminPageMeta {
	if (pages[pathname]) return pages[pathname];
	if (/^\/admin\/orders\/\d+$/.test(pathname)) {
		return {
			title: 'Order detail',
			description: 'Payment confirmation, processing, shipping, and timeline.'
		};
	}
	return { title: 'Admin', description: '' };
}

export const adminNavLinks = [
	{ href: '/admin', label: 'Dashboard' },
	{ href: '/admin/products', label: 'Products' },
	{ href: '/admin/categories', label: 'Categories' },
	{ href: '/admin/orders', label: 'Orders' },
	{ href: '/admin/returns', label: 'Returns' },
	{ href: '/admin/reviews', label: 'Reviews' },
	{ href: '/admin/promos', label: 'Promos' },
	{ href: '/admin/settings', label: 'Settings' },
	{ href: '/admin/import', label: 'Import CSV' },
	{ href: '/admin/team', label: 'Team' },
	{ href: '/admin/featured', label: 'Featured' },
	{ href: '/admin/audit', label: 'Audit log' },
	{ href: '/admin/partnership', label: 'Partnership' },
	{ href: '/admin/membership', label: 'Plans' },
	{ href: '/admin/organizations', label: 'Organizations' },
	{ href: '/admin/moderation', label: 'Moderation' }
] as const;

export function adminNavActive(pathname: string, href: string): boolean {
	if (href === '/admin') return pathname === '/admin';
	if (href === '/admin/orders') return pathname === '/admin/orders' || /^\/admin\/orders\//.test(pathname);
	return pathname === href || pathname.startsWith(`${href}/`);
}