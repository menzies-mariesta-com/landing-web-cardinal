import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

export const ROOT = join(import.meta.dirname, '..');
const PIN_PATH = join(ROOT, '.cardinal-workspace');
const DOTENV = join(ROOT, '.env');

const WORKSPACES = new Set(['local', 'neon']);

/**
 * @returns {'local' | 'neon' | null}
 */
export function getWorkspace() {
	if (!existsSync(PIN_PATH)) return null;
	const pin = readFileSync(PIN_PATH, 'utf8').trim().toLowerCase();
	if (WORKSPACES.has(pin)) return /** @type {'local' | 'neon'} */ (pin);
	throw new Error(
		`Invalid .cardinal-workspace "${pin}". Use "local" or "neon", or run npm run workspace:local | workspace:neon`
	);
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

/**
 * Loads the project `.env` into process.env.
 * A `.cardinal-workspace` pin, when present, sets `CARDINAL_WORKSPACE` after the file.
 * @returns {{ workspace: 'local' | 'neon', loaded: string[] }}
 */
export function loadWorkspaceEnv() {
	const loaded = [];
	if (existsSync(DOTENV)) {
		parseEnvFile(DOTENV);
		loaded.push(DOTENV);
	}
	const pin = getWorkspace();
	if (pin) process.env.CARDINAL_WORKSPACE = pin;
	const workspace = process.env.CARDINAL_WORKSPACE === 'local' ? 'local' : 'neon';
	return { workspace, loaded };
}
