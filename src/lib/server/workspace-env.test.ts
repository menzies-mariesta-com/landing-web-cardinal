import { describe, expect, it } from 'vitest';
import { loadWorkspaceEnv } from '../../../scripts/workspace-env.mjs';

describe('workspace env', () => {
	it('loads S3_* from the project .env', () => {
		const { workspace } = loadWorkspaceEnv();
		expect(workspace === 'local' || workspace === 'neon').toBe(true);
		expect(process.env.S3_ENDPOINT_URL).toBeTruthy();
	});
});
