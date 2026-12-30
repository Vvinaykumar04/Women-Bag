import fs from 'node:fs/promises';
import { randomBytes } from 'node:crypto';
const file = new URL('../.env', import.meta.url);
try {
  await fs.access(file);
  console.log('.env already exists; left unchanged. Check DB_NAME=women and credentials.');
} catch {
  let example = await fs.readFile(new URL('../.env.example', import.meta.url), 'utf8');
  await fs.writeFile(file, example.replace('INTERNAL_SERVICE_KEY=', 'INTERNAL_SERVICE_KEY=' + randomBytes(32).toString('hex')).replace('ADMIN_MFA_ENCRYPTION_KEY=', 'ADMIN_MFA_ENCRYPTION_KEY=' + randomBytes(32).toString('hex')), {
    mode: 0o600
  });
  console.log('Created .env with local settings and a private service key. Edit DB credentials if needed.');
}
