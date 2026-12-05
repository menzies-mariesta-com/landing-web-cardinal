import { DeleteObjectCommand, GetObjectCommand, PutObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { UPLOADS_BUCKET, createS3Client } from '../storage';

const IMAGE_MIME = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif']);
const VIDEO_MIME = new Set(['video/mp4', 'video/webm', 'video/quicktime']);
const ALLOWED_MIME = new Set([...IMAGE_MIME, ...VIDEO_MIME]);
const EXT_TO_MIME: Record<string, string> = {
	jpg: 'image/jpeg',
	jpeg: 'image/jpeg',
	png: 'image/png',
	webp: 'image/webp',
	gif: 'image/gif',
	mp4: 'video/mp4',
	webm: 'video/webm',
	mov: 'video/quicktime',
	qt: 'video/quicktime'
};
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const MAX_VIDEO_BYTES = 50 * 1024 * 1024;

/** Browsers often leave File.type empty; fall back to the file extension. */
export function resolveUploadContentType(file: { type: string; name: string }): string {
	const declared = file.type.trim();
	if (ALLOWED_MIME.has(declared)) return declared;
	const base = file.name.split(/[/\\]/).pop() ?? '';
	const dot = base.lastIndexOf('.');
	if (dot === -1) return declared;
	const inferred = EXT_TO_MIME[base.slice(dot + 1).toLowerCase()];
	if (inferred && ALLOWED_MIME.has(inferred)) return inferred;
	return declared;
}

export function mediaKindFromMime(contentType: string): 'image' | 'video' {
	return VIDEO_MIME.has(contentType) ? 'video' : 'image';
}

export { publicUrlForKey } from '#lib/media/urls.ts';

export function adminMediaObjectKey(
	scope: 'product' | 'category',
	productId?: number,
	categoryId?: number
): string {
	const prefix = scope === 'category' ? 'categories' : 'products';
	const owner = productId ?? categoryId ?? 'new';
	return `${prefix}/${owner}/${crypto.randomUUID()}`;
}

function assertUploadable(contentType: string, contentLength: number): void {
	if (!ALLOWED_MIME.has(contentType)) throw new Error('Invalid content type');
	const max = VIDEO_MIME.has(contentType) ? MAX_VIDEO_BYTES : MAX_IMAGE_BYTES;
	if (contentLength > max) throw new Error('File too large');
}

export async function putProductUpload(
	key: string,
	contentType: string,
	body: Uint8Array
): Promise<void> {
	assertUploadable(contentType, body.byteLength);
	const client = createS3Client();
	await client.send(
		new PutObjectCommand({
			Bucket: UPLOADS_BUCKET,
			Key: key,
			Body: body,
			ContentType: contentType
		})
	);
}

export async function presignProductUpload(
	key: string,
	contentType: string,
	contentLength: number
): Promise<string> {
	assertUploadable(contentType, contentLength);
	const client = createS3Client();
	return getSignedUrl(
		client,
		new PutObjectCommand({
			Bucket: UPLOADS_BUCKET,
			Key: key,
			ContentType: contentType,
			ContentLength: contentLength
		}),
		{ expiresIn: 900 }
	);
}

/** Public CDN URL when `PUBLIC_STORAGE_BASE_URL` is set; otherwise callers should proxy via `/api/media`. */
export function resolveMediaServeUrl(key: string): string | null {
	const base = process.env.PUBLIC_STORAGE_BASE_URL;
	if (!base) return null;
	return `${String(base).replace(/\/$/, '')}/${key}`;
}

/** Stream an object from uploads storage (used by `/api/media` when no public CDN is configured). */
export async function getStoredUpload(key: string): Promise<{
	body: ReadableStream<Uint8Array>;
	contentType: string | undefined;
	contentLength: number | undefined;
}> {
	const client = createS3Client();
	const out = await client.send(new GetObjectCommand({ Bucket: UPLOADS_BUCKET, Key: key }));
	if (!out.Body) throw new Error('Empty object body');
	const body = await out.Body.transformToWebStream();
	return {
		body,
		contentType: out.ContentType,
		contentLength: out.ContentLength
	};
}

export async function deleteStorageObject(key: string): Promise<void> {
	const client = createS3Client();
	await client.send(new DeleteObjectCommand({ Bucket: UPLOADS_BUCKET, Key: key }));
}