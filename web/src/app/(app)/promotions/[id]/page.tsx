import Link from 'next/link';
import { getSession } from '@/lib/session';
import { getPool } from '@/lib/db';
import { notFound } from 'next/navigation';
import type { RowDataPacket } from 'mysql2';
import PromotionForm from '../PromotionForm';
export const dynamic = 'force-dynamic';
export default async function EditPromotion({params}: {params:Promise<{id:string}>}) {
 const user=await getSession(); if(user?.role !== 'admin' || user.bootstrap) notFound();
 const id=Number((await params).id); if(!Number.isSafeInteger(id) || id<1) notFound();
 let row: RowDataPacket | undefined;
 try {const [rows]=await getPool().execute<RowDataPacket[]>("SELECT id,title,content,image_url,link_url,status,DATE_FORMAT(post_date, '%Y-%m-%dT%H:%i') AS post_date FROM tb_promotion WHERE id=? LIMIT 1",[id]); row=rows[0];} catch {return <p role="alert">อ่านโปรโมชั่นไม่สำเร็จ ตรวจการเชื่อมต่อและ schema</p>;}
 if(!row) notFound();
 return <div className="mx-auto max-w-4xl space-y-4"><h1 className="text-xl font-semibold">แก้ไขโปรโมชั่น</h1><p className="text-sm"><Link className="text-brand-700 underline" href={`/offers/${id}`} target="_blank">เปิดหน้าสำหรับลูกค้า ↗</Link> <span className="text-muted">(แสดงเฉพาะโปรโมชั่นที่เปิดใช้งาน)</span></p><PromotionForm initial={{id,title:String(row.title ?? ''),content:String(row.content ?? ''),image_url:String(row.image_url ?? ''),link_url:String(row.link_url ?? ''),post_date:String(row.post_date ?? ''),status:String(row.status ?? '')}}/></div>;
}
