import { describe, expect, it } from 'vitest';
import {
	buildSupportEmailPayload,
	parseContactFormData,
	CONTACT_MIN_MESSAGE
} from './contact.ts';

function form(entries: Record<string, string>): FormData {
	const fd = new FormData();
	for (const [k, v] of Object.entries(entries)) fd.set(k, v);
	return fd;
}

describe('parseContactFormData', () => {
	const validMessage = 'x'.repeat(CONTACT_MIN_MESSAGE);

	it('accepts a complete form', () => {
		const { fields, errors, honeypotFilled } = parseContactFormData(
			form({
				name: 'Ada',
				email: 'ada@example.com',
				topic: 'order',
				orderNumber: 'CDL-1',
				message: validMessage
			})
		);
		expect(honeypotFilled).toBe(false);
		expect(errors).toEqual({});
		expect(fields.email).toBe('ada@example.com');
		expect(fields.topic).toBe('order');
	});

	it('flags honeypot when company is filled', () => {
		const { honeypotFilled } = parseContactFormData(
			form({
				company: 'spam corp',
				name: 'Ada',
				email: 'ada@example.com',
				topic: 'other',
				message: validMessage
			})
		);
		expect(honeypotFilled).toBe(true);
	});

	it('requires valid topic and message length', () => {
		const { errors } = parseContactFormData(
			form({
				name: 'Ada',
				email: 'not-email',
				topic: 'nope',
				message: 'short'
			})
		);
		expect(errors.email).toBeTruthy();
		expect(errors.topic).toBeTruthy();
		expect(errors.message).toBeTruthy();
	});
});

describe('buildSupportEmailPayload', () => {
	it('includes topic and order in body', () => {
		const payload = buildSupportEmailPayload({
			name: 'Ada',
			email: 'ada@example.com',
			topic: 'return_warranty',
			orderNumber: 'CDL-99',
			message: 'Need help with a return'
		});
		expect(payload.subject).toContain('Return or warranty');
		expect(payload.text).toContain('CDL-99');
		expect(payload.replyTo).toBe('ada@example.com');
	});
});