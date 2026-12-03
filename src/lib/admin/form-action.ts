import { deserialize } from '$app/forms';

export class AdminFormActionError extends Error {
	constructor(message: string) {
		super(message);
		this.name = 'AdminFormActionError';
	}
}

/** POST a SvelteKit form action without full-page navigation. */
export async function submitPageAction<T extends Record<string, unknown> = Record<string, unknown>>(
	action: string,
	fields: Record<string, string | string[]>
): Promise<T> {
	const body = new FormData();
	for (const [name, value] of Object.entries(fields)) {
		if (Array.isArray(value)) {
			for (const entry of value) body.append(name, entry);
		} else {
			body.set(name, value);
		}
	}
	const res = await fetch(`?/${action}`, {
		method: 'POST',
		body,
		headers: {
			accept: 'application/json',
			'x-sveltekit-action': 'true'
		}
	});
	const payload = deserialize(await res.text());
	if (payload.type === 'failure') {
		const msg =
			payload.data && typeof payload.data === 'object' && 'message' in payload.data
				? String(payload.data.message)
				: 'Action failed';
		throw new AdminFormActionError(msg);
	}
	if (payload.type === 'error') {
		throw new AdminFormActionError(payload.error?.message ?? 'Action failed');
	}
	if (payload.type === 'success') {
		return (payload.data ?? {}) as T;
	}
	if (payload.type === 'redirect') {
		return {} as T;
	}
	throw new AdminFormActionError('Unexpected action response');
}