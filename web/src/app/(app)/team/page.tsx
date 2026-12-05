import Link from "next/link";
import { getSession } from "@/lib/session";
export const dynamic = "force-dynamic";
export const metadata = { title: "พนักงานและทีมงาน" };
export default async function TeamPage() {
  const session = await getSession();
  const roles: Record<string, string> = { admin: "ผู้ดูแลระบบ", staff: "พนักงาน", viewer: "ผู้ชม" };
  return <div className="mx-auto max-w-6xl space-y-5"><header><h1 className="text-xl font-semibold">พนักงานและทีมงาน</h1><p className="mt-1 text-sm text-muted">ข้อมูลบัญชีที่กำลังใช้งาน</p></header><section className="card p-5"><h2 className="text-sm font-semibold">บัญชีปัจจุบัน</h2><div className="mt-4 flex items-center gap-3"><span className="grid h-11 w-11 place-items-center rounded-full bg-[#efedfd] font-semibold text-[#6c5ce7]">{session?.name.slice(0, 1).toUpperCase()}</span><div><p className="font-medium">{session?.name}</p><p className="text-xs text-muted">{roles[session?.role ?? ""] ?? session?.role}</p></div></div></section><div role="status" className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">ยังไม่ได้เชื่อมรายชื่อพนักงานจากฐานเดิม จึงยังไม่แสดงรายชื่อทีมหรือจัดการสิทธิ์จากหน้านี้ <Link href="/settings" className="font-semibold underline">ตรวจการเชื่อมต่อ</Link></div></div>;
}
