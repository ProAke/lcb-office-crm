#!/usr/bin/env node
import mysql from 'mysql2/promise';
import { pathToFileURL } from 'node:url';

export const countQuery = `SELECT (SELECT COUNT(*) FROM tb_member) AS members,
  (SELECT COUNT(*) FROM tb_booking) AS bookings,
  (SELECT COUNT(*) FROM tb_promotion WHERE status = 'active') AS active_promotions`;

export async function readCounts(connection) {
  const [rows] = await connection.execute(countQuery);
  const row = rows[0];
  if (!row || !['members', 'bookings', 'active_promotions'].every(k => row[k] !== null && row[k] !== undefined && row[k] !== '' && Number.isSafeInteger(Number(row[k])) && Number(row[k]) >= 0)) throw new Error('invalid result');
  return { members: Number(row.members), bookings: Number(row.bookings), active_promotions: Number(row.active_promotions) };
}

async function main() {
  let url;
  try { url = new URL(process.env.DATABASE_URL || ''); } catch { /* no secret output */ }
  if (!url || url.protocol !== 'mysql:' || !url.hostname || !url.pathname || url.pathname === '/') {
    console.error('ยังไม่ได้ตั้ง DATABASE_URL ที่ถูกต้องบนเซิร์ฟเวอร์'); process.exitCode = 2; return;
  }
  let conn;
  try {
    conn = await mysql.createConnection({ uri: url.href, connectTimeout: 8000 });
    const counts = await readCounts(conn);
    console.log(`สมาชิก: ${counts.members}\nคิวจองทั้งหมด: ${counts.bookings}\nโปรโมชั่นสถานะ active: ${counts.active_promotions}`);
    console.log('ผล ณ เวลาที่ตรวจ โปรดเทียบกับ phpMyAdmin อีกครั้ง; การตรวจนี้ไม่ได้เชื่อม CRM หรือบัญชีจริง');
  } catch {
    console.error('อ่านจำนวนไม่สำเร็จ ตรวจการเชื่อมต่อฐานเดิม สิทธิ์ SELECT และชื่อตารางบนเซิร์ฟเวอร์'); process.exitCode = 2;
  } finally { if (conn) await conn.end().catch(() => {}); }
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main();
