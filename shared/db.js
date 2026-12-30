import mysql from 'mysql2/promise';
import { cfg } from './config.js';
export const pool = mysql.createPool(cfg.db);
export async function rows(sql, params = [], conn = pool) {
  const [r] = await conn.execute(sql, params);
  return r;
}
export async function tx(fn) {
  const c = await pool.getConnection();
  try {
    await c.beginTransaction();
    const r = await fn(c);
    await c.commit();
    return r;
  } catch (e) {
    await c.rollback();
    throw e;
  } finally {
    c.release();
  }
}
