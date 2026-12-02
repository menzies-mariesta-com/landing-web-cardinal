/** Storefront testing checklist slugs from scripts/checklists/manifest.json (TST). */
export const TST_CHECKS = ['unit-load', 'action-test', 'a11y-e2e', 'visual-reg'] as const;

export type TstCheck = (typeof TST_CHECKS)[number];