/** Best-effort delivery timestamp from order timeline (for return window). */
export function deliveredAtFromEvents(events: { type: string; createdAt: Date }[]): Date | null {
	const delivered = events
		.filter((e) => e.type === 'delivered' || e.type === 'completed')
		.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())[0];
	return delivered?.createdAt ?? null;
}