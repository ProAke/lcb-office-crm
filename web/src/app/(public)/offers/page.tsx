/* eslint-disable @next/next/no-img-element -- Office and admin-provided HTTPS images are rendered directly without server-side fetching. */
import Link from 'next/link';
import type { RowDataPacket } from 'mysql2';
import { getPool } from '@/lib/db';
import { hasTextPromotionStatus } from '@/lib/public-promotion';
import { offerImage } from '@/lib/offer-image';
import PublicPageHero from '@/components/PublicPageHero';
export const dynamic='force-dynamic';
export const metadata={title:'โปรโมชั่น | Laem Chabang Inter Auto Tire'};
export default async function Offers() {
 let rows:RowDataPacket[] | null=null;
 try {if (await hasTextPromotionStatus()) [rows] = await getPool().execute<RowDataPacket[]>("SELECT id,title,image_url FROM tb_promotion WHERE status = ? ORDER BY post_date DESC,id DESC LIMIT 100", ['active']);} catch { /* no demo fallback */ }
 return <><PublicPageHero eyebrow="OFFERS & PROMOTIONS" title="โปรโมชั่นพิเศษ เพื่อรถคันโปรดของคุณ" description="รวมข้อเสนอและกิจกรรมจากทางร้าน เลือกดูรายละเอียดและตรวจสอบเงื่อนไขกับทีมงานก่อนใช้บริการ" image="people"><Link href="/shop" className="inline-flex min-h-11 items-center justify-center rounded-lg bg-[#f6bf53] px-5 py-3 text-sm font-bold text-[#142638]">เลือกชมสินค้า</Link></PublicPageHero>
 <section className="mx-auto max-w-6xl px-5 pt-9 sm:pt-12"><div className="mb-6 flex items-end justify-between gap-3 border-b border-slate-200 pb-4"><div><p className="text-[10px] font-bold uppercase tracking-[.2em] text-[#b57a12]">OFFERS &amp; PROMOTIONS</p><h2 className="mt-1 text-xl font-bold sm:text-2xl">โปรโมชั่นทั้งหมด</h2></div><span className="text-xs text-slate-500">{rows ? `${rows.length} รายการ${rows.length === 100 ? 'แรก' : ''}` : ''}</span></div>
 {rows === null ? <p role="status" className="rounded-xl bg-white p-6 text-sm text-slate-600">ยังไม่สามารถแสดงโปรโมชั่นได้ กรุณาลองใหม่ภายหลัง</p> : rows.length ? <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{rows.map(p=>{const img=offerImage(p.image_url); return <article key={String(p.id)} className="group overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm"><Link href={`/offers/${encodeURIComponent(String(p.id))}`} className="block"><div className="aspect-[16/10] overflow-hidden bg-[#e7ebee]">{img ? <img src={img} alt="" loading="lazy" referrerPolicy="no-referrer" className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"/> : <div className="flex h-full items-center justify-center bg-[#20364a] text-center"><span className="text-sm font-bold tracking-[.2em] text-white/70">LCB <span className="text-[#f6bf53]">PROMOTION</span></span></div>}</div><div className="p-5"><p className="text-[10px] font-bold tracking-[.18em] text-[#b57a12]">PROMOTION</p><h3 className="mt-2 min-h-12 text-base font-bold leading-6 text-[#1c2d3d]">{String(p.title ?? '')}</h3><span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#a16b0c]">ดูรายละเอียด <span aria-hidden="true">→</span></span></div></Link></article>})}</div> : <p className="rounded-xl bg-white p-8 text-center text-sm text-slate-500">ยังไม่มีโปรโมชั่นที่เปิดใช้งาน</p>}</section></>;
}
