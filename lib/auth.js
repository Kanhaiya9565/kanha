import 'server-only';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { createHash, createHmac, timingSafeEqual } from 'node:crypto';

const COOKIE = 'fwg_admin_session';
const MAX_AGE = 60 * 60 * 24 * 7; // 7 days

function credentials() {
  const username = process.env.ADMIN_USERNAME || '';
  const password = process.env.ADMIN_PASSWORD || '';
  return username && password ? { username, password } : null;
}

export const authConfigured = () => !!credentials();

// AUTH_SECRET is optional. Without it the key comes from the credentials,
// so changing the password logs everyone out automatically.
function key(creds) {
  return process.env.AUTH_SECRET || createHash('sha256').update('fwg-admin:' + creds.username + ':' + creds.password).digest('hex');
}
const sign = (value, creds) => createHmac('sha256', key(creds)).update(value).digest('base64url');
function same(a, b) {
  const x = createHash('sha256').update(String(a)).digest();
  const y = createHash('sha256').update(String(b)).digest();
  return timingSafeEqual(x, y);
}

export function checkCredentials(username, password) {
  const creds = credentials();
  if (!creds) return false;
  const userOk = same(username, creds.username);
  const passOk = same(password, creds.password);
  return userOk && passOk;
}

export async function createSession() {
  const creds = credentials();
  if (!creds) throw Error('Admin credentials are not configured.');
  const payload = Buffer.from(JSON.stringify({ u: creds.username, e: Date.now() + MAX_AGE * 1000 })).toString('base64url');
  (await cookies()).set(COOKIE, payload + '.' + sign(payload, creds), {
    httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/', maxAge: MAX_AGE,
  });
}

export async function destroySession() {
  (await cookies()).delete(COOKIE);
}

export async function isAuthenticated() {
  const creds = credentials();
  if (!creds) return false;
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return false;
  const [payload, signature] = token.split('.');
  if (!payload || !signature || !same(signature, sign(payload, creds))) return false;
  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString());
    return data.u === creds.username && data.e > Date.now();
  } catch { return false; }
}

export async function requireAuth() {
  if (!(await isAuthenticated())) redirect('/editor/login');
}
