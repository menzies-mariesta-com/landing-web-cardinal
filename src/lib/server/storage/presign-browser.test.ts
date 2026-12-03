import { config } from 'dotenv';
import { describe, expect, it } from 'vitest';
import { PutObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { createS3Client } from '../storage';

config();

const hasStorageEnv = Boolean(
	process.env.AWS_ACCESS_KEY_ID &&
		process.env.AWS_SECRET_ACCESS_KEY &&
		process.env.AWS_ENDPOINT_URL_S3 &&
		process.env.AWS_REGION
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