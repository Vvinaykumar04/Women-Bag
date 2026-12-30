import readline from 'node:readline/promises';
import { stdin, stdout } from 'node:process';
import { rows, pool, tx } from '../shared/db.js';
import { cfg } from '../shared/config.js';
import { mail } from '../shared/http.js';
import { verifyPassword } from '../shared/password.js';
import { generateTotpSecret, encryptTotp, verifiedTotpStep } from '../shared/totp.js';
const rl = readline.createInterface({
  input: stdin,
  output: stdout
});
try {
  if (!/^[a-f0-9]{64}$/i.test(cfg.mfaKey || '')) throw Error('Configure ADMIN_MFA_ENCRYPTION_KEY privately before enrolling.');
  const email = mail(process.env.ADMIN_EMAIL || (await rl.question('Administrator email: '))),
    pass = process.env.ADMIN_PASSWORD;
  if (!pass || pass.length < 14) throw Error('Set the existing strong ADMIN_PASSWORD privately in your terminal (minimum 14 characters).');
  const [u] = await rows("SELECT id,password_hash FROM wh_identity_users WHERE email=? AND role='admin' AND active=1", [email]);
  if (!u || !(await verifyPassword(pass, u.password_hash))) throw Error('Could not verify administrator credentials.');
  const secret = generateTotpSecret();
  console.log('Private authenticator enrollment key (do not share or log): ' + secret);
  console.log('Issuer: WOMEN | Account: ' + email + ' | 6 digits / 30 seconds / SHA1');
  const code = await rl.question('Enter code from the authenticator: '),
    step = verifiedTotpStep(secret, code.trim());
  if (step === null) throw Error('Authenticator verification failed. Nothing changed.');
  const encrypted = encryptTotp(secret, cfg.mfaKey, u.id);
  await tx(async c => {
    const result = await rows("UPDATE wh_identity_users SET admin_totp_secret=?,admin_totp_last_step=? WHERE id=? AND password_hash=? AND role='admin'", [encrypted, step, u.id, u.password_hash], c);
    if (result.affectedRows !== 1) throw Error('Account changed during enrollment. Try again.');
    await rows('DELETE FROM wh_identity_sessions WHERE user_id=?', [u.id], c);
  });
  console.log('Authenticator enrolled. Prior sessions revoked. Wait for a new code before signing in.');
} catch (e) {
  console.error(e.message);
  process.exitCode = 1;
} finally {
  rl.close();
  await pool.end();
}
