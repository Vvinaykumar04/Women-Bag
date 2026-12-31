import fs from 'node:fs';
import { enforceProductionConfig } from './security.js';
import dotenv from 'dotenv';
import { fileURLToPath } from 'node:url';
dotenv.config({
  path: fileURLToPath(new URL('../.env', import.meta.url))
});
export const cfg = {
  production: process.env.APP_ENV === 'production',
  mfaKey: process.env.ADMIN_MFA_ENCRYPTION_KEY,
  db: {
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT || 3306),
    database: process.env.DB_NAME || 'women',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    connectionLimit: 10,
    charset: 'utf8mb4',
    timezone: 'Z',
    dateStrings: true,
    ...(process.env.DB_TLS === 'true' ? {
      ssl: {
        ca: fs.readFileSync(process.env.DB_TLS_CA_FILE, 'utf8'),
        rejectUnauthorized: true,
        minVersion: 'TLSv1.2',
        verifyIdentity: true
      }
    } : {})
  },
  key: process.env.INTERNAL_SERVICE_KEY,
  ports: {
    gateway: Number(process.env.PORT || process.env.GATEWAY_PORT || 4300),
    identity: Number(process.env.IDENTITY_PORT || 4301),
    catalog: Number(process.env.CATALOG_PORT || 4302),
    commerce: Number(process.env.COMMERCE_PORT || 4303),
    admin: Number(process.env.ADMIN_PORT || 4304)
  },
  paymentMode: process.env.PAYMENT_MODE || 'sandbox',
  secureCookie: process.env.COOKIE_SECURE === 'true'
};
export function requireConfig() {
  enforceProductionConfig();
  if (!cfg.key || cfg.key.length < 32) throw new Error('Run npm run setup to create a private INTERNAL_SERVICE_KEY in .env first.');
}
