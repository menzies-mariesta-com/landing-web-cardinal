import { describe, expect, it } from 'vitest';
import { loadWorkspaceEnv, legacyRootS3Conflicts } from '../../../scripts/workspace-env.mjs';

describe('workspace S3 env', () => {
	it('loads S3_* from env/<workspace>.env after loadWorkspaceEnv()', () => {
		const { workspace } = loadWorkspaceEnv();
		expect(process.env.S3_ENDPOINT_URL).toBeTruthy();
		if (workspace === 'local') {
			expect(process.env.S3_ENDPOINT_URL).toBe('http://127.0.0.1:9000');
		}
	});

	it('flags legacy root .env when S3_* disagrees with workspace', () => {
		loadWorkspaceEnv();
		const { mismatches } = legacyRootS3Conflicts();
		expect(Array.isArray(mismatches)).toBe(true);
	});
});