import { PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import {
	AWS_ACCESS_KEY_ID,
	AWS_ENDPOINT_URL_S3,
	AWS_REGION,
	AWS_SECRET_ACCESS_KEY
} from '$app/env/private';
import { UPLOADS_BUCKET } from '../storage';

const IMAGE_MIME = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif']);
const VIDEO_MIME = new Set(['video/mp4', 'video/webm', 'video/quicktime']);
const ALLOWED_MIME = new Set([...IMAGE_MIME, ...VIDEO_MIME]);
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const MAX_VIDEO_BYTES = 50 * 1024 * 1024;

export function mediaKindFromMime(contentType: string): 'image' | 'video' {
	return VIDEO_MIME.has(contentType) ? 'video' : 'image';
}

function s3Client(): S3Client {
	if (!AWS_ACCESS_KEY_ID || !AWS_SECRET_ACCESS_KEY || !AWS_ENDPOINT_URL_S3 || !AWS_REGION) {
		throw new Error('Object storage is not configured');
	}
	return new S3Client({
		forcePathStyle: true,
		region: AWS_REGION,
		endpoint: AWS_ENDPOINT_URL_S3,
		credentials: {
			accessKeyId: AWS_ACCESS_KEY_ID,
			secretAccessKey: AWS_SECRET_ACCESS_KEY
		}
	});
}

export { publicUrlForKey } from '#lib/media/urls.ts';

export async function presignProductUpload(
	key: string,
	contentType: string,
	contentLength: number
): Promise<string> {
	if (!ALLOWED_MIME.has(contentType)) throw new Error('Invalid content type');
	const max = VIDEO_MIME.has(contentType) ? MAX_VIDEO_BYTES : MAX_IMAGE_BYTES;
	if (contentLength > max) throw new Error('File too large');

	const client = s3Client();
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