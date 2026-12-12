import type { RowDataPacket } from 'mysql2';
import { getPool } from './db';
/** Avoid numeric coercion exposing non-active products. */
export async function hasTextProductStatus() {
 const [rows]=await getPool().execute<RowDataPacket[]>("SELECT DATA_TYPE AS dataType, COLUMN_TYPE AS columnType FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='tb_products' AND COLUMN_NAME='status'");
 if (rows.length !== 1) return false;
 const type=String(rows[0].dataType).toLowerCase();
 return type==='enum' ? String(rows[0].columnType).toLowerCase().includes("'active'") : ['varchar','char','text'].includes(type);
}
