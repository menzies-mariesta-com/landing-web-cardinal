import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { loadWorkspaceEnv, ROOT } from './workspace-env.mjs';

const { workspace, loaded } = loadWorkspaceEnv();
const dotenv = join(ROOT, '.env');

console.log(`[cardinal] Active workspace: ${workspace}`);
console.log(
	`[cardinal] Env file: ${dotenv}${existsSync(dotenv) ? '' : ' (missing — copy from .env.example)'}`
);
if (loaded.length === 0) {
	console.log('[cardinal] No .env loaded.');
}
console.log(
	`[cardinal] S3 endpoint ($app/env/private / process.env): ${process.env.S3_ENDPOINT_URL ?? '(unset)'}`
);
