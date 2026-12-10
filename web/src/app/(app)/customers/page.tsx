import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getSession } from "@/lib/session";
import { getPool } from "@/lib/db";
import { listLegacyMembers, type Member } from "@/lib/legacy-members";
import { thDate } from "@/lib/format";
import type { RowDataPacket } from "mysql2";

export const metadata: Metadata = { title: "สมาชิก Office" };
export const dynamic = "force-dynamic";

export default async function CustomersPage({ searchParams }: { searchParams: Promise<{ q?: string; page?: string }> }) {
  const session = await getSession();
  // Match the legacy member page's admin restriction; temporary setup users must not access customer data.
  if (session?.role !== "admin" || session.bootstrap) notFound();
  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q.trim().slice(0, 100) : "";
  const parsed = Number(params.page ?? 1);
  const page = Number.isSafeInteger(parsed) && parsed >= 1 && parsed <= 10000 ? parsed : 1;
  let result: { members: Member[]; hasNext: boolean } | null = null;
  try {
    result = await listLegacyMembers(async (sql, values) => {
      const [rows] = await getPool().execute<(RowDataPacket & Member)[]>(sql, values);
      return rows;
    }, q, page);
  } catch { /* no demo fallback or raw database errors */ }
  const pageLink = (p: number) => `/customers?${new URLSearchParams({ ...(q ? {q} : {}), page:String(p) })}`;
  return <div className="mx-auto max-w-6xl space-y-5">
    <header><h1 className="text-xl font-semibold tracking-tight">สมาชิก Office</h1><p className="mt-1 text-sm text-muted">ข้อมูลจากฐาน Office เดิม · อ่านอย่างเดียว · แสดงครั้งละ 50 ราย</p></header>
    <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">หน้านี้ยังไม่รองรับเพิ่มหรือแก้ไขสมาชิก กรุณาใช้ระบบ Office เดิมสำหรับการแก้ไขจนกว่าจะเชื่อมและทดสอบครบ</div>
    <form className="card flex flex-wrap gap-2 p-3"><label htmlFor="member-search" className="sr-only">ค้นหาสมาชิก</label><input id="member-search" name="q" defaultValue={q} maxLength={100} placeholder="ค้นหาชื่อ นามสกุล หรือเบอร์โทร" className="input max-w-sm" /><button className="rounded-lg bg-brand-700 px-4 py-2 text-sm font-medium text-white">ค้นหา</button></form>
    {!result ? <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">อ่านข้อมูลสมาชิกจากฐาน Office ไม่สำเร็จ ตรวจการเชื่อมต่อ สิทธิ์ SELECT และโครงสร้าง tb_member ในศูนย์การเชื่อมต่อ ไม่มีการแสดงข้อมูลเดโมแทน</div> : <section aria-label="รายชื่อสมาชิก" className="space-y-4">
      {result.members.length ? <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{result.members.map(member => {
        const name = [member.name, member.lastname].filter(Boolean).join(" ").trim() || "ไม่ระบุชื่อ";
        const date = member.registered && /^\d{4}-\d{2}-\d{2}$/.test(member.registered) ? thDate(member.registered) : "—";
        const points = member.points == null || !Number.isFinite(Number(member.points)) ? "—" : Number(member.points).toLocaleString("th-TH");
        return <article key={member.id} className="card flex flex-col gap-4 p-5"><div className="flex items-start gap-3"><span aria-hidden="true" className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-violet-100 text-lg font-semibold text-violet-700">{Array.from(name)[0]}</span><div className="min-w-0"><h2 className="break-words font-semibold">{name}</h2><p className="mt-1 text-xs text-muted">รหัสสมาชิก #{member.id}</p></div></div><dl className="grid grid-cols-2 gap-3 text-sm"><div><dt className="text-muted">โทรศัพท์</dt><dd className="mt-1 break-words">{member.phone || "—"}</dd></div><div><dt className="text-muted">คะแนนปัจจุบัน</dt><dd className="mt-1 font-semibold">{points}</dd></div><div className="col-span-2"><dt className="text-muted">วันที่สมัคร</dt><dd className="mt-1">{date}</dd></div></dl><Link className="mt-auto text-sm font-medium text-brand-700 hover:underline" href={`/customers/${member.id}`}>ดูรายละเอียดสมาชิก →</Link></article>;
      })}</div> : <p className="card p-8 text-center text-sm text-muted">ไม่พบสมาชิก</p>}
      <nav aria-label="หน้ารายชื่อสมาชิก" className="flex justify-between gap-3 rounded-xl border border-line bg-white p-4 text-sm"><span>{page > 1 && <Link href={pageLink(page - 1)} className="text-brand-700">← ก่อนหน้า</Link>}</span><span>หน้า {page}</span><span>{result.hasNext && page < 10000 && <Link href={pageLink(page + 1)} className="text-brand-700">ถัดไป →</Link>}</span></nav>
    </section>}
  </div>;
}
