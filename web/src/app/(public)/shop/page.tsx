/* eslint-disable @next/next/no-img-element -- Images come from Office and are loaded directly without server fetching. */
import Link from 'next/link';
import type { RowDataPacket } from 'mysql2';
import { getPool } from '@/lib/db';
import { hasTextProductStatus } from '@/lib/public-products';
import { productImage, SHOP_PAGE_SIZE, shopPage } from '@/lib/shop-utils';
import { shopQuery, CATEGORY_QUERY } from '@/lib/shop-query';
import { AddToCartButton, ShopCartLink } from '@/components/ShopCartControls';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'สินค้า | Laem Chabang Inter Auto Tire' };

export default async function Shop({ searchParams }: { searchParams: Promise<{ page?: string; category?: string; q?: string }> }) {
  const params = await searchParams;
  const page = shopPage(params.page);
  const category = typeof params.category === 'string' ? params.category.slice(0, 255) : '';
  const q = typeof params.q === 'string' ? params.q.trim().slice(0, 100) : '';
  let rows: RowDataPacket[] | null = null, categories: RowDataPacket[] = [];
  try {
    if (await hasTextProductStatus()) {
      const query = shopQuery(category, q, page);
      [rows] = await getPool().execute<RowDataPacket[]>(query.sql, query.params);
      [categories] = await getPool().execute<RowDataPacket[]>(CATEGORY_QUERY, ['active']);
    }
  } catch { rows = null; }
  const pageUrl = (n: number) => `/shop?${new URLSearchParams({ ...(category ? { category } : {}), ...(q ? { q } : {}), page: String(n) })}`;
  const hasNext = rows !== null && rows.length > SHOP_PAGE_SIZE;
  const products = rows?.slice(0, SHOP_PAGE_SIZE);
  return <>
    <section className="bg-[#152739] px-5 py-12 text-white sm:py-16"><div className="mx-auto max-w-6xl"><div className="flex flex-wrap items-start justify-between gap-4"><div><p className="text-[11px] font-bold uppercase tracking-[.25em] text-[#f6bf53]">LAEM CHABANG INTER AUTO TIRE</p><h1 className="mt-3 text-3xl font-bold sm:text-5xl">สินค้าสำหรับ<span className="text-[#f6bf53]">รถของคุณ</span></h1><p className="mt-4 text-sm text-slate-200 sm:text-base">เลือกชมสินค้า ใส่ตะกร้า และส่งคำขอสั่งซื้อให้ร้านยืนยัน</p></div><ShopCartLink /></div></div></section>
    <section className="mx-auto max-w-6xl px-5 pt-9">
      {rows !== null && <>
        <div className="mb-9"><div className="mb-4 flex items-end justify-between"><h2 className="text-xl font-bold">เลือกหมวดสินค้า</h2><Link href="/shop" className="text-sm font-medium text-[#976711]">ดูทั้งหมด</Link></div><div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">{categories.map(c => { const name = String(c.category), image = productImage(c.image); return <Link key={name} href={`/shop?${new URLSearchParams({ category: name })}`} className="overflow-hidden rounded-xl border border-slate-200 bg-white"><div className="aspect-[3/2] bg-slate-100">{image ? <img src={image} alt="" loading="lazy" referrerPolicy="no-referrer" className="h-full w-full object-contain" /> : <div className="grid h-full place-items-center text-xs font-bold text-slate-400">LCB</div>}</div><p className="p-3 text-sm font-semibold">{name}</p></Link>; })}</div></div>
        <form className="mb-7 flex flex-wrap gap-2" action="/shop"><label className="sr-only" htmlFor="shop-search">ค้นหาสินค้า</label><input className="min-w-0 flex-1 rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm" id="shop-search" name="q" defaultValue={q} maxLength={100} placeholder="ค้นหาชื่อ ยี่ห้อ หรือหมวดสินค้า" />{category && <input type="hidden" name="category" value={category} />}<button className="rounded-lg bg-[#172b3d] px-5 py-3 text-sm font-semibold text-white">ค้นหา</button></form>
      </>}
      <div className="mb-6 border-b border-slate-200 pb-4"><p className="text-[10px] font-bold tracking-[.2em] text-[#b57a12]">OUR PRODUCTS</p><h2 className="mt-1 text-xl font-bold sm:text-2xl">{category ? `หมวด ${category}` : 'สินค้าทั้งหมด'}</h2></div>
      {products === undefined ? <p role="status" className="rounded-xl bg-white p-6 text-sm text-slate-600">ยังไม่สามารถแสดงสินค้าได้ กรุณาลองใหม่ภายหลัง</p> : products.length ? <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">{products.map(p => { const image = productImage(p.image), price = Number(p.price), priceValid = p.price != null && Number.isFinite(price) && price > 0; return <article key={String(p.id)} className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm"><div className="aspect-square bg-[#edf0f1]">{image ? <img src={image} alt="" loading="lazy" referrerPolicy="no-referrer" className="h-full w-full object-contain" /> : <div className="grid h-full place-items-center text-xs font-bold tracking-widest text-slate-400">LCB PRODUCT</div>}</div><div className="p-3 sm:p-5"><p className="truncate text-[10px] font-bold tracking-wider text-[#a36d10]">{String(p.brand || p.category || 'PRODUCT')}</p><h3 className="mt-2 min-h-12 break-words text-sm font-bold leading-6 sm:text-base">{String(p.name ?? '')}</h3><p className="mt-3 text-sm font-semibold text-[#213b50]">{priceValid ? `${price.toLocaleString('th-TH', { maximumFractionDigits: 2 })} บาท` : 'ติดต่อสอบถามราคา'}</p><AddToCartButton productId={Number(p.id)} disabled={!priceValid} /></div></article>; })}</div> : <p className="rounded-xl bg-white p-8 text-center text-sm text-slate-500">ยังไม่มีสินค้าที่เปิดใช้งาน</p>}
      {products && <nav aria-label="หน้าสินค้า" className="mt-8 flex justify-between text-sm"><span>{page > 1 && <Link className="font-semibold text-[#976711]" href={pageUrl(page - 1)}>← ก่อนหน้า</Link>}</span><span>หน้า {page}</span><span>{hasNext && page < 10000 && <Link className="font-semibold text-[#976711]" href={pageUrl(page + 1)}>ถัดไป →</Link>}</span></nav>}
      <p className="mt-8 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs leading-6 text-amber-950">การส่งคำขอยังไม่ถือเป็นการยืนยันสต็อกหรือชำระเงิน ร้านจะตรวจสินค้า ราคา ค่าจัดส่ง และแจ้งวิธีชำระเงินก่อนยืนยันคำสั่งซื้อ</p>
    </section>
  </>;
}
