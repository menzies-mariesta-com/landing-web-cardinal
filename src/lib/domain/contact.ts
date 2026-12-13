/** Buyer contact form — topic registry and pure parsing (no I/O). */

export const CONTACT_TOPIC_IDS = [
	'order',
	'return_warranty',
	'product',
	'account',
	'other'
] as const;

export type ContactTopic = (typeof CONTACT_TOPIC_IDS)[number];

export type ContactTopicMeta = {
	id: ContactTopic;
	/** Paraglide key for label (contact_topic_*). */
	labelKey: string;
	orderNumber: 'optional' | 'recommended' | 'required';
};

export const CONTACT_TOPICS: ContactTopicMeta[] = [
	{ id: 'order', labelKey: 'contact_topic_order', orderNumber: 'recommended' },
	{ id: 'return_warranty', labelKey: 'contact_topic_return', orderNumber: 'recommended' },
	{ id: 'product', labelKey: 'contact_topic_product', orderNumber: 'optional' },
	{ id: 'account', labelKey: 'contact_topic_account', orderNumber: 'optional' },
	{ id: 'other', labelKey: 'contact_topic_other', orderNumber: 'optional' }
];

export const CONTACT_MAX_NAME = 120;
export const CONTACT_MAX_EMAIL = 254;
export const CONTACT_MAX_ORDER = 64;
export const CONTACT_MAX_MESSAGE = 4000;
export const CONTACT_MIN_MESSAGE = 10;

export type ContactFormFields = {
	name: string;
	email: string;
	topic: ContactTopic;
	orderNumber: string;
	message: string;
};

export type ContactFieldErrors = Partial<Record<keyof ContactFormFields | 'company', string>>;

export function isContactTopic(value: string): value is ContactTopic {
	return (CONTACT_TOPIC_IDS as readonly string[]).includes(value);
}

function validateEmailFormat(value: string): string | null {
	const trimmed = value.trim();
	if (!trimmed) return 'Email is required';
	if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) return 'Enter a valid email address';
	if (trimmed.length > CONTACT_MAX_EMAIL) return 'Email is too long';
	return null;
}

export function parseContactFormData(fd: FormData): {
	fields: ContactFormFields;
	errors: ContactFieldErrors;
	honeypotFilled: boolean;
} {
	const company = String(fd.get('company') ?? '').trim();
	const honeypotFilled = company.length > 0;

	const name = String(fd.get('name') ?? '').trim().slice(0, CONTACT_MAX_NAME);
	const email = String(fd.get('email') ?? '').trim().slice(0, CONTACT_MAX_EMAIL);
	const topicRaw = String(fd.get('topic') ?? '').trim();
	const orderNumber = String(fd.get('orderNumber') ?? '').trim().slice(0, CONTACT_MAX_ORDER);
	const message = String(fd.get('message') ?? '').trim().slice(0, CONTACT_MAX_MESSAGE);

	const errors: ContactFieldErrors = {};

	if (!name) errors.name = 'Name is required';
	else if (name.length > CONTACT_MAX_NAME) errors.name = 'Name is too long';

	const emailErr = validateEmailFormat(email);
	if (emailErr) errors.email = emailErr;

	if (!isContactTopic(topicRaw)) errors.topic = 'Choose a topic';

	if (message.length < CONTACT_MIN_MESSAGE) {
		errors.message = `Message must be at least ${CONTACT_MIN_MESSAGE} characters`;
	}

	if (isContactTopic(topicRaw)) {
		const meta = CONTACT_TOPICS.find((t) => t.id === topicRaw)!;
		if (meta.orderNumber === 'required' && !orderNumber) {
			errors.orderNumber = 'Order number is required for this topic';
		}
	}

	const topic = isContactTopic(topicRaw) ? topicRaw : 'other';

	return {
		fields: { name, email, topic, orderNumber, message },
		errors,
		honeypotFilled
	};
}

export type SupportEmailPayload = {
	subject: string;
	text: string;
	replyTo: string;
};

const TOPIC_SUBJECT: Record<ContactTopic, string> = {
	order: 'Order status',
	return_warranty: 'Return or warranty',
	product: 'Product question',
	account: 'Account help',
	other: 'General inquiry'
};

export function buildSupportEmailPayload(fields: ContactFormFields): SupportEmailPayload {
	const topicLabel = TOPIC_SUBJECT[fields.topic];
	const subject = `Cardinal support — ${topicLabel} — ${fields.name}`;

	const lines = [
		`Topic: ${topicLabel}`,
		`From: ${fields.name} <${fields.email}>`,
		fields.orderNumber ? `Order number: ${fields.orderNumber}` : null,
		'',
		fields.message
	].filter((line): line is string => line !== null);

	return {
		subject,
		text: lines.join('\n'),
		replyTo: fields.email
	};
}

export function buildConfirmationEmailPayload(fields: ContactFormFields): SupportEmailPayload {
	const topicLabel = TOPIC_SUBJECT[fields.topic];
	return {
		subject: 'We received your message — Cardinal',
		text: [
			`Hi ${fields.name},`,
			'',
			'Thanks for contacting Cardinal. We received your message about:',
			`"${topicLabel}"`,
			'',
			'Our team typically responds within one to two business days. If your question is urgent, include your order number in any follow-up.',
			'',
			'— Cardinal buyer support'
		].join('\n'),
		replyTo: fields.email
	};
}