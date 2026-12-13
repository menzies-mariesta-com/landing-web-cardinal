if (!process.env.npm_config_user_agent?.startsWith('pnpm/')) {
	console.error('This project uses pnpm only. Install dependencies with: pnpm install');
	process.exit(1);
}
