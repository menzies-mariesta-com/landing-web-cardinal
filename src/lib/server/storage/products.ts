import { DeleteObjectCommand, GetObjectCommand, PutObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { UPLOADS_BUCKET, createS3Client } from '../storage';

const IMAGE_MIME = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif']);
const VIDEO_MIME = new Set(['video/mp4', 'video/webm', 'video/quicktime']);
const ALLOWED_MIME = new Set([...IMAGE_MIME, ...VIDEO_MIME]);
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const MAX_VIDEO_BYTES = 50 * 1024 * 1024;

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

const GET_URL_TTL_SEC = 3600;

/** Absolute URL browsers should load (public base or presigned GET). Never returns `/api/media/...`. */
export async function resolveMediaServeUrl(key: string): Promise<string> {
	const base = process.env.PUBLIC_STORAGE_BASE_URL;
	if (base) {
		return `${String(base).replace(/\/$/, '')}/${key}`;
	}
	const client = createS3Client();
	return getSignedUrl(
		client,
		new GetObjectCommand({ Bucket: UPLOADS_BUCKET, Key: key }),
		{ expiresIn: GET_URL_TTL_SEC }
	);
}

export async function deleteStorageObject(key: string): Promise<void> {
	const client = createS3Client();
	await client.send(new DeleteObjectCommand({ Bucket: UPLOADS_BUCKET, Key: key }));
}