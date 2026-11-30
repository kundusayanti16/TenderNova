/**
 * Authentication & Session Management Utilities (lib/auth.js)
 *
 * - Password hashing and verification using bcrypt
 * - HMAC-SHA256 signed session tokens stored in HTTP-only cookies
 * - Role-based session verification helpers for Route Handlers & Server Components
 */

import crypto from 'crypto';
import bcrypt from 'bcrypt';
import { cookies } from 'next/headers';
import connectDB from './mongodb.js';
import User from '@/models/User';

export const SESSION_COOKIE_NAME = 'tendernova_session';
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7; // 7 days
const BCRYPT_SALT_ROUNDS = 10;

function getSessionSecret() {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 16) {
    // Fallback strictly for local development if env var is omitted
    if (process.env.NODE_ENV === 'production') {
      throw new Error('SESSION_SECRET environment variable must be configured in production.');
    }
    return 'tendernova_dev_fallback_secret_key_change_me';
  }
  return secret;
}

/**
 * Hashes a plain-text password using bcrypt.
 */
export async function hashPassword(plainPassword) {
  return bcrypt.hash(plainPassword, BCRYPT_SALT_ROUNDS);
}

/**
 * Compares a plain-text password against a stored bcrypt hash.
 */
export async function verifyPassword(plainPassword, passwordHash) {
  if (!plainPassword || !passwordHash) return false;
  return bcrypt.compare(plainPassword, passwordHash);
}

/**
 * Signs a session payload using HMAC-SHA256.
 * Token format: base64url(payload).base64url(signature)
 */
export function createSessionToken(user) {
  const nowSeconds = Math.floor(Date.now() / 1000);
  const payload = {
    userId: String(user._id),
    role: user.role,
    email: user.email,
    iat: nowSeconds,
    exp: nowSeconds + SESSION_MAX_AGE_SECONDS,
  };

  const encodedPayload = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const signature = crypto
    .createHmac('sha256', getSessionSecret())
    .update(encodedPayload)
    .digest('base64url');

  return `${encodedPayload}.${signature}`;
}

/**
 * Verifies an HMAC-SHA256 signed session token and checks expiration.
 * Uses timingSafeEqual to mitigate timing attacks.
 */
export function verifySessionToken(token) {
  if (!token || typeof token !== 'string' || !token.includes('.')) {
    return null;
  }

  const [encodedPayload, signature] = token.split('.');
  if (!encodedPayload || !signature) return null;

  const expectedSignature = crypto
    .createHmac('sha256', getSessionSecret())
    .update(encodedPayload)
    .digest('base64url');

  const sigBuf = Buffer.from(signature);
  const expectedBuf = Buffer.from(expectedSignature);

  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }

  try {
    const payload = JSON.parse(Buffer.from(encodedPayload, 'base64url').toString('utf8'));
    const nowSeconds = Math.floor(Date.now() / 1000);
    if (!payload.userId || !payload.exp || payload.exp < nowSeconds) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

/**
 * Attaches the HTTP-only session cookie to a NextResponse or cookie store.
 */
export async function setSessionCookie(token) {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: SESSION_MAX_AGE_SECONDS,
  });
}

/**
 * Clears the HTTP-only session cookie.
 */
export async function clearSessionCookie() {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, '', {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 0,
  });
}

/**
 * Retrieves the currently authenticated user from the HTTP-only session cookie
 * and verifies they exist and are active in MongoDB.
 * Never returns passwordHash.
 */
export async function getSessionUser() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    if (!token) return null;

    const payload = verifySessionToken(token);
    if (!payload) return null;

    await connectDB();
    const user = await User.findById(payload.userId).lean();
    if (!user || !user.isActive) return null;

    return {
      _id: String(user._id),
      fullName: user.fullName,
      companyName: user.companyName,
      email: user.email,
      role: user.role,
      createdAt: user.createdAt,
    };
  } catch {
    return null;
  }
}

/**
 * Helper for protected Route Handlers requiring an authenticated user.
 */
export async function requireAuth() {
  const user = await getSessionUser();
  if (!user) {
    return { user: null, errorResponse: Response.json({ error: 'Authentication required. Please log in.' }, { status: 401 }) };
  }
  return { user, errorResponse: null };
}

/**
 * Helper for admin-only Route Handlers.
 */
export async function requireAdmin() {
  const user = await getSessionUser();
  if (!user) {
    return { user: null, errorResponse: Response.json({ error: 'Authentication required.' }, { status: 401 }) };
  }
  if (user.role !== 'admin') {
    return { user: null, errorResponse: Response.json({ error: 'Forbidden: Administrator access required.' }, { status: 403 }) };
  }
  return { user, errorResponse: null };
}
