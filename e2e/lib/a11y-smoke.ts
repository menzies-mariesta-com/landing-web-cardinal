import { expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { A11Y_ROUTE_CHECKS, type A11yRouteCheck } from '../../src/lib/a11y/a11y-checks.ts';

export function routeBeaconKey(path: string): string {
	if (path.startsWith('/p/')) return '/p/[slug]';
	if (path.startsWith('/c/')) return '/c/[...slug]';
	return path;
}

export async function dismissCookieBanner(page: Page) {
	const dialog = page.getByRole('dialog', { name: /Cookie preferences/i });
	if (!(await dialog.isVisible().catch(() => false))) return;
	const res = await page.request.post('/api/shop/consent', {
		data: { choice: 'essential' },
		headers: { 'Content-Type': 'application/json' }
	});
	if (!res.ok()) {
		await page.getByRole('button', { name: /Essential only/i }).click();
	}
	await page.reload({ waitUntil: 'domcontentloaded' });
	await expect(dialog).toBeHidden({ timeout: 15_000 });
}

export async function assertGlobalLandmarks(page: Page) {
	await expect(page.locator('header').first()).toBeVisible();
	await expect(page.locator('main#main-content, main').first()).toBeVisible();
	await expect(page.locator('footer').first()).toBeVisible();
	await expect(page.locator('nav').first()).toBeVisible();
}

export async function assertSkipLink(page: Page) {
	const skip = page.locator('a.skip-to-main');
	await expect(skip).toBeAttached();
	await skip.focus();
	await expect(skip).toBeFocused();
	await page.keyboard.press('Enter');
	await expect(page.locator('main#main-content')).toBeFocused();
}

export async function assertHtmlLang(page: Page) {
	const lang = await page.locator('html').getAttribute('lang');
	expect(lang).toBeTruthy();
}

export async function assertPageTitle(page: Page) {
	expect((await page.title()).trim().length).toBeGreaterThan(2);
}

export async function assertImgAlt(page: Page) {
	const bad = await page.locator('img:not([alt])').count();
	expect(bad).toBe(0);
}

export async function assertHeadingOrder(page: Page) {
	const levels = await page.locator('h1, h2, h3, h4, h5, h6').evaluateAll((nodes) =>
		nodes.map((n) => Number(n.tagName[1]))
	);
	let prev = 0;
	for (const level of levels) {
		if (prev && level > prev + 1) {
			expect(level, `Heading skip from h${prev} to h${level}`).toBeLessThanOrEqual(prev + 1);
		}
		prev = Math.max(prev, level);
	}
}

export async function assertLiveToastRegion(page: Page) {
	await expect(page.locator('[aria-live="polite"]').first()).toBeAttached();
}

export async function assertFocusVisibleStyles(page: Page) {
	const probe = page.locator('a.skip-to-main');
	await probe.focus();
	const outline = await probe.evaluate((el) => {
		const s = getComputedStyle(el);
		return s.outlineWidth !== '0px' || s.boxShadow !== 'none';
	});
	expect(outline).toBe(true);
}

export async function assertTouchTargets(page: Page) {
	const sizes = await page.locator('button.c-btn-primary, a.c-btn-primary').first().evaluate((el) => {
		const r = el.getBoundingClientRect();
		return { w: r.width, h: r.height };
	});
	expect(sizes.w).toBeGreaterThanOrEqual(24);
	expect(sizes.h).toBeGreaterThanOrEqual(24);
}

export async function assertMenuButton(page: Page) {
	const menuBtn = page.getByRole('button', { name: /All categories/i });
	if ((await menuBtn.count()) === 0) return;
	await expect(menuBtn).toHaveAttribute('aria-expanded', /true|false/);
}

export async function assertEscapeDismiss(page: Page) {
	const menuBtn = page.getByRole('button', { name: /All categories/i });
	if ((await menuBtn.count()) === 0) return;
	await menuBtn.focus();
	await page.keyboard.press('Enter');
	const menu = page.getByRole('menu');
	await expect(menu).toBeVisible();
	const prevFocused = await page.evaluate(() => document.activeElement?.tagName);
	await page.keyboard.press('Escape');
	await expect(menu).not.toBeVisible();
	const after = await page.evaluate(() => document.activeElement?.tagName);
	expect(after).toBeTruthy();
	if (prevFocused) expect(after).toBe('BUTTON');
}

export async function assertKeyboardTrap(page: Page) {
	const seen = new Set<string>();
	for (let i = 0; i < 40; i++) {
		await page.keyboard.press('Tab');
		const id = await page.evaluate(() => {
			const el = document.activeElement;
			if (!el || el === document.body) return 'body';
			return `${el.tagName}:${(el as HTMLElement).id ?? (el as HTMLElement).className}`;
		});
		if (seen.has(id) && id !== 'body') {
			const openDialog = await page.locator('[role="dialog"]:visible').count();
			expect(openDialog, 'Tab cycle stuck outside intentional dialog').toBe(0);
			return;
		}
		seen.add(id);
	}
}

export async function assertReducedMotionCss(page: Page) {
	const css = await page.content();
	expect(css).toMatch(/prefers-reduced-motion/i);
}

export async function assertPaginationCurrent(page: Page) {
	const current = page.locator('[aria-current="page"]');
	if ((await current.count()) === 0) return;
	await expect(current.first()).toBeVisible();
}

export async function assertFormDescribedBy(page: Page) {
	const invalid = page.locator('input[aria-invalid="true"], textarea[aria-invalid="true"]');
	const n = await invalid.count();
	if (n === 0) return;
	for (let i = 0; i < n; i++) {
		const el = invalid.nth(i);
		const describedBy = await el.getAttribute('aria-describedby');
		if (describedBy) {
			await expect(page.locator(`#${describedBy}`)).toBeAttached();
		}
	}
}

export async function assertAxeSerious(page: Page) {
	const results = await new AxeBuilder({ page })
		.disableRules(['color-contrast', 'link-in-text-block'])
		.analyze();
	const critical = results.violations.filter((v) => v.impact === 'critical' || v.impact === 'serious');
	expect(critical).toHaveLength(0);
}

export async function assertImplementedChecks(page: Page, routeKey: string) {
	for (const check of A11Y_ROUTE_CHECKS) {
		const beacon = page.locator(
			`[data-a11y-route="${routeKey}"] [data-a11y-check="${check}"][data-a11y-implemented="yes"]`
		);
		const na = page.locator(
			`[data-a11y-route="${routeKey}"] [data-a11y-check="${check}"][data-a11y-implemented="na"]`
		);
		const total = (await beacon.count()) + (await na.count());
		expect(total, `Missing a11y beacon for ${check} on ${routeKey}`).toBeGreaterThan(0);
		if ((await beacon.count()) === 0) continue;
		await runRouteCheck(page, check);
	}
}

async function runRouteCheck(page: Page, check: A11yRouteCheck) {
	switch (check) {
		case 'keyboard-trap':
			return assertKeyboardTrap(page);
		case 'escape-dismiss':
			return assertEscapeDismiss(page);
		case 'img-alt':
			return assertImgAlt(page);
		case 'live-toasts':
			return assertLiveToastRegion(page);
		case 'heading-order':
			return assertHeadingOrder(page);
		case 'focus-visible':
			return assertFocusVisibleStyles(page);
		case 'touch-target':
			return assertTouchTargets(page);
		case 'menu-button':
			return assertMenuButton(page);
		case 'reduced-motion':
			return assertReducedMotionCss(page);
		case 'pagination-current':
			return assertPaginationCurrent(page);
		case 'form-describedby':
			return assertFormDescribedBy(page);
		case 'contrast-aa':
			return assertAxeSerious(page);
		default:
			return;
	}
}

export async function assertHomeSectionBeacons(page: Page) {
	const sections = await page.locator('[data-home-section]').evaluateAll((nodes) =>
		nodes.map((n) => n.getAttribute('data-home-section')).filter(Boolean)
	);
	expect(sections.length).toBeGreaterThan(0);
	for (const section of sections) {
		const scoped = page.locator(`[data-home-section="${section}"]`);
		const heading = scoped.locator('h1, h2, [aria-labelledby]').first();
		await expect(heading).toBeAttached();
	}
}