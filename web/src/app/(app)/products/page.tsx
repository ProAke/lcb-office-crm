import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getSession } from "@/lib/session";
import { getPool } from "@/lib/db";
import { listOfficeProducts, safePage, type CatalogQuery } from "@/lib/legacy-catalog";
import type { RowDataPacket } from "mysql2";

export const metadata: Metadata = { title: "สินค้า Office" };
export const dynamic = "force-dynamic";
const text = (value: unknown) => value == null ? "—" : String(value);
export default async function ProductsPage({ searchParams }: { searchParams: Promise<{brand?: string; category?: string; page?: string}> }) {
  const session = await getSession();
  if (session?.role !== "admin" || session.bootstrap) notFound();
  const params = await searchParams;
  const brand = typeof params.brand === "string" ? params.brand.slice(0, 255) : "";
  const category = typeof params.category === "string" ? params.category.slice(0, 255) : "";
  const page = safePage(params.page);
  const query: CatalogQuery = async (sql, values) => { const [rows] = await getPool().execute<RowDataPacket[]>(sql, values); return rows; };
  let result: Awaited<ReturnType<typeof listOfficeProducts>> | null = null;
  try { result = await listOfficeProducts(query, brand, category, page); } catch { /* Do not expose DB errors or use demo data. */ }
  const url = (n: number) => `/products?${new URLSearchParams({ ...(brand ? {brand} : {}), ...(category ? {category} : {}), page: String(n) })}`;
  return <div className="mx-auto max-w-6xl space-y-5"><header><h1 className="text-xl font-semibold">จัดการสินค้า</h1><p className="mt-1 text-sm text-muted">ข้อมูลจาก Office เดิม · อ่านอย่างเดียว · หน้าใหม่ยังไม่รองรับการเพิ่ม แก้ไข หรือลบ</p><Link href="/shop" target="_blank" className="mt-2 inline-block text-sm font-medium text-brand-700 underline">เปิดหน้าสินค้าสำหรับลูกค้า ↗</Link></header>
    {!result ? <p role="alert" className="rounded-lg bg-red-50 p-4 text-sm text-red-800">อ่านสินค้า ยี่ห้อหรือหมวดสินค้าไม่สำเร็จ ตรวจการเชื่อมต่อ สิทธิ์ SELECT และ schema Office ไม่มีข้อมูลจำลองแทน</p> : <section className="card overflow-x-auto"><form className="flex flex-wrap gap-2 border-b border-line p-4"><label className="sr-only" htmlFor="brand">ยี่ห้อ</label><select id="brand" name="brand" defaultValue={brand} className="input w-auto"><option value="">ทุกยี่ห้อ</option>{result.brands.map(b => <option key={text(b.id)} value={text(b.name)}>{text(b.name)}</option>)}</select><label className="sr-only" htmlFor="category">หมวดสินค้า</label><select id="category" name="category" defaultValue={category} className="input w-auto"><option value="">ทุกหมวด</option>{result.categories.map(c => <option key={text(c.id)} value={text(c.name)}>{text(c.name)}</option>)}</select><button className="btn-primary">ค้นหา</button><Link className="p-2 text-sm text-brand-700" href="/products">ล้างตัวกรอง</Link></form>
    <table className="w-full min-w-[600px] text-left text-sm"><thead className="bg-surface text-xs text-muted"><tr><th className="p-3">รหัส</th><th className="p-3">สินค้า</th><th className="p-3">ยี่ห้อ</th><th className="p-3">หมวด</th><th className="p-3">ราคา</th></tr></thead><tbody className="divide-y divide-line">{result.products.map(p => <tr key={text(p.id)}><td className="p-3">{text(p.id)}</td><td className="p-3">{text(p.name)}</td><td className="p-3">{text(p.brand)}</td><td className="p-3">{text(p.category)}</td><td className="p-3">{p.price == null || !Number.isFinite(Number(p.price)) ? "—" : Number(p.price).toLocaleString("th-TH", {maximumFractionDigits:2})}</td></tr>)}{!result.products.length && <tr><td colSpan={5} className="p-6 text-center text-muted">ไม่พบสินค้า</td></tr>}</tbody></table><div className="flex justify-between border-t border-line p-4 text-sm"><span>{page > 1 && <Link href={url(page-1)}>← ก่อนหน้า</Link>}</span><span>หน้า {page}</span><span>{result.hasNext && page < 10000 && <Link href={url(page+1)}>ถัดไป →</Link>}</span></div></section>}
  </div>;
}
