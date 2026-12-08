import Link from "next/link";
import type { RowDataPacket } from "mysql2";
import { getSession } from "@/lib/session";
import { getPool } from "@/lib/db";
import { listLegacyTeam, type TeamRow } from "@/lib/legacy-team";

export const dynamic = "force-dynamic";
export const metadata = { title: "พนักงานและทีมงาน" };
const roles: Record<string, string> = { admin: "Admin", manager: "Manager", staff: "Staff", user: "ผู้ใช้เดิม (ยังไม่กำหนดสิทธิ์)", viewer: "ผู้ชมเดิม" };
const definitions = [
  { name: "Admin", color: "bg-violet-100 text-violet-800", description: "ควบคุมระบบ จัดการบัญชีและสิทธิ์ ตั้งค่าช่องทาง และดูข้อมูลการเงิน" },
  { name: "Manager", color: "bg-blue-100 text-blue-800", description: "ดูข้อมูลการเงินและดูข้อมูลส่วนอื่นแบบอ่านอย่างเดียว ไม่แก้ไขหรือกำหนดสิทธิ์" },
  { name: "Staff", color: "bg-emerald-100 text-emerald-800", description: "จัดการคิวและนัดหมาย ตอบลูกค้า ส่งโปร ขายสินค้า และเพิ่มสต็อก ตามสิทธิ์งานที่กำหนด" },
];
export default async function TeamPage() {
  const session = await getSession();
  let result: Awaited<ReturnType<typeof listLegacyTeam>> | null = null;
  let failed = false;
  if (session?.role === "admin") try {
    result = await listLegacyTeam(async sql => { const [rows] = await getPool().execute<(RowDataPacket & TeamRow)[]>(sql); return rows; });
  } catch { failed = true; }
  return <div className="mx-auto max-w-6xl space-y-5">
    <header className="flex flex-wrap items-start justify-between gap-4"><div><p className="text-xs font-semibold uppercase tracking-wider text-[#6c5ce7]">TEAM MANAGEMENT</p><h1 className="mt-1 text-xl font-semibold">พนักงานและสิทธิ์การใช้งาน</h1><p className="mt-1 text-sm text-muted">บัญชีพนักงานแยกจากสมาชิกของร้าน</p></div>{session?.role === "admin" && <button type="button" disabled title="ยังไม่เปิดให้เพิ่มบัญชีจริง" className="rounded-lg bg-slate-200 px-4 py-2 text-sm font-semibold text-slate-500">+ เพิ่มเจ้าหน้าที่ใหม่ · ยังไม่เปิดใช้</button>}</header>
    <div role="status" className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-relaxed text-amber-900"><strong>แบบสิทธิ์ที่กำลังเตรียม:</strong> ยังไม่เปิดให้เพิ่มบัญชีหรือใช้งาน Manager และ Staff จริง ระบบเดิมยังตรวจสิทธิ์ได้ไม่ครบทุกส่วน ต้องตรวจฐานและทดสอบก่อนเปิดใช้งาน</div>
    <section aria-labelledby="role-heading"><div className="mb-3 flex items-center justify-between"><h2 id="role-heading" className="font-semibold">ระดับสิทธิ์ที่ออกแบบ</h2><span className="text-xs text-muted">ยังไม่ใช่สิทธิ์ที่บังคับใช้จริง</span></div><div className="grid gap-3 md:grid-cols-3">{definitions.map(role => <article key={role.name} className="card p-4"><span className={`inline-block rounded-full px-2.5 py-1 text-xs font-semibold ${role.color}`}>{role.name}</span><p className="mt-3 text-sm leading-6 text-slate-600">{role.description}</p></article>)}</div></section>
    <section className="card p-5"><h2 className="text-sm font-semibold">บัญชีปัจจุบัน</h2><div className="mt-4 flex items-center gap-3"><span className="grid h-11 w-11 place-items-center rounded-full bg-[#efedfd] font-semibold text-[#6c5ce7]">{session?.name.slice(0, 1).toUpperCase()}</span><div><p className="font-medium">{session?.name}</p><p className="text-xs text-muted">{roles[session?.role ?? ""] ?? session?.role}</p></div></div></section>
    {session?.role === "admin" && <section className="card p-5"><h2 className="font-semibold">รายชื่อบัญชีพนักงานจาก Office เดิม · อ่านอย่างเดียว</h2>{failed && <p role="status" className="mt-3 text-sm text-amber-700">อ่านรายชื่อไม่สำเร็จ ตรวจการเชื่อมต่อและโครงสร้างฐานเดิม <Link href="/settings" className="underline">ตั้งค่า</Link></p>}{result && (result.staff.length ? <div className="mt-4 divide-y divide-slate-100">{result.staff.map(person => <div key={person.ID} className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm"><span>{person.FULLNAME || "ไม่ระบุชื่อ"}</span><span className="text-xs text-muted">{roles[person.LEVEL ?? ""] ?? person.LEVEL ?? "ไม่ระบุสิทธิ์"} · {Number(person.STATUS) === 1 ? "เปิดใช้งาน" : "ไม่ได้เปิดใช้งาน"}</span></div>)}{result.hasMore && <p className="pt-3 text-xs text-muted">แสดง 100 รายการแรก</p>}</div> : <p className="mt-3 text-sm text-muted">ไม่พบบัญชีพนักงาน</p>)}</section>}
    {session?.role === "admin" && <section className="card p-5"><h2 className="font-semibold">ข้อมูลสำหรับเพิ่มเจ้าหน้าที่ <span className="text-xs font-normal text-muted">· แบบร่าง ยังบันทึกไม่ได้</span></h2><p className="mt-2 text-sm text-muted">เมื่อระบบสิทธิ์พร้อม ผู้ดูแลจะกำหนดชื่อ ข้อมูลติดต่อ และระดับสิทธิ์ได้จากหน้านี้</p><fieldset disabled className="mt-4 grid gap-3 sm:grid-cols-2" aria-label="ตัวอย่างแบบฟอร์มเพิ่มเจ้าหน้าที่ที่ยังไม่เปิดใช้">{["ชื่อและนามสกุล", "ชื่อบัญชีเข้าสู่ระบบ", "เบอร์โทร", "อีเมล"].map(label => <label key={label} className="text-xs font-semibold text-slate-500">{label}<input className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 p-2.5" placeholder="ยังไม่เปิดใช้" /></label>)}<label className="text-xs font-semibold text-slate-500">ระดับสิทธิ์<select className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 p-2.5"><option>เลือกระดับสิทธิ์</option><option>Admin</option><option>Manager</option><option>Staff</option></select></label><label className="text-xs font-semibold text-slate-500">LINE Login พนักงาน<input className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 p-2.5" placeholder="ยังไม่เปิดใช้" /></label></fieldset></section>}
    <p className="text-xs text-muted">ข้อมูลสมาชิก LINE ไม่ใช่บัญชีพนักงาน · การแก้ไขสิทธิ์และข้อมูลติดต่อยังไม่เปิดใช้</p>
  </div>;
}
