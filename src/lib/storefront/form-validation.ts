export type FieldError = { message: string };

export function validateEmail(value: string): FieldError | null {
	const trimmed = value.trim();
	if (!trimmed) return { message: 'Email is required' };
	if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) return { message: 'Enter a valid email address' };
	return null;
}

export function validateRequired(value: string, label: string): FieldError | null {
	if (!value.trim()) return { message: `${label} is required` };
	return null;
}

export function validateQty(value: number): FieldError | null {
	if (!Number.isFinite(value) || value < 1) return { message: 'Quantity must be at least 1' };
	if (value > 99) return { message: 'Quantity cannot exceed 99' };
	return null;
}

export function validateMessage(value: string, min = 10): FieldError | null {
	const trimmed = value.trim();
	if (trimmed.length < min) return { message: `Message must be at least ${min} characters` };
	return null;
}