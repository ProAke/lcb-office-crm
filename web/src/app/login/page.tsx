import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { fileSetupStatus } from "@/lib/file-setup";
import LoginForm from "./LoginForm";

export const metadata: Metadata = { title: "เข้าสู่ระบบ" };

export default async function LoginPage() {
  const session = await getSession();
  if (session) redirect("/dashboard");

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-950 px-4 py-10 text-slate-200">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <div className="mb-4 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 text-base font-bold text-slate-950">LCB</div>
          <h1 className="text-2xl font-semibold text-white">LCB Office</h1>
          <p className="mt-1 text-sm text-slate-400">Laem Chabang Inter Auto Tire</p>
          <p className="mt-1 text-xs text-slate-500">ระบบบริหารงานบริการและลูกค้า</p>
        </div>
        <section aria-label="เข้าสู่ระบบ" className="rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-xl shadow-black/10">
          <h2 className="mb-1 text-lg font-semibold text-white">เข้าสู่ระบบ</h2>
          <p className="mb-5 text-sm text-slate-400">กรอกชื่อผู้ใช้และรหัสผ่านเพื่อเข้าใช้งาน</p>
          <LoginForm demo={process.env.NODE_ENV !== "production"} />
          {fileSetupStatus() && <p className="mt-4 text-center text-sm"><a href="/setup" className="text-amber-400 underline hover:text-amber-300">ตั้งรหัสผู้ดูแลชั่วคราว</a></p>}
        </section>
        <p className="mt-5 rounded-xl border border-amber-500/20 bg-amber-500/10 p-3 text-xs leading-relaxed text-amber-200">ระบบยังเป็นต้นแบบ ข้อมูล CRM และบัญชีผู้ใช้เดิมยังไม่ได้เชื่อมฐานข้อมูลจริง</p>
        <p className="mt-5 text-center text-xs text-slate-500">© {new Date().getFullYear()} Laem Chabang Inter Auto Tire</p>
      </div>
    </main>
  );
}
