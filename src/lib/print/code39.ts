/** Minimal CODE39 SVG barcode (alphanumeric + - . space $ / + %). */

const CODE39: Record<string, string> = {
	'0': 'nnnwwnwnn',
	'1': 'wnnwnnnnw',
	'2': 'nnwwnnnnw',
	'3': 'wnwwnnnnn',
	'4': 'nnnwwnnnw',
	'5': 'wnnwwnnnn',
	'6': 'nnwwwnnnn',
	'7': 'nnnwnwnnw',
	'8': 'wnnwnwnnn',
	'9': 'nnwwnwnnn',
	A: 'wnnnnwnnw',
	B: 'nnwnnwnnw',
	C: 'wnwnnwnnn',
	D: 'nnnnwwnnw',
	E: 'wnnnwwnnn',
	F: 'nnwnwwnnn',
	G: 'nnnnnwwnw',
	H: 'wnnnnwwnn',
	I: 'nnwnnwwnn',
	J: 'nnnnwwwnn',
	K: 'wnnnnnnww',
	L: 'nnwnnnnww',
	M: 'wnwnnnnwn',
	N: 'nnnnwnnww',
	O: 'wnnnwnnwn',
	P: 'nnwnwnnwn',
	Q: 'nnnnnnwww',
	R: 'wnnnnnwwn',
	S: 'nnwnnnwwn',
	T: 'nnnnwnwwn',
	U: 'wwnnnnnnw',
	V: 'nwwnnnnnw',
	W: 'wwwnnnnnn',
	X: 'nwnnwnnnw',
	Y: 'wwnnwnnnn',
	Z: 'nwwnwnnnn',
	'-': 'nwnnnnwnw',
	'.': 'wwnnnnwnn',
	' ': 'nwwnnnwnn',
	$: 'nwnwnwnnn',
	'/': 'nwnwnnnwn',
	'+': 'nwnnnwnwn',
	'%': 'nnnwnwnwn',
	'*': 'nwnnwnwnn'
};

function encodeChar(ch: string): string {
	const pattern = CODE39[ch];
	if (!pattern) throw new Error(`CODE39: unsupported character ${ch}`);
	return pattern;
}

/** Returns SVG markup string. Narrow bars = 1 unit, wide = 3. */
export function code39Svg(text: string, opts?: { height?: number; narrow?: number }): string {
	const height = opts?.height ?? 32;
	const narrow = opts?.narrow ?? 2;
	const wide = narrow * 3;
	const chars = `*${text.toUpperCase()}*`;
	let x = 0;
	const bars: string[] = [];

	for (const ch of chars) {
		const pattern = encodeChar(ch);
		let isBar = true;
		for (const w of pattern) {
			const width = w === 'n' ? narrow : wide;
			if (isBar) {
				bars.push(`<rect x="${x}" y="0" width="${width}" height="${height}" fill="#000"/>`);
			}
			x += width;
			isBar = !isBar;
		}
		x += narrow;
	}

	const width = x;
	return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="100%" height="${height}" role="img" aria-label="Barcode ${text}"><title>${text}</title>${bars.join('')}</svg>`;
}