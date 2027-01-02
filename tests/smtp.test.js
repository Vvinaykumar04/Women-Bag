import test from 'node:test';
import assert from 'node:assert/strict';
import { encryptPassword, decryptPassword, validateSmtp, publicSettings, contactMail, defaultSmtp } from '../services/catalog/mailer.js';
import { defaultContent, normalizeContent } from '../apps/shared/content.js';
const key = 'a'.repeat(64);
test('SMTP password is encrypted and bound to the service key', () => {
  const enc = encryptPassword('s3cret pass', key);
  assert(!enc.includes('s3cret'));
  assert.equal(decryptPassword(enc, key), 's3cret pass');
  assert.throws(() => decryptPassword(enc, 'b'.repeat(64)));
});
test('SMTP settings never expose the password', () => {
  const v = publicSettings({
    enabled: 1,
    password_enc: 'x.y.z'
  });
  assert.equal(v.hasPassword, true);
  assert(!JSON.stringify(v).includes('x.y.z'));
});
test('SMTP settings are validated', () => {
  assert.equal(validateSmtp({
    ...defaultSmtp,
    password: 'abcd efgh'
  }).password, 'abcdefgh');
  for (const bad of [{ host: 'http://x' }, { port: 70000 }, { security: 'none' }, { notifyEmail: 'x' }]) assert.throws(() => validateSmtp({
    ...defaultSmtp,
    ...bad
  }));
});
test('enquiry email replies to the customer and has a single-line subject', () => {
  const m = contactMail({
    from_name: 'E',
    from_email: 'from@example.com',
    notify_email: 'to@example.com'
  }, {
    name: 'Asha',
    email: 'asha@example.com',
    subject: 'Hi\r\nBcc: x@example.com',
    message: 'Hello there'
  });
  assert.equal(m.replyTo.address, 'asha@example.com');
  assert(!/[\r\n]/.test(m.subject));
  assert(m.text.includes('Hello there'));
});
test('blank stored contact details use the store defaults, saved ones are kept', () => {
  const c = structuredClone(defaultContent);
  c.pages.contact.email = c.pages.contact.phone = c.pages.contact.address = '';
  assert.equal(normalizeContent(c).pages.contact.email, 'errovin.offical@gmail.com');
  assert(normalizeContent(c).pages.contact.phone);
  assert.equal(normalizeContent(c).pages.contact.address, 'Ekma, Chapra, Bihar, India');
  c.pages.contact.email = 'new@example.com';
  assert.equal(normalizeContent(c).pages.contact.email, 'new@example.com');
});
