const adminDateTimeFormatter = new Intl.DateTimeFormat(undefined, {
	dateStyle: 'medium',
	timeStyle: 'short'
});

/** Locale-aware admin table / queue timestamps (ADM datetime-local). */
export function formatAdminDateTime(value: Date | string | number): string {
	const d = value instanceof Date ? value : new Date(value);
	if (Number.isNaN(d.getTime())) return '—';
	return adminDateTimeFormatter.format(d);
}