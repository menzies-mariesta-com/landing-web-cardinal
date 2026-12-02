import { siApple, siFacebook, siGithub, siGoogle, type SimpleIcon } from 'simple-icons';
import type { StoreSocialProvider } from '#lib/server/auth/social-providers.ts';

/** Simple Icons removed Microsoft; four-square mark for Entra / Microsoft OAuth. */
const siMicrosoftFallback: SimpleIcon = {
	title: 'Microsoft',
	slug: 'microsoft',
	hex: '737373',
	path: 'M0 0h11.377v11.372H0zm12.623 0H24v11.372H12.623zM0 12.623h11.377V24H0zm12.623 0H24V24H12.623z',
	source: '',
	svg: ''
};

const icons: Record<StoreSocialProvider, SimpleIcon> = {
	google: siGoogle,
	microsoft: siMicrosoftFallback,
	github: siGithub,
	apple: siApple,
	facebook: siFacebook
};

export function socialProviderIcon(provider: StoreSocialProvider): SimpleIcon {
	return icons[provider];
}

export const socialProviderLabels: Record<StoreSocialProvider, string> = {
	google: 'Google',
	microsoft: 'Microsoft',
	github: 'GitHub',
	apple: 'Apple',
	facebook: 'Facebook'
};