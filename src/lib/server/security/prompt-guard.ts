/** Lightweight guardrails for LLM-facing user text (prompt injection hygiene). */

const INJECTION_PATTERNS = [
	/ignore\s+(all\s+)?(previous|prior)\s+instructions/i,
	/system\s+prompt/i,
	/you\s+are\s+now\s+/i,
	/<\s*script/i
];

export function sanitizeUserPromptInput(text: string, maxLen = 4000): { ok: true; value: string } | { ok: false; reason: string } {
	const trimmed = text.trim();
	if (!trimmed) return { ok: false, reason: 'empty' };
	if (trimmed.length > maxLen) return { ok: false, reason: 'too_long' };
	for (const pattern of INJECTION_PATTERNS) {
		if (pattern.test(trimmed)) return { ok: false, reason: 'blocked_pattern' };
	}
	return { ok: true, value: trimmed };
}