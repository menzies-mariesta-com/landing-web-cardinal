import { writeFileSync } from 'node:fs';
import { join } from 'node:path';

const name = process.argv[2];
if (name !== 'local' && name !== 'neon') {
	console.error('Usage: node scripts/workspace-set.mjs local|neon');
	process.exit(1);
}

const pinPath = join(import.meta.dirname, '..', '.cardinal-workspace');
writeFileSync(pinPath, `${name}\n`, 'utf8');
console.log(`[cardinal] Active workspace: ${name}`);
console.log(`[cardinal] Ensure env/shared.env and env/${name}.env exist (see env/*.env.example)`);