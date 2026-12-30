import fs from 'node:fs/promises';
import { pool, rows } from '../shared/db.js';
import { cfg } from '../shared/config.js';
try {
  await rows('SELECT DATABASE() AS database_name');
  console.log('Connected to existing database:', cfg.db.database);
  await rows('CREATE TABLE IF NOT EXISTS wh_schema_migrations (version VARCHAR(160) PRIMARY KEY, applied_at DATETIME DEFAULT CURRENT_TIMESTAMP) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4');
  const dir = new URL('../database/migrations/', import.meta.url);
  for (const file of (await fs.readdir(dir)).filter(f => f.endsWith('.sql')).sort()) {
    const exists = await rows('SELECT version FROM wh_schema_migrations WHERE version=?', [file]);
    if (exists.length) {
      console.log('Already applied:', file);
      continue;
    }
    const body = await fs.readFile(new URL(file, dir), 'utf8');
    for (const sql of body.split(';').map(s => s.trim()).filter(Boolean)) await rows(sql);
    await rows('INSERT INTO wh_schema_migrations(version) VALUES(?)', [file]);
    console.log('Applied:', file);
  }
  console.log('Migration complete. No existing non-WOMEN tables were deleted.');
} catch (e) {
  console.error('Migration failed:', e.code || '', e.message);
  console.error('Start XAMPP MySQL and verify the existing women database and .env credentials. No destructive reset is attempted.');
  process.exitCode = 1;
} finally {
  await pool.end();
}
