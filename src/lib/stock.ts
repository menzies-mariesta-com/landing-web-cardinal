export function stockLabel(qty: number, reserved: number, threshold: number): string {
	const available = qty - reserved;
	if (available <= 0) return 'Out of stock';
	if (available <= threshold) return 'Low stock';
	return 'In stock';
}