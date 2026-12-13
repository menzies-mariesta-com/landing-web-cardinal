import { json } from '@sveltejs/kit';
import { sql } from 'drizzle-orm';
import { functionBaseUrl } from '@neon/env';
import { NEON_FUNCTION_HOST_SUFFIX } from '$app/env/private';
import { db } from '#lib/server/db/index.ts';
import { getProbeObject, putProbeObject } from '#lib/server/storage.ts';
import type { RequestHandler } from './$types';
import {
	assertRouteSecurityPrelude,
	safeApiFailure,
	withApiSecurityHeaders
} from '#lib/server/http/route-security-boundary.ts';

export const GET: RequestHandler = async (event) => {
	try {
		assertRouteSecurityPrelude(event, 'api.neon.health');
		const key = `health/${crypto.randomUUID()}.txt`;
		const payload = `neon-health-${Date.now()}`;

		async function checkPostgres(): Promise<boolean> {
			try {
				await db.execute(sql`select 1 as ok`);
				return true;
			} catch {
				return false;
			}
		}

		async function checkStorage(): Promise<boolean> {
			try {
				await putProbeObject(key, payload);
				const roundTrip = await getProbeObject(key);
				return roundTrip === payload;
			} catch {
				return false;
			}
		}

		async function checkFunction(): Promise<boolean> {
			try {
				const res = await fetch(functionBaseUrl('hello'));
				const text = await res.text();
				return res.ok && text.includes('Hello from Neon Functions');
			} catch {
				return false;
			}
		}

		const functionsConfigured = Boolean(NEON_FUNCTION_HOST_SUFFIX?.trim());

		const [postgres, storage, functions] = await Promise.all([
			checkPostgres(),
			checkStorage(),
			functionsConfigured ? checkFunction() : Promise.resolve(null)
		]);

		const ok = postgres && storage && (functions === null || functions);

		return withApiSecurityHeaders(
			json(
				{
					ok,
					services: { postgres, storage, functions }
				},
				{ status: ok ? 200 : 503 }
			),
			'api.neon.health'
		);
	} catch (e) {
		safeApiFailure('api.neon.health', e);
	}
};