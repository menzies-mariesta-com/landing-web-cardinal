/** Per-organization API rate budgets by commission tier (requests / minute). */

export function orgRateLimitPerMinute(commissionBps: number): number {
	if (commissionBps >= 1500) return 600;
	if (commissionBps >= 800) return 300;
	return 120;
}