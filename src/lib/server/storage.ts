import { S3Client, PutObjectCommand, GetObjectCommand } from '@aws-sdk/client-s3';
import {
	S3_ACCESS_KEY_ID,
	S3_ENDPOINT_URL,
	S3_REGION,
	S3_SECRET_ACCESS_KEY
} from '$app/env/private';

export const UPLOADS_BUCKET = 'uploads';

function s3Client(): S3Client {
	if (
		!S3_ACCESS_KEY_ID ||
		!S3_SECRET_ACCESS_KEY ||
		!S3_ENDPOINT_URL ||
		!S3_REGION
	) {
		throw new Error('Object storage is not configured');
	}

	return new S3Client({
		forcePathStyle: true,
		region: S3_REGION,
		endpoint: S3_ENDPOINT_URL,
		credentials: {
			accessKeyId: S3_ACCESS_KEY_ID,
			secretAccessKey: S3_SECRET_ACCESS_KEY
		},
		// Browser PUTs via presigned URLs cannot send SDK checksum headers/query params.
		requestChecksumCalculation: 'WHEN_REQUIRED',
		responseChecksumValidation: 'WHEN_REQUIRED'
	});
}

export function createS3Client(): S3Client {
	return s3Client();
}

export async function putProbeObject(key: string, body: string): Promise<void> {
	const client = s3Client();
	await client.send(
		new PutObjectCommand({
			Bucket: UPLOADS_BUCKET,
			Key: key,
			Body: body,
			ContentType: 'text/plain'
		})
	);
}

export async function getProbeObject(key: string): Promise<string> {
	const client = s3Client();
	const res = await client.send(
		new GetObjectCommand({ Bucket: UPLOADS_BUCKET, Key: key })
	);
	const text = await res.Body?.transformToString();
	if (text === undefined) throw new Error('Empty object body');
	return text;
}