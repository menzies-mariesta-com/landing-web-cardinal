import type { AddressSnapshot } from '#lib/server/db/schema/commerce.ts';

const MM_CITY_ALIASES: Record<string, string> = {
	ygn: 'Yangon',
	yangon: 'Yangon',
	rgn: 'Yangon',
	mdy: 'Mandalay',
	mandalay: 'Mandalay',
	npt: 'Naypyidaw',
	naypyidaw: 'Naypyidaw',
	naypyitaw: 'Naypyidaw'
};

const MM_REGION_ALIASES: Record<string, string> = {
	yangon: 'Yangon Region',
	'mandalay region': 'Mandalay Region',
	'shan state': 'Shan State'
};

function titleCaseWords(value: string): string {
	return value
		.split(/\s+/)
		.filter(Boolean)
		.map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
		.join(' ');
}

/** Normalize Myanmar checkout address fields (unicode, aliases) before persistence. */
export function normalizeCheckoutAddress(input: AddressSnapshot): AddressSnapshot {
	const country = (input.country ?? 'MM').trim().toUpperCase();
	const line1 = input.line1.normalize('NFKC').trim().replace(/\s+/g, ' ');
	const line2 = input.line2?.normalize('NFKC').trim().replace(/\s+/g, ' ') || undefined;
	const postal = input.postal.trim();

	let city = input.city.normalize('NFKC').trim().replace(/\s+/g, ' ');
	let state = input.state?.normalize('NFKC').trim().replace(/\s+/g, ' ') || undefined;

	if (country === 'MM') {
		const cityKey = city.toLowerCase();
		if (MM_CITY_ALIASES[cityKey]) city = MM_CITY_ALIASES[cityKey];
		else city = titleCaseWords(city);

		if (state) {
			const stateKey = state.toLowerCase();
			state = MM_REGION_ALIASES[stateKey] ?? titleCaseWords(state);
		}
	}

	const phone = input.phone?.replace(/\s/g, '').trim() || undefined;

	return {
		...input,
		line1,
		line2,
		city,
		state,
		postal,
		country,
		phone
	};
}
