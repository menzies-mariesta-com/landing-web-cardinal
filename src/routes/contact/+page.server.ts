import { fail } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { submitSupportRequest } from '#lib/server/contact/submit-support-request.ts';

export const load: PageServerLoad = async ({ parent }) => {
	const { user } = await parent();
	return {
		prefill: user
			? { name: user.name?.trim() ?? '', email: user.email?.trim() ?? '' }
			: { name: '', email: '' }
	};
};

export const actions: Actions = {
	submit: async (event) => {
		const fd = await event.request.formData();
		const result = await submitSupportRequest(event.request, fd);

		if (result.ok) {
			return { success: true as const };
		}

		const payload = {
			success: false as const,
			message: result.message,
			fields: result.fields,
			fieldErrors: result.fieldErrors,
			rateLimited: result.status === 429
		};

		return fail(result.status, payload);
	}
};