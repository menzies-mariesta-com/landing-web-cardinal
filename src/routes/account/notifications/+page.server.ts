import type { Actions, PageServerLoad } from './$types';
import {
	listNotificationsForUser,
	markAllNotificationsRead,
	markNotificationRead
} from '#lib/server/notifications/index.ts';

export const load: PageServerLoad = async ({ parent }) => {
	const { user } = await parent();
	const notifications = await listNotificationsForUser(user.id);
	return { notifications };
};

export const actions: Actions = {
	read: async (event) => {
		const user = event.locals.user!;
		const id = Number((await event.request.formData()).get('id'));
		if (Number.isFinite(id)) await markNotificationRead(user.id, id);
		return { read: true };
	},
	readAll: async (event) => {
		await markAllNotificationsRead(event.locals.user!.id);
		return { readAll: true };
	}
};