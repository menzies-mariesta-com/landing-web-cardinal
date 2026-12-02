import { z } from 'zod';
import { SHOP_DISPLAY_CURRENCIES } from '#lib/domain/currency.ts';
import { isAnalyticsEventName } from '#lib/analytics/events.ts';

const mimeImage = z.string().refine((s) => s.startsWith('image/'), 'Images only');

export const presignBodySchema = z.object({
	contentType: z.string().min(3).max(120),
	contentLength: z.number().int().positive(),
	productId: z.number().int().positive().optional(),
	categoryId: z.number().int().positive().optional(),
	scope: z.enum(['category', 'product']).optional(),
});

export const avatarPresignBodySchema = z.object({
	contentType: mimeImage,
	contentLength: z.number().int().positive().max(2 * 1024 * 1024),
});

export const reviewPresignBodySchema = z.object({
	contentType: mimeImage,
	contentLength: z.number().int().positive().max(4 * 1024 * 1024),
	productId: z.number().int().positive(),
});

export const currencyBodySchema = z.object({
	currency: z.enum(SHOP_DISPLAY_CURRENCIES),
});

export const shopConsentBodySchema = z.object({
	choice: z.enum(['all', 'essential']),
});

export const checkoutPreviewBodySchema = z.object({
	shippingMethodId: z.number().int().positive(),
	coupon: z.string().max(64).optional(),
	country: z.string().max(8).optional(),
	state: z.string().max(64).optional(),
	payment: z.string().max(32).optional(),
});

const analyticsValue = z.union([z.string(), z.number(), z.boolean(), z.null(), z.undefined()]);

export const analyticsEventBodySchema = z.object({
	name: z.string().refine(isAnalyticsEventName, 'Unknown event'),
	payload: z.record(z.string(), analyticsValue).optional(),
	path: z.string().max(512).optional(),
});

export const searchAutocompleteQuerySchema = z.object({
	q: z.string().max(120).optional(),
});