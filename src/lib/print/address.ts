import type { AddressSnapshot } from '#lib/server/db/schema/commerce.ts';

export function formatAddressLines(addr: AddressSnapshot): string[] {
	const lines: string[] = [addr.line1];
	if (addr.line2) lines.push(addr.line2);
	const cityLine = [addr.city, addr.state, addr.postal].filter(Boolean).join(', ');
	if (cityLine) lines.push(cityLine);
	lines.push(addr.country);
	if (addr.phone) lines.push(addr.phone);
	return lines;
}