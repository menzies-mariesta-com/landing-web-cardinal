#!/usr/bin/env node
/**
 * Build-the-lever: list +server.ts files under src/routes/api and whether they import route-security-boundary.
 */
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const apiRoot = path.join(root, 'src/routes/api');

function walk(dir) {
	const out = [];
	for (const name of fs.readdirSync(dir)) {
		const full = path.join(dir, name);
		const st = fs.statSync(full);
		if (st.isDirectory()) out.push(...walk(full));
		else if (name === '+server.ts') out.push(full);
	}
	return out;
}

const routes = walk(apiRoot);
const missing = [];
for (const file of routes) {
	const text = fs.readFileSync(file, 'utf8');
	if (!text.includes('route-security-boundary')) {
		missing.push(path.relative(root, file));
	}
}

if (missing.length) {
	console.error('API routes missing route-security-boundary:', missing.join('\n'));
	process.exit(1);
}
console.log(`OK: ${routes.length} API +server.ts routes use route-security-boundary`);