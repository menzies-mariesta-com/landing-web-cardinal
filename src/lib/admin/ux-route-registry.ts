import type { AdminUxCheck } from '#lib/admin/ux-checks.ts';

const LAYOUT_CHECKS = [
	'keyboard',
	'permission-hint',
	'audit-trail',
	'datetime-local'
] as const satisfies readonly AdminUxCheck[];

function withLayout(extra: readonly AdminUxCheck[]): AdminUxCheck[] {
	return [...new Set<AdminUxCheck>([...LAYOUT_CHECKS, ...extra])];
}

export function adminUxRouteLabel(pathname: string): string {
	if (/^\/admin\/orders\/\d+$/.test(pathname)) return '/admin/orders/[id]';
	return pathname;
}

/** Merge layout guarantees with page-specific ADM checks for acceptance beacons. */
export function adminUxImplementedForPath(pathname: string): AdminUxCheck[] {
	const route = adminUxRouteLabel(pathname);
	if (route === '/admin') {
		return withLayout(['empty-queue', 'responsive-table', 'filters', 'bulk-actions']);
	}
	if (route === '/admin/products') {
		return withLayout([
			'bulk-actions',
			'filters',
			'empty-queue',
			'responsive-table',
			'export-csv',
			'print-preview',
			'sticky-save',
			'image-upload-progress',
			'undo-soft'
		]);
	}
	if (route === '/admin/categories') {
		return withLayout([
			'bulk-actions',
			'filters',
			'empty-queue',
			'responsive-table',
			'sticky-save',
			'image-upload-progress'
		]);
	}
	if (route === '/admin/orders') {
		return withLayout([
			'bulk-actions',
			'filters',
			'empty-queue',
			'responsive-table',
			'export-csv',
			'print-preview'
		]);
	}
	if (route === '/admin/orders/[id]') {
		return withLayout(['confirm-money', 'print-preview', 'responsive-table', 'sticky-save', 'audit-trail']);
	}
	if (route === '/admin/returns') {
		return withLayout(['bulk-actions', 'filters', 'empty-queue', 'responsive-table', 'confirm-money']);
	}
	if (route === '/admin/reviews') {
		return withLayout(['bulk-actions', 'filters', 'empty-queue', 'undo-soft']);
	}
	if (route === '/admin/promos') {
		return withLayout(['bulk-actions', 'filters', 'empty-queue', 'responsive-table', 'confirm-money', 'sticky-save']);
	}
	if (route === '/admin/settings') {
		return withLayout(['confirm-money', 'sticky-save']);
	}
	if (route === '/admin/import') {
		return withLayout(['sticky-save', 'responsive-table', 'filters', 'empty-queue']);
	}
	if (route === '/admin/team') {
		return withLayout(['bulk-actions', 'filters', 'empty-queue', 'responsive-table']);
	}
	if (route === '/admin/featured') {
		return withLayout(['undo-soft', 'sticky-save', 'filters', 'empty-queue']);
	}
	if (route === '/admin/audit') {
		return withLayout(['filters', 'empty-queue', 'responsive-table', 'export-csv', 'audit-trail']);
	}
	return [...LAYOUT_CHECKS];
}