import { rows, pool, tx } from '../shared/db.js';
import { hashPassword } from '../shared/password.js';
import { mail } from '../shared/http.js';
try {
  const email = mail(process.env.ADMIN_EMAIL || 'admin@admin.com'),
    password = process.env.ADMIN_PASSWORD;
  if (!password || password.length < (process.env.APP_ENV === 'production' ? 14 : 12)) throw Error('Set ADMIN_PASSWORD privately in your terminal to at least 12 characters (14 in production) before running this command.');
  const hash = await hashPassword(password);
  await tx(async c => {
    let [u] = await rows("SELECT id FROM wh_identity_users WHERE email=? AND role='admin' FOR UPDATE", [email], c);
    if (!u) throw Error('Admin account not found');
    await rows('UPDATE wh_identity_users SET password_hash=? WHERE id=?', [hash, u.id], c);
    await rows('DELETE FROM wh_identity_sessions WHERE user_id=?', [u.id], c);
  });
  console.log('Admin password changed; previous sessions invalidated.');
} catch (e) {
  console.error(e.message);
  process.exitCode = 1;
} finally {
  await pool.end();
}
