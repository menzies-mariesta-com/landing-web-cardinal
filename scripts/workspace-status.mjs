import { existsSync } from 'node:fs';
import { join } from 'node:path';
import {
	getWorkspace,
	loadWorkspaceEnv,
	legacyRootS3Conflicts,
	workspaceEnvPaths,
	ROOT
} from './workspace-env.mjs';

const workspace = getWorkspace();
const paths = workspaceEnvPaths(workspace);
loadWorkspaceEnv();

console.log(`[cardinal] Active workspace: ${workspace}`);
console.log('[cardinal] Env files:');
for (const p of paths) {
	console.log(`  - ${p}${existsSync(p) ? '' : ' (missing — copy from env/*.env.example)'}`);
}
if (paths.length === 0) {
	console.log('  (none found — create env/shared.env and env/<workspace>.env)');
}

console.log(`[cardinal] S3 endpoint ($app/env/private / process.env): ${process.env.S3_ENDPOINT_URL ?? '(unset)'}`);
const legacyDotenv = join(ROOT, '.env');
if (existsSync(legacyDotenv)) {
	const { legacy, mismatches } = legacyRootS3Conflicts();
	if (legacy.S3_ENDPOINT_URL) {
		console.log(`[cardinal] Legacy root .env S3 endpoint (ignored when workspace loads first): ${legacy.S3_ENDPOINT_URL}`);
	}
	if (mismatches.length) {
		console.warn(
			`[cardinal] Legacy .env disagrees with workspace on: ${mismatches.join(', ')}. Use env/<workspace>.env only; remove S3_* from root .env or rely on npm run dev (workspace env wins).`
		);
	}
}