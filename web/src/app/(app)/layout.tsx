import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import SidebarNav from "./SidebarNav";
import { logoutAction } from "./actions";

const ROLE_LABEL: Record<string, string> = { admin: "ผู้ดูแลระบบ", staff: "พนักงาน", viewer: "ผู้ชม" };

function Brand() {
  return <Link href="/dashboard" className="flex items-center gap-3 rounded-lg px-1 py-1">
    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-[#8e7cf3] to-[#4a3fd1] text-sm font-bold text-white">LCB</span>
    <span><span className="block text-sm font-semibold tracking-wide text-[#23264d]">LCB OFFICE</span><span className="block text-[11px] text-slate-400">CRM & SERVICE CENTER</span></span>
  </Link>;
}

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  if (!session) redirect("/login");
  const initials = session.name.slice(0, 1).toUpperCase();
  return <div className="office-shell min-h-screen bg-[#f6f7fc] lg:flex">
    <nav aria-label="ทางลัดหลัก" className="sticky top-0 hidden h-screen w-[74px] shrink-0 flex-col items-center gap-2 border-r border-[#e9ebf6] bg-white py-4 lg:flex">
      <Link href="/dashboard" aria-label="LCB Office" className="mb-3 grid h-[42px] w-[42px] place-items-center rounded-xl bg-gradient-to-br from-[#8e7cf3] to-[#4a3fd1] text-xs font-bold text-white shadow-md">LCB</Link>
      {[{ href: "/dashboard", label: "ภาพรวม", icon: "M3 12h4l3-7 4 14 3-7h4" }, { href: "/service", label: "บริการ", icon: "M4 6h16v12H4zM8 3v6m8-6v6M4 10h16" }, { href: "/customers", label: "ลูกค้า", icon: "M16 20v-1a4 4 0 0 0-8 0v1M12 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z" }, { href: "/settings", label: "ตั้งค่า", icon: "M12 3v2m0 14v2M3 12h2m14 0h2M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0z" }].map(item => <Link key={item.href} href={item.href} className="flex h-12 w-14 flex-col items-center justify-center gap-0.5 rounded-xl text-[#7e84a8] hover:bg-[#efedfd] hover:text-[#6c5ce7]"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5"><path d={item.icon} /></svg><span className="text-[10px]">{item.label}</span></Link>)}
    </nav>
    <aside className="sticky top-0 hidden h-screen w-[276px] shrink-0 flex-col border-r border-[#e9ebf6] bg-white p-4 lg:flex">
      <div className="border-b border-[#e9ebf6] pb-5"><Brand /></div>
      <div className="min-h-0 flex-1 overflow-y-auto py-5"><SidebarNav /></div>
      <div className="rounded-xl border border-[#e9ebf6] bg-[#f6f7fc] p-3"><p className="text-xs font-semibold text-[#454a75]">พื้นที่ทดลองระบบ</p><p className="mt-1 text-[11px] leading-relaxed text-slate-400">ข้อมูล CRM ยังเป็นเดโม · ยอดสรุปฐานเดิมแสดงในแดชบอร์ดเมื่อเชื่อมต่อได้</p></div>
    </aside>
    <div className="flex min-w-0 flex-1 flex-col">
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 shadow-sm backdrop-blur">
        <div className="flex h-16 items-center justify-between gap-3 px-4 lg:px-7">
          <div className="flex min-w-0 items-center gap-3"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#6c5ce7] text-xs font-bold text-white lg:hidden">LCB</span><div className="min-w-0"><p className="truncate text-sm font-semibold text-slate-900">ศูนย์บริหารงานบริการ</p><p className="truncate text-[11px] text-slate-500">app.laemchabanginterautotire.com</p></div></div>
          <div className="flex items-center gap-3"><div className="hidden text-right sm:block"><p className="text-sm font-medium text-slate-800">{session.name}</p><p className="text-[11px] text-slate-500">{ROLE_LABEL[session.role] ?? session.role}</p></div><span className="grid h-9 w-9 place-items-center rounded-full bg-[#6c5ce7] text-xs font-semibold text-white">{initials}</span><form action={logoutAction}><button type="submit" className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50">ออกจากระบบ</button></form></div>
        </div>
        <details className="group border-t border-slate-100 lg:hidden"><summary className="cursor-pointer px-4 py-2.5 text-sm font-medium text-slate-700">☰ เมนูระบบ</summary><div className="max-h-[65vh] overflow-y-auto bg-white px-4 py-4"><SidebarNav /></div></details>
      </header>
      {session.bootstrap && <div role="status" className="border-b border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">บัญชีผู้ดูแลชั่วคราว · ข้อมูลยังเป็นเดโม ไม่ใช้ข้อมูลลูกค้าจริงหรือเชื่อมช่องทางจริง และปิดบัญชีนี้เมื่อเสร็จสิ้นการตั้งค่า</div>}
      <main className="min-w-0 flex-1 px-4 py-6 lg:px-7 lg:py-8">{children}</main>
    </div>
  </div>;
}
