import { spawn } from 'node:child_process';
import { loadWorkspaceEnv } from './workspace-env.mjs';

const { workspace } = loadWorkspaceEnv();

const [cmd, ...args] = process.argv.slice(2);
if (!cmd) {
	console.error('Usage: node scripts/with-workspace.mjs <command> [args...]');
	process.exit(1);
}

const child = spawn(cmd, args, {
	stdio: 'inherit',
	shell: false,
	env: process.env
});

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