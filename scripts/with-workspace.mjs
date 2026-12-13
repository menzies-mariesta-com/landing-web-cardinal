import { existsSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { delimiter, join } from 'node:path';
import { loadWorkspaceEnv } from './workspace-env.mjs';

const { workspace } = loadWorkspaceEnv();

const [cmd, ...args] = process.argv.slice(2);
if (!cmd) {
	console.error('Usage: node scripts/with-workspace.mjs <command> [args...]');
	process.exit(1);
}

const child = spawnCommand(cmd, args);

child.on('exit', (code, signal) => {
	if (signal) {
		process.kill(process.pid, signal);
		return;
	}
	process.exit(code ?? 0);
});

child.on('error', (err) => {
	console.error(`[cardinal] workspace=${workspace} failed to run ${cmd}:`, err.message);
	process.exit(1);
});

function spawnCommand(command, commandArgs) {
	const options = { stdio: 'inherit', env: process.env };
	if (process.platform !== 'win32') return spawn(command, commandArgs, options);

	const resolved = resolveWindowsBin(command);
	// .exe can be spawned directly. pnpm's .cmd shims cannot: CreateProcess
	// returns ENOENT unless cmd.exe runs them.
	if (resolved.toLowerCase().endsWith('.exe')) return spawn(resolved, commandArgs, options);

	const inner = [quoteCmd(resolved), ...commandArgs.map(quoteCmd)].join(' ');
	return spawn(process.env.ComSpec || 'cmd.exe', ['/d', '/s', '/c', `"${inner}"`], {
		...options,
		windowsVerbatimArguments: true
	});
}

function resolveWindowsBin(command) {
	if (/[\\/]/.test(command) || /\.(exe|cmd|bat)$/i.test(command)) return command;
	const dirs = (process.env.PATH || process.env.Path || '').split(delimiter);
	for (const dir of dirs) {
		for (const ext of ['.exe', '.cmd', '.bat']) {
			const candidate = join(dir, command + ext);
			if (existsSync(candidate)) return candidate;
		}
	}
	return command;
}

function quoteCmd(value) {
	if (value.length === 0) return '""';
	if (!/[\s"&|<>^]/u.test(value)) return value;
	return `"${value.replaceAll('"', '""')}"`;
}