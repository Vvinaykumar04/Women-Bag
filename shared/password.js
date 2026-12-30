import { randomBytes, scrypt as raw, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { fail } from './http.js';
const rawScrypt = promisify(raw);
let hashing = 0;
async function scrypt(...args) {
  if (hashing >= 4) fail(429, 'Authentication temporarily busy. Try again shortly.');
  hashing++;
  try {
    return await rawScrypt(...args);
  } finally {
    hashing--;
  }
}
const work = {
    N: 32768,
    r: 8,
    p: 3,
    maxmem: 64 * 1024 * 1024
  },
  legacy = {
    N: 16384,
    r: 8,
    p: 1,
    maxmem: 32 * 1024 * 1024
  };
const saltPattern = /^[a-f0-9]{32}$/i,
  keyPattern = /^[a-f0-9]{128}$/i;
export function validatePassword(p, min = 8) {
  if (typeof p !== 'string' || p.length < min || p.length > 128) fail(400, 'Password must contain ' + min + '–128 characters');
  return p;
}
export async function hashPassword(p, min = 8) {
  validatePassword(p, min);
  const salt = randomBytes(16).toString('hex');
  const key = await scrypt(p, salt, 64, work);
  return 'scrypt$32768$8$3$' + salt + '$' + key.toString('hex');
}
export const isLegacyPasswordHash = hash => /^scrypt\$[a-f0-9]{32}\$[a-f0-9]{128}$/i.test(String(hash));
export async function verifyPassword(p, hash) {
  if (typeof p !== 'string' || p.length > 128) return false;
  const parts = String(hash || '').split('$');
  let opts, salt, key;
  if (parts.length === 3 && parts[0] === 'scrypt') {
    opts = legacy;
    [, salt, key] = parts;
  } else if (parts.length === 6 && parts[0] === 'scrypt' && parts[1] === '32768' && parts[2] === '8' && parts[3] === '3') {
    opts = work;
    [,,,, salt, key] = parts;
  } else return false;
  if (!saltPattern.test(salt) || !keyPattern.test(key)) return false;
  return timingSafeEqual(await scrypt(p, salt, 64, opts), Buffer.from(key, 'hex'));
}
