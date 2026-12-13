import { DATABASE_URL } from '$app/env/private';
import { createDrizzle } from './create-client';

if (!DATABASE_URL) throw new Error('DATABASE_URL is not set');

export const db = createDrizzle(DATABASE_URL);