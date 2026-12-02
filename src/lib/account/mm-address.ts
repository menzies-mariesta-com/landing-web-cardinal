export type MmAddressFields = {
	line1: string;
	city: string;
	postal: string;
	country?: string;
	phone?: string;
};

export type MmAddressValidationResult =
	| { ok: true }
	| { ok: false; field: keyof MmAddressFields; message: string };

const MM_POSTAL = /^\d{5}$/;
const MM_PHONE = /^(\+?95|0)?[9]\d{7,9}$/;

/** Lightweight Myanmar address rules for account and checkout parity. */
export function validateMmAddress(input: MmAddressFields): MmAddressValidationResult {
	const country = (input.country ?? 'MM').trim().toUpperCase();
	const line1 = input.line1.trim();
	const city = input.city.trim();
	const postal = input.postal.trim();
	const phone = (input.phone ?? '').trim();

	if (!line1 || line1.length < 4) {
		return { ok: false, field: 'line1', message: 'Enter a street or building address (at least 4 characters).' };
	}
	if (!city || city.length < 2) {
		return { ok: false, field: 'city', message: 'Enter township or city.' };
	}
	if (country === 'MM' && !MM_POSTAL.test(postal)) {
		return {
			ok: false,
			field: 'postal',
			message: 'Myanmar postal codes use 5 digits (e.g. 11181).'
		};
	}
	if (phone && country === 'MM' && !MM_PHONE.test(phone.replace(/\s/g, ''))) {
		return {
			ok: false,
			field: 'phone',
			message: 'Use a Myanmar mobile number starting with 09 or +95.'
		};
	}
	return { ok: true };
}