// SMTP settings (managed in Admin → Settings) and contact enquiry notifications.
import { randomBytes, createCipheriv, createDecipheriv, hkdfSync } from 'node:crypto';
import nodemailer from 'nodemailer';
import { rows } from '../../shared/db.js';
import { cfg } from '../../shared/config.js';
import { fail, integer, mail, string } from '../../shared/http.js';
export const defaultSmtp = {
  enabled: false,
  host: 'smtp.gmail.com',
  port: 465,
  security: 'ssl',
  username: 'errovin.offical@gmail.com',
  fromName: 'ERROVIN',
  fromEmail: 'errovin.offical@gmail.com',
  notifyEmail: 'errovin.offical@gmail.com'
};
const AAD = Buffer.from('women:smtp-password'),
  SEND_TIMEOUT = 10000;
const passwordKey = key => Buffer.from(hkdfSync('sha256', key, '', 'women:smtp:v1', 32));
export function encryptPassword(value, key) {
  const iv = randomBytes(12),
    cipher = createCipheriv('aes-256-gcm', passwordKey(key), iv);
  cipher.setAAD(AAD);
  const data = Buffer.concat([cipher.update(value, 'utf8'), cipher.final()]);
  return [iv, cipher.getAuthTag(), data].map(b => b.toString('hex')).join('.');
}
export function decryptPassword(value, key) {
  const [iv, tag, data] = String(value).split('.').map(x => Buffer.from(x, 'hex'));
  const decipher = createDecipheriv('aes-256-gcm', passwordKey(key), iv);
  decipher.setAAD(AAD);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(data), decipher.final()]).toString('utf8');
}
async function loadRow() {
  const [r] = await rows('SELECT enabled,host,port,security,username,password_enc,from_name,from_email,notify_email,last_sent_at,last_error FROM wh_smtp_settings WHERE id=1');
  return r;
}
// The password itself is never returned, only whether one is saved.
export function publicSettings(r) {
  if (!r) return {
    ...defaultSmtp,
    hasPassword: false,
    lastSentAt: null,
    lastError: null
  };
  return {
    enabled: !!r.enabled,
    host: r.host,
    port: r.port,
    security: r.security,
    username: r.username,
    fromName: r.from_name,
    fromEmail: r.from_email,
    notifyEmail: r.notify_email,
    hasPassword: !!r.password_enc,
    lastSentAt: r.last_sent_at,
    lastError: r.last_error
  };
}
export const getSmtp = async () => publicSettings(await loadRow());
export function validateSmtp(b = {}) {
  const host = string(b.host, 'SMTP host', 253).toLowerCase();
  if (!/^[a-z0-9]([a-z0-9.-]*[a-z0-9])?$/.test(host)) fail(400, 'Enter a valid SMTP host, for example smtp.gmail.com');
  if (!['ssl', 'starttls'].includes(b.security)) fail(400, 'Choose SSL/TLS or STARTTLS');
  let password = b.password === undefined || b.password === null ? '' : b.password;
  if (typeof password !== 'string' || password.length > 500) fail(400, 'Invalid SMTP password');
  // Google displays app passwords in groups separated by spaces.
  if (host === 'smtp.gmail.com') password = password.replace(/\s+/g, '');
  return {
    enabled: b.enabled === true,
    host,
    port: integer(b.port, 'SMTP port', 1, 65535),
    security: b.security,
    username: string(b.username, 'SMTP username', 254),
    password,
    fromName: string(b.fromName, 'sender name', 150).replace(/[\r\n]+/g, ' '),
    fromEmail: mail(b.fromEmail),
    notifyEmail: mail(b.notifyEmail)
  };
}
export async function saveSmtp(body) {
  const v = validateSmtp(body),
    old = await loadRow();
  let enc = old?.password_enc || '';
  if (v.password) enc = encryptPassword(v.password, cfg.key);
  // A saved password must never be sent to a different server or account.
  else if (enc && (old.host !== v.host || old.username !== v.username)) fail(400, 'Enter the SMTP password again when changing the host or username');
  if (v.enabled && !enc) fail(400, 'Enter the SMTP password before enabling email notifications');
  await rows(`INSERT INTO wh_smtp_settings(id,enabled,host,port,security,username,password_enc,from_name,from_email,notify_email) VALUES(1,?,?,?,?,?,?,?,?,?)
    ON DUPLICATE KEY UPDATE enabled=VALUES(enabled),host=VALUES(host),port=VALUES(port),security=VALUES(security),username=VALUES(username),password_enc=VALUES(password_enc),from_name=VALUES(from_name),from_email=VALUES(from_email),notify_email=VALUES(notify_email),last_error=NULL`, [v.enabled ? 1 : 0, v.host, v.port, v.security, v.username, enc, v.fromName, v.fromEmail, v.notifyEmail]);
  return getSmtp();
}
export function contactMail(r, m) {
  return {
    from: {
      name: r.from_name,
      address: r.from_email
    },
    to: {
      name: '',
      address: r.notify_email
    },
    replyTo: {
      name: m.name,
      address: m.email
    },
    subject: 'New enquiry: ' + m.subject.replace(/[\r\n]+/g, ' '),
    text: ['A new message was submitted through the Contact Us form.', '', 'Name: ' + m.name, 'Email: ' + m.email, 'Phone: ' + (m.phone || '-'), 'Subject: ' + m.subject, '', m.message, '', 'Reply to this email to answer the customer. All enquiries are listed in Admin > Contact Messages.'].join('\n')
  };
}
function explain(e) {
  if (e.code === 'EAUTH') return 'SMTP login failed. Check the username and password (Gmail needs an App Password).';
  if (['ETIMEDOUT', 'ECONNECTION', 'ECONNREFUSED', 'ESOCKET', 'EDNS', 'ENOTFOUND'].includes(e.code)) return 'Could not connect to the SMTP server. Check the host, port and security type, and whether your hosting plan allows outgoing SMTP.';
  return 'Email could not be sent: ' + e.message;
}
async function deliver(r, message) {
  let password;
  try {
    password = decryptPassword(r.password_enc, cfg.key);
  } catch {
    throw Error('the saved SMTP password cannot be read. Enter it again in Settings.');
  }
  const transport = nodemailer.createTransport({
    host: r.host,
    port: r.port,
    secure: r.security === 'ssl',
    requireTLS: r.security === 'starttls',
    auth: {
      user: r.username,
      pass: password
    },
    connectionTimeout: SEND_TIMEOUT,
    greetingTimeout: SEND_TIMEOUT,
    socketTimeout: SEND_TIMEOUT
  });
  let timer;
  try {
    await Promise.race([transport.sendMail(message), new Promise((_, reject) => {
      timer = setTimeout(() => reject(Object.assign(Error('Timed out'), {
        code: 'ETIMEDOUT'
      })), SEND_TIMEOUT);
    })]);
  } finally {
    clearTimeout(timer);
    transport.close();
  }
}
// Sends and records the outcome. Returns an error message, or null on success.
async function sendAndRecord(r, message) {
  let error = null;
  try {
    await deliver(r, message);
  } catch (e) {
    error = explain(e).slice(0, 500);
    console.error('[catalog] SMTP delivery failed:', e.code || '', error);
  }
  await rows(error ? 'UPDATE wh_smtp_settings SET last_error=? WHERE id=1' : 'UPDATE wh_smtp_settings SET last_error=NULL,last_sent_at=UTC_TIMESTAMP() WHERE id=1', error ? [error] : []);
  return error;
}
export async function sendTest() {
  const r = await loadRow();
  if (!r?.password_enc) fail(400, 'Save the SMTP settings and password first');
  const error = await sendAndRecord(r, {
    from: {
      name: r.from_name,
      address: r.from_email
    },
    to: r.notify_email,
    subject: 'SMTP test email',
    text: 'Your SMTP settings are working. Contact Us enquiries will be sent to this address when notifications are enabled.'
  });
  if (error) fail(400, error);
  return {
    ok: true,
    sentTo: r.notify_email
  };
}
// Never rejects: the enquiry is already stored, so mail problems must not affect the customer.
export async function notifyContact(message) {
  try {
    const r = await loadRow();
    if (r?.enabled && r.password_enc) await sendAndRecord(r, contactMail(r, message));
  } catch (e) {
    console.error('[catalog] Contact notification failed:', e.code || '', e.message);
  }
}
