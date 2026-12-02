/** Admin UX checklist slugs from scripts/checklists/manifest.json (ADM). */
export const ADMIN_UX_CHECKS = [
	'bulk-actions',
	'filters',
	'audit-trail',
	'keyboard',
	'confirm-money',
	'empty-queue',
	'responsive-table',
	'export-csv',
	'print-preview',
	'permission-hint',
	'undo-soft',
	'datetime-local',
	'sticky-save',
	'image-upload-progress'
] as const;

export type AdminUxCheck = (typeof ADMIN_UX_CHECKS)[number];