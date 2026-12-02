import { fail } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { validateMmAddress } from '#lib/account/mm-address.ts';
import { parsePageParam, slicePage } from '#lib/account/pagination.ts';
import { setDefaultAddress } from '#lib/server/account/addresses.ts';
import { db } from '#lib/server/db/index.ts';
import * as s from '#lib/server/db/schema';
import { and, eq } from 'drizzle-orm';

export const load: PageServerLoad = async ({ parent, url }) => {
	const { user } = await parent();
	const all = await db.select().from(s.address).where(eq(s.address.userId, user.id));
	const { page, pageSize } = parsePageParam(url.searchParams.get('page'));
	const { slice, total, page: p, pageSize: size } = slicePage(all, page);
	return { addresses: slice, page: p, pageSize: size, totalAddresses: total };
};

export const actions: Actions = {
	create: async (event) => {
		const user = event.locals.user!;
		const fd = await event.request.formData();
		const fields = {
			line1: String(fd.get('line1') ?? ''),
			city: String(fd.get('city') ?? ''),
			postal: String(fd.get('postal') ?? ''),
			country: String(fd.get('country') ?? 'MM'),
			phone: String(fd.get('phone') ?? '')
		};
		const validation = validateMmAddress(fields);
		if (!validation.ok) {
			return fail(400, { message: validation.message, field: validation.field });
		}
		const isFirst =
			(
				await db
					.select({ id: s.address.id })
					.from(s.address)
					.where(eq(s.address.userId, user.id))
					.limit(1)
			).length === 0;
		await db.insert(s.address).values({
			userId: user.id,
			label: String(fd.get('label') ?? 'Home'),
			line1: fields.line1,
			city: fields.city,
			postal: fields.postal,
			country: fields.country,
			phone: fields.phone,
			isDefault: isFirst ? 1 : 0
		});
		return { saved: true };
	},
	delete: async (event) => {
		const user = event.locals.user!;
		const fd = await event.request.formData();
		const id = Number(fd.get('addressId'));
		const confirm = String(fd.get('confirm') ?? '');
		if (confirm !== 'DELETE') return fail(400, { message: 'Type DELETE to remove this address.' });
		if (!Number.isFinite(id)) return fail(400, { message: 'Invalid address' });
		await db
			.delete(s.address)
			.where(and(eq(s.address.userId, user.id), eq(s.address.id, id)));
		return { deleted: true };
	},
	setDefault: async (event) => {
		const user = event.locals.user!;
		const id = Number((await event.request.formData()).get('addressId'));
		if (!Number.isFinite(id)) return fail(400, { message: 'Invalid address' });
		try {
			await setDefaultAddress(user.id, id);
		} catch {
			return fail(404, { message: 'Address not found' });
		}
		return { defaultSet: true };
	}
};