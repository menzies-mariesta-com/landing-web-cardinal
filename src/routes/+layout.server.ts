import type { LayoutServerLoad } from './$types';
import { listCategories } from '#lib/server/catalog/index.ts';
import { getOrCreateCart, countCartItems, mergeGuestCartIntoUser } from '#lib/server/cart/index.ts';
import { GUEST_CART_COOKIE } from '#lib/server/cart/constants.ts';
import { isAdminRole } from '#lib/server/guards.ts';
import { getEffectiveAdminPermissions } from '#lib/server/admin/permissions.ts';
import { getSetting } from '#lib/server/settings/index.ts';
import {
	DEFAULT_USD_MMK_RATE,
	DISPLAY_CURRENCY_COOKIE,
	SETTING_FX_USD_MMK,
	parseShopDisplayCurrency,
	parseUsdMmkRate
} from '#lib/domain/currency.ts';
import { getCatalogBaseCurrency } from '#lib/server/currency/catalog-base.ts';
import { isSettingEnabled, SETTING_FEATURE_MULTI_CURRENCY } from '#lib/domain/settings-keys.ts';
import { buildCategoryTree } from '#lib/domain/category-tree.ts';
import { readCompareSlugs, readConsent } from '#lib/server/shop/preference-cookies.ts';

export const load: LayoutServerLoad = async (event) => {
	const userId = event.locals.user?.id;
	let guestToken = event.locals.guestCartToken;

	if (userId && guestToken) {
		await mergeGuestCartIntoUser(guestToken, userId);
		event.cookies.delete(GUEST_CART_COOKIE, { path: '/' });
		guestToken = undefined;
	}

	const cart = await getOrCreateCart(userId, guestToken);
	if (!userId && cart.guestToken && cart.guestToken !== guestToken) {
		event.cookies.set(GUEST_CART_COOKIE, cart.guestToken, {
			path: '/',
			httpOnly: true,
			sameSite: 'lax',
			secure: event.url.protocol === 'https:',
			maxAge: 60 * 60 * 24 * 30
		});
	}

	const cartCount = await countCartItems(cart.id);
	const categories = await listCategories();

	let isAdmin = false;
	if (event.locals.user && isAdminRole(event.locals.role)) {
		const perms = await getEffectiveAdminPermissions(event.locals.user.id, event.locals.role);
		isAdmin = perms.size > 0;
	}
	const categoryTree = buildCategoryTree(
		categories.map((c) => ({
			id: c.id,
			parentId: c.parentId,
			slug: c.slug,
			name: c.name,
			path: c.path
		}))
	);

	const cookieConsent = readConsent(event.cookies);
	const catalogBaseCurrency = await getCatalogBaseCurrency();
	const cookieCurrency = event.cookies.get(DISPLAY_CURRENCY_COOKIE);
	const displayCurrency = cookieCurrency
		? parseShopDisplayCurrency(cookieCurrency)
		: catalogBaseCurrency;
	const compareSlugs = readCompareSlugs(event.cookies);
	const usdToMmk = parseUsdMmkRate(await getSetting(SETTING_FX_USD_MMK, String(DEFAULT_USD_MMK_RATE)));
	const multiCurrencyEnabled = isSettingEnabled(
		await getSetting(SETTING_FEATURE_MULTI_CURRENCY, '0')
	);

	return {
		displayCurrency,
		multiCurrencyEnabled,
		usdToMmk,
		catalogBaseCurrency,
		cartId: cart.id,
		cartCount,
		categoryTree,
		cookieConsent,
		compareCount: compareSlugs.length,
		user: event.locals.user
			? { id: event.locals.user.id, name: event.locals.user.name, email: event.locals.user.email }
			: null,
		isAdmin
	};
};