import Link from "next/link";
import type { RowDataPacket } from "mysql2";
import { getSession } from "@/lib/session";
import { getPool } from "@/lib/db";
import { listLegacyTeam, type TeamRow } from "@/lib/legacy-team";
export const dynamic = "force-dynamic";
export const metadata = { title: "พนักงานและทีมงาน" };
export default async function TeamPage() {
  const session = await getSession();
  const roles: Record<string, string> = { admin: "ผู้ดูแลระบบ", staff: "พนักงาน", user: "ผู้ใช้", viewer: "ผู้ชม" };
  let result: Awaited<ReturnType<typeof listLegacyTeam>> | null = null;
  let failed = false;
  if (session?.role === "admin") try {
    result = await listLegacyTeam(async sql => { const [rows] = await getPool().execute<(RowDataPacket & TeamRow)[]>(sql); return rows; });
  } catch { failed = true; }
  return <div className="mx-auto max-w-6xl space-y-5"><header><h1 className="text-xl font-semibold">พนักงานและทีมงาน</h1><p className="mt-1 text-sm text-muted">บัญชีพนักงานแยกจากสมาชิกของร้าน</p></header><section className="card p-5"><h2 className="text-sm font-semibold">บัญชีปัจจุบัน</h2><div className="mt-4 flex items-center gap-3"><span className="grid h-11 w-11 place-items-center rounded-full bg-[#efedfd] font-semibold text-[#6c5ce7]">{session?.name.slice(0, 1).toUpperCase()}</span><div><p className="font-medium">{session?.name}</p><p className="text-xs text-muted">{roles[session?.role ?? ""] ?? session?.role}</p></div></div></section>
    {session?.role === "admin" && <section className="card p-5"><h2 className="font-semibold">รายชื่อบัญชีพนักงานจาก Office เดิม · อ่านอย่างเดียว</h2>{failed && <p role="status" className="mt-3 text-sm text-amber-700">อ่านรายชื่อไม่สำเร็จ ตรวจการเชื่อมต่อและโครงสร้างฐานเดิม <Link href="/settings" className="underline">ตั้งค่า</Link></p>}{result && (result.staff.length ? <div className="mt-4 divide-y divide-slate-100">{result.staff.map(person => <div key={person.ID} className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm"><span>{person.FULLNAME || "ไม่ระบุชื่อ"}</span><span className="text-xs text-muted">{roles[person.LEVEL ?? ""] ?? person.LEVEL ?? "ไม่ระบุสิทธิ์"} · {Number(person.STATUS) === 1 ? "เปิดใช้งาน" : "ไม่ได้เปิดใช้งาน"}</span></div>)}{result.hasMore && <p className="pt-3 text-xs text-muted">แสดง 100 รายการแรก</p>}</div> : <p className="mt-3 text-sm text-muted">ไม่พบบัญชีพนักงาน</p>)}</section>}
    <div role="status" className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">การเพิ่ม ลบ แก้ไข กำหนดสิทธิ์ เบอร์โทร อีเมล และ LINE Login สำหรับพนักงานยังไม่เปิดใช้ ต้องตรวจโครงสร้างจริงและระบบสิทธิ์ก่อน บัญชีสมาชิก LINE ไม่สามารถใช้แทนบัญชีพนักงานได้</div></div>;
}
