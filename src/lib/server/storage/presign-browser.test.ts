import { describe, expect, it } from 'vitest';
import { PutObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { createS3Client } from '../storage';

// S3_* comes from the project .env via scripts/workspace-env.mjs (vite.config.ts).
const hasStorageEnv = Boolean(
	process.env.S3_ACCESS_KEY_ID &&
		process.env.S3_SECRET_ACCESS_KEY &&
		process.env.S3_ENDPOINT_URL &&
		process.env.S3_REGION
);

describe.runIf(hasStorageEnv)('browser presigned PUT', () => {
	it('does not embed SDK checksum params in the presigned URL', async () => {
		const client = createS3Client();
		const url = await getSignedUrl(
			client,
			new PutObjectCommand({
				Bucket: 'uploads',
				Key: `products/0/${crypto.randomUUID()}`,
				ContentType: 'image/png',
				ContentLength: 64
			}),
			{ expiresIn: 900 }
		);
		expect(url).not.toContain('x-amz-checksum');
		expect(url).not.toContain('x-amz-sdk-checksum-algorithm');
	});
});