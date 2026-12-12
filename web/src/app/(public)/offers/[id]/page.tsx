/* eslint-disable @next/next/no-img-element -- Office and admin-provided HTTPS images are rendered directly without server-side fetching. */
import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { RowDataPacket } from 'mysql2';
import { getPool } from '@/lib/db';
import { hasTextPromotionStatus } from '@/lib/public-promotion';
import { cleanPromotionHtml, validExternalUrl } from '@/lib/promotion-content';
import { offerImage } from '@/lib/offer-image';
import ShareOffer from './ShareOffer';
export const dynamic='force-dynamic';
export async function generateMetadata({params}:{params:Promise<{id:string}>}) {
 const id=Number((await params).id); if (!Number.isSafeInteger(id) || id<1) return {title:'โปรโมชั่น'};
 try { if (!(await hasTextPromotionStatus())) return {title:'โปรโมชั่น'}; const [rows]=await getPool().execute<RowDataPacket[]>('SELECT title,image_url FROM tb_promotion WHERE id=? AND status=? LIMIT 1',[id,'active']); if (!rows[0]) return {title:'โปรโมชั่น'}; const title=String(rows[0].title || 'โปรโมชั่น'), image=offerImage(rows[0].image_url), url=`https://app.laemchabanginterautotire.com/offers/${id}`; return {title,alternates:{canonical:url},openGraph:{title,url,type:'website' as const,...(image?{images:[image]}:{})}}; } catch {return {title:'โปรโมชั่น'};}
}
export default async function Offer({params}: {params:Promise<{id:string}>}) {
 const id=Number((await params).id); if (!Number.isSafeInteger(id) || id<1) notFound();
 let rows:RowDataPacket[];
 try {if (!(await hasTextPromotionStatus())) return <p className="mx-auto max-w-4xl p-6">ยังไม่สามารถแสดงโปรโมชั่นได้ กรุณาลองใหม่ภายหลัง</p>; [rows]=await getPool().execute<RowDataPacket[]>('SELECT title,content,image_url,link_url FROM tb_promotion WHERE id=? AND status=? LIMIT 1',[id,'active']);} catch {return <p className="mx-auto max-w-4xl p-6">ยังไม่สามารถแสดงโปรโมชั่นได้ กรุณาลองใหม่ภายหลัง</p>;}
 if(!rows[0]) notFound(); const row=rows[0]; const link=String(row.link_url ?? ''), image=offerImage(row.image_url);
 return <article className="mx-auto max-w-4xl px-5 pt-7"><Link href="/offers" className="text-sm font-medium text-[#87600f]">← โปรโมชั่นทั้งหมด</Link><p className="mt-8 text-[10px] font-bold tracking-[.2em] text-[#b57a12]">PROMOTION</p><h1 className="mt-2 text-2xl font-bold leading-snug text-[#172b3d] sm:text-4xl">{String(row.title ?? '')}</h1>{image && <img src={image} alt="" referrerPolicy="no-referrer" className="mt-7 w-full rounded-xl object-contain"/>}<div className="mt-5"><Link href="/member" className="inline-flex w-full items-center justify-center rounded-lg bg-[#e6ad37] px-6 py-3 text-sm font-bold text-[#152739] sm:w-auto">รับข้อเสนอนี้ · เข้าสู่ระบบสมาชิก</Link><p className="mt-2 text-xs text-slate-600">เข้าสู่ระบบเพื่อดูข้อมูลสมาชิก การรับคะแนนกิจกรรมยังไม่เปิดใช้งานอัตโนมัติ</p><ShareOffer url={`https://app.laemchabanginterautotire.com/offers/${id}`} title={String(row.title ?? 'โปรโมชั่น')}/></div><div className="offer-content mt-7 break-words rounded-xl bg-white p-5 text-sm leading-7 sm:p-8" dangerouslySetInnerHTML={{__html:cleanPromotionHtml(String(row.content ?? ''))}} />{link && validExternalUrl(link) && <a className="mt-6 inline-flex rounded-lg bg-[#e6ad37] px-6 py-3 text-sm font-bold text-[#152739]" href={link} target="_blank" rel="noopener noreferrer">ดูข้อมูลเพิ่มเติม ↗</a>}</article>;
}
