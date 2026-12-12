import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getSession } from "@/lib/session";
import { getPool } from "@/lib/db";
import { listOfficePromotions, safePage, type CatalogQuery } from "@/lib/legacy-catalog";
import { DeletePromotion } from "./PromotionForm";
import HtmlDraftEditor from "@/components/HtmlDraftEditor";
import type { RowDataPacket } from "mysql2";
export const metadata: Metadata = { title: "โปรโมชั่น Office" };
export const dynamic = "force-dynamic";
const text = (value: unknown) => value == null ? "—" : String(value);
export default async function PromotionsPage({searchParams}: {searchParams: Promise<{page?: string}>}) {
  const session = await getSession(); if (session?.role !== "admin" || session.bootstrap) notFound();
  const page = safePage((await searchParams).page);
  const query: CatalogQuery = async (sql, values) => {const [rows] = await getPool().execute<RowDataPacket[]>(sql, values); return rows;};
  let result: Awaited<ReturnType<typeof listOfficePromotions>> | null = null;
  try { result = await listOfficePromotions(query, page); } catch { /* no demo fallback */ }
  return <div className="mx-auto max-w-6xl space-y-5"><header><h1 className="text-xl font-semibold">จัดการโปรโมชั่น</h1><p className="mt-1 text-sm text-muted">รายการ Office เดิม · ลิงก์หน้าลูกค้าแสดงเฉพาะโปรโมชั่นที่เปิดใช้งาน</p></header>
    <div className="flex gap-4 text-sm text-brand-700"><Link href="/promotions/new">＋ เพิ่มโปรโมชั่น</Link><Link href="/offers">หน้าลูกค้า</Link><Link href="/publish">ส่งข้อความผ่านช่องทางต่าง ๆ</Link></div>
    <HtmlDraftEditor kind="promotion" />
    {!result ? <p role="alert" className="rounded-lg bg-red-50 p-4 text-sm text-red-800">อ่านโปรโมชั่นจาก Office ไม่สำเร็จ ตรวจการเชื่อมต่อ สิทธิ์ SELECT และ schema ไม่มีข้อมูลจำลองแทน</p> : <section className="card overflow-x-auto"><table className="w-full min-w-[600px] text-left text-sm"><thead className="bg-surface text-xs text-muted"><tr><th className="p-3">รหัส</th><th className="p-3">ชื่อ</th><th className="p-3">สถานะ</th><th className="p-3">วันที่สร้าง</th><th className="p-3">จัดการ</th></tr></thead><tbody className="divide-y divide-line">{result.promotions.map(p => <tr key={text(p.id)}><td className="p-3">{text(p.id)}</td><td className="p-3">{text(p.title)}</td><td className="p-3">{text(p.status)}</td><td className="p-3">{text(p.created)}</td><td className="p-3"><div className="flex gap-3"><Link className="text-brand-700" href={`/promotions/${text(p.id)}`}>แก้ไข</Link><Link className="text-brand-700" href={`/offers/${text(p.id)}`} target="_blank">หน้าลูกค้า ↗</Link><DeletePromotion id={Number(p.id)} /></div></td></tr>)}{!result.promotions.length && <tr><td colSpan={5} className="p-6 text-center text-muted">ไม่พบโปรโมชั่น</td></tr>}</tbody></table><div className="flex justify-between border-t border-line p-4 text-sm"><span>{page > 1 && <Link href={`/promotions?page=${page-1}`}>← ก่อนหน้า</Link>}</span><span>หน้า {page}</span><span>{result.hasNext && page < 10000 && <Link href={`/promotions?page=${page+1}`}>ถัดไป →</Link>}</span></div></section>}
  </div>;
}
