/* eslint-disable @next/next/no-img-element -- Product imagery is sourced from the Office catalogue and rendered directly. */
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { RowDataPacket } from "mysql2";
import { AddToCartButton } from "@/components/ShopCartControls";
import PublicPageHero from "@/components/PublicPageHero";
import { getPool } from "@/lib/db";
import { hasTextProductStatus } from "@/lib/public-products";
import { parseShopProductId, shopProductDetailQuery, shopRelatedProductsQuery } from "@/lib/shop-detail-query";
import { productImage } from "@/lib/shop-utils";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "รายละเอียดสินค้า | Laem Chabang Inter Auto Tire" };

type Product = { id: number; name: string; brand: string | null; category: string | null; price: number | string | null; image: string | null };
const baht = (value: unknown) => {
  const amount = Number(value);
  return value != null && Number.isFinite(amount) && amount > 0 ? `${amount.toLocaleString("th-TH", { maximumFractionDigits: 2 })} บาท` : null;
};

export default async function ShopProductDetail({ params }: { params: Promise<{ id: string }> }) {
  const id = parseShopProductId((await params).id);
  if (!id) notFound();

  let product: Product | null = null;
  let related: Product[] = [];
  let unavailable = false;
  try {
    if (await hasTextProductStatus()) {
      const detail = shopProductDetailQuery(id);
      const [rows] = await getPool().execute<(RowDataPacket & Product)[]>(detail.sql, detail.params);
      product = rows[0] ?? null;
      if (product) {
        const relatedQuery = shopRelatedProductsQuery({ id: product.id, brand: String(product.brand ?? ""), category: String(product.category ?? "") });
        if (relatedQuery) try {
          const [items] = await getPool().execute<(RowDataPacket & Product)[]>(relatedQuery.sql, relatedQuery.params);
          related = items;
        } catch { related = []; }
      }
    }
  } catch {
    unavailable = true;
  }
  if (!product && !unavailable) notFound();

  if (unavailable) return <>
    <PublicPageHero eyebrow="SHOP & PRODUCT" title="ยังโหลดรายละเอียดสินค้าไม่ได้" description="ระบบยังอ่านข้อมูลสินค้าจากรายการของร้านไม่ได้ กรุณาลองใหม่หรือติดต่อร้านเพื่อสอบถามข้อมูล" image="workshop" />
    <div className="mx-auto max-w-6xl px-5 py-8"><Link href="/shop" className="font-semibold text-[#805d13] underline">← กลับไปเลือกสินค้า</Link></div>
  </>;

  const image = productImage(product!.image);
  const price = baht(product!.price);
  const size = product!.name.match(/\b\d{3}\/\d{2}\s?R\d{2}\b/i)?.[0]?.replace(/\s+/g, " ") ?? null;
  const brand = String(product!.brand ?? "").trim();
  const category = String(product!.category ?? "").trim();
  const relatedHeading = category ? `สินค้าในหมวด ${category}` : `สินค้าเพิ่มเติมจาก ${brand}`;

  return <main className="mx-auto max-w-6xl px-5 py-6 sm:py-10">
    <nav aria-label="เส้นทางนำทาง" className="mb-5 text-xs text-slate-500"><Link href="/shop" className="hover:text-[#805d13] hover:underline">สินค้า</Link><span aria-hidden="true" className="mx-2">/</span><span className="text-slate-700">{product!.name}</span></nav>

    <section className="grid overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm lg:grid-cols-[1fr_.9fr]">
      <div className="relative flex min-h-[280px] items-center justify-center bg-[#f0f2f2] p-6 sm:min-h-[420px] sm:p-10">
        {image ? <img src={image} alt={product!.name} referrerPolicy="no-referrer" className="max-h-[440px] w-full object-contain" /> : <div className="grid aspect-square w-full max-w-md place-items-center rounded-xl bg-[#e5e9ea] text-center text-sm font-bold tracking-[.18em] text-slate-400">PRODUCT IMAGE<br />NOT PROVIDED</div>}
      </div>
      <div className="flex flex-col justify-center p-5 sm:p-8 lg:p-10">
        <div className="flex flex-wrap gap-2">{brand && <span className="rounded-full bg-[#f7f0df] px-3 py-1 text-xs font-bold text-[#805d13]">{brand}</span>}{category && <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">{category}</span>}</div>
        <p className="mt-5 text-xs font-bold tracking-[.2em] text-[#a16b0c]">PRODUCT DETAILS</p>
        <h1 className="mt-2 break-words text-2xl font-bold leading-tight text-[#172b3d] sm:text-3xl">{product!.name}</h1>
        <p className="mt-4 text-sm leading-7 text-slate-600">ตรวจสอบชื่อสินค้า ยี่ห้อ และข้อมูลที่ร้านระบุ พร้อมสอบถามความเหมาะสมกับรถก่อนสั่งซื้อหรือเข้ารับบริการ</p>
        <div className="mt-6 rounded-xl bg-[#f7f8f8] p-4">
          <p className="text-xs text-slate-500">ราคาที่แสดงในรายการสินค้า</p>
          <p className="mt-1 text-2xl font-bold text-[#172b3d]">{price ?? <span className="text-base">กรุณาติดต่อสอบถามราคา</span>}</p>
          <p className="mt-2 text-xs leading-5 text-slate-500">ราคาและความพร้อมของสินค้าต้องได้รับการยืนยันจากร้านก่อนสั่งซื้อ</p>
        </div>
        <div className="mt-5 max-w-sm"><AddToCartButton productId={product!.id} disabled={!price} /></div>
        <Link href="/contactus" className="mt-4 inline-flex min-h-11 items-center justify-center self-start rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-[#172b3d] hover:bg-slate-50">สอบถามรายละเอียดกับร้าน</Link>
      </div>
    </section>

    <div className="mt-8 grid gap-6 lg:grid-cols-[1.2fr_.8fr]">
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
        <p className="text-xs font-bold tracking-[.18em] text-[#a16b0c]">OVERVIEW</p>
        <h2 className="mt-2 text-xl font-bold text-[#172b3d]">ภาพรวมสินค้า</h2>
        <p className="mt-3 text-sm leading-7 text-slate-600">{product!.name}{brand ? ` จาก ${brand}` : ""}{category ? ` ในหมวด${category}` : ""} · โปรดตรวจสอบรุ่น ขนาด และข้อกำหนดการใช้งานให้ตรงกับรถของคุณกับทีมงานก่อนยืนยัน</p>
        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          <article className="rounded-xl bg-[#f7f8f8] p-4"><h3 className="font-semibold text-[#172b3d]">ตรวจสอบรุ่นและขนาด</h3><p className="mt-2 text-sm leading-6 text-slate-600">{size ? `ระบบพบข้อความขนาด “${size}” ในชื่อสินค้า โปรดยืนยันสเปกกับร้านก่อนเลือกซื้อ` : "ยืนยันรุ่นและขนาดที่เหมาะกับรถกับร้านก่อนสั่งซื้อ"}</p></article>
          <article className="rounded-xl bg-[#f7f8f8] p-4"><h3 className="font-semibold text-[#172b3d]">ราคาและความพร้อม</h3><p className="mt-2 text-sm leading-6 text-slate-600">ข้อมูลราคาและสินค้าอาจเปลี่ยนแปลง กรุณารอการยืนยันจากร้านก่อนชำระเงินหรือเดินทาง</p></article>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
        <p className="text-xs font-bold tracking-[.18em] text-[#a16b0c]">SPECIFICATIONS</p>
        <h2 className="mt-2 text-xl font-bold text-[#172b3d]">ข้อมูลสินค้า</h2>
        <dl className="mt-4 divide-y divide-slate-100 text-sm">
          <div className="flex justify-between gap-4 py-3"><dt className="text-slate-500">ชื่อสินค้า</dt><dd className="break-words text-right font-medium text-slate-800">{product!.name}</dd></div>
          <div className="flex justify-between gap-4 py-3"><dt className="text-slate-500">ยี่ห้อ</dt><dd className="text-right font-medium text-slate-800">{brand || "ไม่มีข้อมูล"}</dd></div>
          <div className="flex justify-between gap-4 py-3"><dt className="text-slate-500">หมวด</dt><dd className="text-right font-medium text-slate-800">{category || "ไม่มีข้อมูล"}</dd></div>
          {size && <div className="flex justify-between gap-4 py-3"><dt className="text-slate-500">ขนาดที่พบในชื่อ</dt><dd className="text-right font-medium text-slate-800">{size}</dd></div>}
          <div className="flex justify-between gap-4 py-3"><dt className="text-slate-500">รหัสอ้างอิง</dt><dd className="text-right font-medium text-slate-800">#{product!.id}</dd></div>
        </dl>
        <p className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs leading-5 text-amber-950">รายละเอียดทางเทคนิค การรับประกัน และตัวเลือกขนาดเพิ่มเติมจะแสดงเมื่อมีข้อมูลยืนยันจากร้าน</p>
      </section>
    </div>

    {related.length > 0 && <section className="mt-10"><div className="mb-4 flex flex-wrap items-end justify-between gap-3"><div><p className="text-xs font-bold tracking-[.18em] text-[#a16b0c]">MORE PRODUCTS</p><h2 className="mt-1 text-xl font-bold text-[#172b3d]">{relatedHeading}</h2></div><Link href="/shop" className="text-sm font-semibold text-[#805d13] underline">ดูสินค้าทั้งหมด</Link></div><div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-5">{related.map(item => {const itemImage=productImage(item.image);return <article key={item.id} className="overflow-hidden rounded-xl border border-slate-200 bg-white"><Link href={`/shop/${item.id}`} className="block"><div className="aspect-square bg-[#f0f2f2]">{itemImage ? <img src={itemImage} alt="" loading="lazy" referrerPolicy="no-referrer" className="h-full w-full object-contain"/> : <div className="grid h-full place-items-center text-xs text-slate-400">ไม่มีรูปสินค้า</div>}</div><div className="p-3"><p className="truncate text-[10px] font-bold text-[#a16b0c]">{String(item.brand ?? item.category ?? "สินค้า")}</p><h3 className="mt-1 line-clamp-2 min-h-10 text-sm font-semibold text-[#172b3d]">{item.name}</h3><p className="mt-2 text-sm font-bold text-[#172b3d]">{baht(item.price) ?? "สอบถามราคา"}</p></div></Link></article>;})}</div></section>}

    <p className="mt-8 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs leading-6 text-amber-950">หน้ารายละเอียดนี้แสดงจากข้อมูลในรายการสินค้าของร้าน ข้อมูลจำเพาะ/การรับประกันที่ไม่ได้ระบุไว้จะไม่ถูกคาดเดา และการส่งคำขอสั่งซื้อยังไม่ถือเป็นการยืนยันสต็อกหรือชำระเงิน</p>
  </main>;
}
