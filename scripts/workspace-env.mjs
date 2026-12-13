import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

export const ROOT = join(import.meta.dirname, '..');
const PIN_PATH = join(ROOT, '.cardinal-workspace');
export const ENV_DIR = join(ROOT, 'env');
const LEGACY_DOTENV = join(ROOT, '.env');
const S3_KEYS = [
	'S3_ACCESS_KEY_ID',
	'S3_SECRET_ACCESS_KEY',
	'S3_ENDPOINT_URL',
	'S3_REGION'
];

const WORKSPACES = new Set(['local', 'neon']);

let pinMissingWarned = false;

/**
 * @returns {'local' | 'neon'}
 */
export function getWorkspace() {
	if (existsSync(PIN_PATH)) {
		const pin = readFileSync(PIN_PATH, 'utf8').trim().toLowerCase();
		if (WORKSPACES.has(pin)) return /** @type {'local' | 'neon'} */ (pin);
		throw new Error(
			`Invalid .cardinal-workspace "${pin}". Use "local" or "neon", or run npm run workspace:local | workspace:neon`
		);
	}
	if (!pinMissingWarned) {
		pinMissingWarned = true;
		console.warn(
			'[cardinal] No .cardinal-workspace pin; defaulting to "neon". Run npm run workspace:local | workspace:neon'
		);
	}
	return 'neon';
}

/**
 * @param {string} filePath
 * @returns {Record<string, string>}
 */
function parseEnvFileToObject(filePath) {
	/** @type {Record<string, string>} */
	const out = {};
	if (!existsSync(filePath)) return out;
	const text = readFileSync(filePath, 'utf8');
	for (const line of text.split('\n')) {
		const trimmed = line.trim();
		if (!trimmed || trimmed.startsWith('#')) continue;
		const eq = trimmed.indexOf('=');
		if (eq < 0) continue;
		const key = trimmed.slice(0, eq).trim();
		let value = trimmed.slice(eq + 1).trim();
		if (
			(value.startsWith('"') && value.endsWith('"')) ||
			(value.startsWith("'") && value.endsWith("'"))
		) {
			value = value.slice(1, -1);
		}
		out[key] = value;
	}
	return out;
}

/**
 * @param {string} filePath
 */
function parseEnvFile(filePath) {
	for (const [key, value] of Object.entries(parseEnvFileToObject(filePath))) {
		process.env[key] = value;
	}
}

/** @returns {string[]} paths loaded, in order */
export function workspaceEnvPaths(workspace = getWorkspace()) {
	const paths = [join(ENV_DIR, 'shared.env'), join(ENV_DIR, `${workspace}.env`)];
	return paths.filter((p) => existsSync(p));
}

/**
 * Loads env/shared.env then env/<workspace>.env into process.env (later wins).
 * @returns {{ workspace: 'local' | 'neon', loaded: string[] }}
 */
export function loadWorkspaceEnv() {
	const workspace = getWorkspace();
	const loaded = [];
	for (const filePath of workspaceEnvPaths(workspace)) {
		parseEnvFile(filePath);
		loaded.push(filePath);
	}
	process.env.CARDINAL_WORKSPACE = workspace;
	return { workspace, loaded };
}

/**
 * Root `.env` is legacy; workspace profiles own `S3_*`. Warn when both disagree.
 * @returns {{ legacy: Record<string, string>, mismatches: string[] }}
 */
export function legacyRootS3Conflicts() {
	/** @type {Record<string, string>} */
	const legacy = {};
	for (const key of S3_KEYS) {
		const value = parseEnvFileToObject(LEGACY_DOTENV)[key];
		if (value) legacy[key] = value;
	}
	const mismatches = S3_KEYS.filter(
		(key) => legacy[key] && process.env[key] && legacy[key] !== process.env[key]
	);
	return { legacy, mismatches };
}

/** @returns {string[]} `node --env-file` args */
export function envFileArgs(workspace = getWorkspace()) {
	return workspaceEnvPaths(workspace).flatMap((p) => ['--env-file', p]);
}