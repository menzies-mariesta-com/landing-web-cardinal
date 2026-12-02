export type StorefrontCrumb = {
	label: string;
	href?: string;
};

export function crumbs(...items: StorefrontCrumb[]): StorefrontCrumb[] {
	return [{ label: 'Home', href: '/' }, ...items];
}