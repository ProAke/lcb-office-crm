import { notFound } from 'next/navigation';
import type { RowDataPacket } from 'mysql2';
import { getPool } from '@/lib/db';
import { hasTextPromotionStatus } from '@/lib/public-promotion';
import { cleanPromotionHtml, validExternalUrl } from '@/lib/promotion-content';
export const dynamic='force-dynamic';
export default async function Offer({params}: {params:Promise<{id:string}>}) {
 const id=Number((await params).id); if (!Number.isSafeInteger(id) || id<1) notFound();
 let rows:RowDataPacket[];
 try {if (!(await hasTextPromotionStatus())) return <p>ยังไม่สามารถแสดงโปรโมชั่นได้ กรุณาลองใหม่ภายหลัง</p>; [rows]=await getPool().execute<RowDataPacket[]>('SELECT title,content,link_url FROM tb_promotion WHERE id=? AND status=? LIMIT 1',[id,'active']);} catch {return <p>ยังไม่สามารถแสดงโปรโมชั่นได้ กรุณาลองใหม่ภายหลัง</p>;}
 if(!rows[0]) notFound(); const row=rows[0]; const link=String(row.link_url ?? '');
 return <article className="space-y-5"><h1 className="mt-6 text-2xl font-semibold">{String(row.title ?? '')}</h1><div className="leading-relaxed" dangerouslySetInnerHTML={{__html:cleanPromotionHtml(String(row.content ?? ''))}} />{link && validExternalUrl(link) && <a className="inline-block text-brand-700 underline" href={link} target="_blank" rel="noopener noreferrer">ดูข้อมูลเพิ่มเติม</a>}</article>;
}
