import { toasts } from '#lib/ui/toast.svelte.ts';

const SUCCESS_FLAGS: { key: string; title: string; message?: string }[] = [
	{ key: 'success', title: 'Added to cart', message: 'This item is in your cart.' },
	{ key: 'wishlistToggled', title: 'Wishlist updated', message: 'Your saved items were updated.' },
	{ key: 'reviewPending', title: 'Review submitted', message: 'Thanks — we’ll publish it after moderation.' },
	{ key: 'questionAdded', title: 'Question sent', message: 'We’ll notify you when it’s answered.' },
	{ key: 'updated', title: 'Cart updated', message: 'Quantity saved.' },
	{ key: 'removed', title: 'Item removed', message: 'That line was removed from your cart.' },
	{ key: 'created', title: 'Created', message: 'Your entry was saved.' },
	{ key: 'saved', title: 'Saved', message: 'Changes were stored successfully.' },
	{ key: 'adjusted', title: 'Stock updated', message: 'Inventory quantity changed.' },
	{ key: 'mediaUpdated', title: 'Media saved', message: 'Images or video were attached.' },
	{ key: 'imageSet', title: 'Category image saved', message: 'The home marquee will show this tile.' },
	{ key: 'shipped', title: 'Marked as shipped', message: 'Tracking details were recorded.' },
	{ key: 'cancelled', title: 'Order cancelled', message: 'The order status was updated.' },
	{ key: 'accepted', title: 'Invite accepted', message: 'Welcome to the team.' },
	{ key: 'imported', title: 'Import finished', message: 'Catalog rows were processed.' },
	{ key: 'invited', title: 'Invite sent', message: 'Your teammate will get an email shortly.' },
	{ key: 'updated', title: 'Updated', message: 'Changes were saved.' },
	{ key: 'revoked', title: 'Revoked', message: 'That invite is no longer active.' }
];

function successFromData(data: Record<string, unknown>) {
	for (const row of SUCCESS_FLAGS) {
		if (data[row.key]) {
			toasts.push({ variant: 'success', title: row.title, message: row.message });
			return true;
		}
	}
	if (data.ok === true) {
		toasts.push({ variant: 'success', title: 'Done', message: 'Action completed successfully.' });
		return true;
	}
	return false;
}

/** Map SvelteKit page.form + status to a toast after form actions. */
export function notifyFromPageForm(form: unknown, httpStatus: number) {
	if (form == null) return;

	if (httpStatus >= 400) {
		const data = typeof form === 'object' ? (form as Record<string, unknown>) : {};
		const message =
			(typeof data.message === 'string' && data.message) ||
			'Something went wrong. Please check the form and try again.';
		toasts.push({ variant: 'error', title: 'Couldn’t complete that', message });
		return;
	}

	if (typeof form !== 'object') return;

	const data = form as Record<string, unknown>;

	if ('type' in data && (data.type === 'failure' || data.type === 'error')) {
		const payload = (data.data as Record<string, unknown> | undefined) ?? {};
		const message =
			(typeof payload.message === 'string' && payload.message) ||
			'Something went wrong. Please try again.';
		toasts.push({ variant: 'error', title: 'Couldn’t complete that', message });
		return;
	}

	if ('type' in data && data.type === 'success' && data.data && typeof data.data === 'object') {
		successFromData(data.data as Record<string, unknown>);
		return;
	}

	successFromData(data);
}