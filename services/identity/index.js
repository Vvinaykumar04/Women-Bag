import { decryptTotp, verifiedTotpStep } from '../../shared/totp.js';
import { randomBytes } from 'node:crypto';
import { cfg } from '../../shared/config.js';
import { rows, tx } from '../../shared/db.js';
import { appFor, finish, fail, sha, mail, string } from '../../shared/http.js';
import { hashPassword, verifyPassword, isLegacyPasswordHash } from '../../shared/password.js';
const app = appFor('identity');
const publicUser = u => ({
  id: Number(u.id),
  name: u.name,
  email: u.email,
  role: u.role
});
const dummyHash = 'scrypt$32768$8$3$' + randomBytes(16).toString('hex') + '$' + randomBytes(64).toString('hex');
async function session(user, remember = false, mfa = false, conn) {
  const token = randomBytes(32).toString('hex'),
    minutes = cfg.production && user.role === 'admin' ? 480 : remember ? 43200 : 1440;
  await rows('INSERT INTO wh_identity_sessions(token_hash,user_id,expires_at,last_seen_at,admin_mfa_verified) VALUES(?,?,DATE_ADD(UTC_TIMESTAMP(), INTERVAL ? MINUTE),UTC_TIMESTAMP(),?)', [sha(token), user.id, minutes, mfa], conn);
  return {
    token,
    days: minutes / 1440,
    user: publicUser(user)
  };
}
app.post('/signup', async (req, res) => {
  const b = req.body,
    name = string(b.name, 'name', 150, 2),
    email = mail(b.email),
    password = await hashPassword(b.password, cfg.production ? 12 : 8);
  let u = await tx(async c => {
    const r = await rows('INSERT INTO wh_identity_users(name,email,password_hash) VALUES(?,?,?)', [name, email, password], c);
    return {
      id: r.insertId,
      name,
      email,
      role: 'customer'
    };
  });
  res.status(201).json(await session(u, b.remember === true));
});
app.post('/login', async (req, res) => {
  const b = req.body,
    email = mail(b.email);
  const [u] = await rows('SELECT id,name,email,role,password_hash,active,admin_totp_secret,admin_totp_last_step FROM wh_identity_users WHERE email=?', [email]);
  // Unknown accounts pay the same password verification cost as known accounts.
  const verified = await verifyPassword(b.password, u?.password_hash || dummyHash);
  if (!u || !u.active || !verified) fail(401, 'Invalid email or password');
  if (b.admin === true && u.role !== 'admin') fail(403, 'Admin access required');
  if (b.admin !== true && u.role !== 'customer') fail(403, 'Use the dedicated admin login');
  let mfa = false,
    step = null;
  if (u.role === 'admin' && (cfg.production || u.admin_totp_secret)) {
    if (cfg.production && String(b.password).length < 14) fail(403, 'Update the administrator password using the secure operator command before production login.');
    if (!u.admin_totp_secret) fail(403, 'Administrator authenticator enrollment is required. Contact the server operator.');
    let secret;
    try {
      secret = decryptTotp(u.admin_totp_secret, cfg.mfaKey, u.id);
    } catch {
      fail(503, 'Administrator authenticator is unavailable');
    }
    step = verifiedTotpStep(secret, b.totpCode);
    if (step === null) fail(401, 'Enter a valid six-digit authenticator code.');
    mfa = true;
  }
  const upgraded = isLegacyPasswordHash(u.password_hash) ? await hashPassword(b.password) : null;
  // Serialize session issuance with password changes and MFA re-enrollment/replay checks.
  const result = await tx(async c => {
    const [current] = await rows('SELECT id,name,email,role,active,password_hash,admin_totp_secret,admin_totp_last_step FROM wh_identity_users WHERE id=? FOR UPDATE', [u.id], c);
    if (!current || !current.active || current.role !== u.role || current.password_hash !== u.password_hash || current.admin_totp_secret !== u.admin_totp_secret) fail(401, 'Account changed. Please sign in again.');
    if (mfa) {
      if (current.admin_totp_last_step !== null && Number(current.admin_totp_last_step) >= step) fail(401, 'Authenticator code already used. Wait for a new code.');
      await rows('UPDATE wh_identity_users SET admin_totp_last_step=? WHERE id=?', [step, u.id], c);
    }
    if (upgraded) await rows('UPDATE wh_identity_users SET password_hash=? WHERE id=?', [upgraded, u.id], c);
    await rows('DELETE FROM wh_identity_sessions WHERE user_id=? AND expires_at<=UTC_TIMESTAMP()', [u.id], c);
    return await session(current, b.remember === true, mfa, c);
  });
  res.json(result);
});
app.post('/session', async (req, res) => {
  const token = String(req.body.token || '');
  if (!/^[a-f0-9]{64}$/.test(token)) return res.json({
    user: null
  });
  const tokenHash = sha(token);
  const [u] = await rows("SELECT u.id,u.name,u.email,u.role,s.admin_mfa_verified FROM wh_identity_sessions s JOIN wh_identity_users u ON u.id=s.user_id WHERE s.token_hash=? AND s.expires_at>UTC_TIMESTAMP() AND u.active=1 AND (u.role='admin' AND s.last_seen_at>DATE_SUB(UTC_TIMESTAMP(),INTERVAL 30 MINUTE) OR u.role='customer' AND s.last_seen_at>DATE_SUB(UTC_TIMESTAMP(),INTERVAL 7 DAY))", [tokenHash]);
  if (!u || cfg.production && u.role === 'admin' && !u.admin_mfa_verified) return res.json({
    user: null
  });
  await rows('UPDATE wh_identity_sessions SET last_seen_at=UTC_TIMESTAMP() WHERE token_hash=? AND last_seen_at<DATE_SUB(UTC_TIMESTAMP(),INTERVAL 5 MINUTE)', [tokenHash]);
  res.json({
    user: publicUser(u)
  });
});
app.post('/logout', async (req, res) => {
  const token = String(req.body.token || '');
  if (token) await rows('DELETE FROM wh_identity_sessions WHERE token_hash=?', [sha(token)]);
  res.json({
    ok: true
  });
});
app.get('/customers', async (req, res) => res.json(await rows("SELECT id,name,email,active,created_at AS createdAt FROM wh_identity_users WHERE role='customer' ORDER BY id DESC LIMIT 1000")));
finish(app, 'identity', cfg.ports.identity);
