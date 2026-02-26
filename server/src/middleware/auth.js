import prisma from '../lib/db.js';

/**
 * Well-known default user ID used when auth is disabled.
 * This constant is also exported so other modules (e.g. seeding, tests) can
 * reference the same value.
 */
export const DEFAULT_USER_ID = '00000000-0000-0000-0000-000000000001';
export const DEFAULT_USER_EMAIL = 'default@stockpulse.local';

/**
 * Middleware that injects a default userId into every request.
 * No JWT verification is performed — the app works without login.
 */
export function authenticate(req, _res, next) {
  req.userId = DEFAULT_USER_ID;
  next();
}

/**
 * Ensures the default user row exists in the database.
 * Safe to call multiple times (upsert).
 */
export async function ensureDefaultUser() {
  await prisma.user.upsert({
    where: { id: DEFAULT_USER_ID },
    update: {},
    create: {
      id: DEFAULT_USER_ID,
      email: DEFAULT_USER_EMAIL,
      passwordHash: 'no-auth',
      displayName: 'Default User',
    },
  });
}
