import readline from 'node:readline/promises';
import { stdin, stdout } from 'node:process';
import { rows, pool } from '../shared/db.js';
import { hashPassword } from '../shared/password.js';
import { mail } from '../shared/http.js';
const rl = readline.createInterface({
  input: stdin,
  output: stdout
});
try {
  let name = process.env.ADMIN_NAME || (await rl.question('Admin name: ')),
    email = mail(process.env.ADMIN_EMAIL || (await rl.question('Admin email: '))),
    password = process.env.ADMIN_PASSWORD;
  if (!password) {
    console.log('For privacy, set ADMIN_PASSWORD in the current terminal session, then rerun npm run admin:create. PowerShell: $env:ADMIN_PASSWORD = Read-Host -MaskInput "Admin password"');
    process.exitCode = 1;
  } else {
    let [existing] = await rows('SELECT id, role FROM wh_identity_users WHERE email=?', [email]);
    if (existing) throw Error('An account with that email already exists. No role or password was changed.');
    await rows('INSERT INTO wh_identity_users(name,email,password_hash,role) VALUES(?,?,?,?)', [name.trim(), email, await hashPassword(password, process.env.APP_ENV === 'production' ? 14 : 8), 'admin']);
    console.log('Admin created. Sign in to http://localhost:5174.');
  }
} catch (e) {
  console.error(e.message);
  process.exitCode = 1;
} finally {
  rl.close();
  await pool.end();
}
