// RFC 6238, 30-second, 6-digit TOTP with a one-step drift window.
// Secret material is encrypted per administrator using authenticated encryption.
import { randomBytes, createHmac, createCipheriv, createDecipheriv, timingSafeEqual } from 'node:crypto';
const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
export function toBase32(bytes) {
  let n = 0,
    bits = 0,
    out = '';
  for (const byte of bytes) {
    n = n << 8 | byte;
    bits += 8;
    while (bits >= 5) {
      bits -= 5;
      out += alphabet[n >>> bits & 31];
    }
  }
  if (bits) out += alphabet[n << 5 - bits & 31];
  return out;
}
export function fromBase32(s) {
  let n = 0,
    bits = 0,
    out = [];
  for (const ch of String(s).toUpperCase().replace(/=+$/, '')) {
    let v = alphabet.indexOf(ch);
    if (v < 0) throw Error('Invalid authenticator secret');
    n = n << 5 | v;
    bits += 5;
    if (bits >= 8) {
      bits -= 8;
      out.push(n >>> bits & 255);
    }
  }
  return Buffer.from(out);
}
export const generateTotpSecret = () => toBase32(randomBytes(20));
export function totpAtStep(secret, step, digits = 6) {
  const counter = Buffer.alloc(8);
  counter.writeBigUInt64BE(BigInt(step));
  const hash = createHmac('sha1', fromBase32(secret)).update(counter).digest(),
    offset = hash.at(-1) & 15,
    v = hash.readUInt32BE(offset) & 0x7fffffff;
  return String(v % 10 ** digits).padStart(digits, '0');
}
export function verifiedTotpStep(secret, code, now = Date.now()) {
  if (!/^\d{6}$/.test(String(code))) return null;
  const current = Math.floor(now / 30000);
  for (const delta of [0, -1, 1]) {
    const step = current + delta;
    if (step < 0) continue;
    const expected = totpAtStep(secret, step);
    if (timingSafeEqual(Buffer.from(expected), Buffer.from(String(code)))) return step;
  }
  return null;
}
function encryptionKey(key) {
  if (!/^[a-f0-9]{64}$/i.test(String(key))) throw Error('Missing or invalid ADMIN_MFA_ENCRYPTION_KEY');
  return Buffer.from(key, 'hex');
}
export function encryptTotp(secret, key, userId) {
  const iv = randomBytes(12),
    cipher = createCipheriv('aes-256-gcm', encryptionKey(key), iv);
  cipher.setAAD(Buffer.from('women:admin-mfa:' + userId));
  const encrypted = Buffer.concat([cipher.update(secret, 'utf8'), cipher.final()]);
  return [iv.toString('hex'), cipher.getAuthTag().toString('hex'), encrypted.toString('hex')].join('.');
}
export function decryptTotp(value, key, userId) {
  const parts = String(value).split('.');
  if (parts.length !== 3) throw Error('Invalid encrypted authenticator secret');
  const [iv, tag, data] = parts.map(x => Buffer.from(x, 'hex'));
  const decipher = createDecipheriv('aes-256-gcm', encryptionKey(key), iv);
  decipher.setAAD(Buffer.from('women:admin-mfa:' + userId));
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(data), decipher.final()]).toString('utf8');
}
