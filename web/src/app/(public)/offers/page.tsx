import Link from 'next/link';
import type { RowDataPacket } from 'mysql2';
import { getPool } from '@/lib/db';
import { hasTextPromotionStatus } from '@/lib/public-promotion';
export const dynamic='force-dynamic';
export default async function Offers() {
 let rows:RowDataPacket[] | null=null;
 try {if (await hasTextPromotionStatus()) [rows] = await getPool().execute<RowDataPacket[]>("SELECT id,title FROM tb_promotion WHERE status = ? ORDER BY post_date DESC,id DESC LIMIT 100", ['active']);} catch { /* no demo fallback */ }
 return <div className="space-y-4"><h1 className="mt-6 text-2xl font-semibold">โปรโมชั่นและกิจกรรม</h1>{rows === null ? <p role="status">ยังไม่สามารถแสดงโปรโมชั่นได้ กรุณาลองใหม่ภายหลัง</p> : rows.length ? <ul className="divide-y divide-slate-200">{rows.map(p=><li key={String(p.id)} className="py-4"><Link className="font-medium text-brand-700" href={`/offers/${encodeURIComponent(String(p.id))}`}>{String(p.title ?? '')} →</Link></li>)}</ul> : <p>ยังไม่มีโปรโมชั่นที่เปิดใช้งาน</p>}</div>;
}
