import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { fileSetupStatus } from "@/lib/file-setup";
import LoginForm from "./LoginForm";
import BrandLogo from "@/components/BrandLogo";

export const metadata: Metadata = { title: "เข้าสู่ระบบ" };
export default async function LoginPage() {
  const session = await getSession();
  if (session) redirect("/dashboard");
  return <main className="min-h-screen bg-[#f5f7f7] p-4 sm:p-6 lg:flex lg:items-center lg:justify-center lg:p-8">
    <div className="mx-auto grid min-h-[min(800px,calc(100vh-4rem))] w-full max-w-[1440px] overflow-hidden rounded-[28px] bg-white shadow-[0_24px_80px_rgba(15,38,35,0.12)] lg:grid-cols-[1.1fr_0.9fr]">
      <section className="relative flex min-h-[310px] flex-col justify-between overflow-hidden bg-[#132d29] p-7 text-white sm:p-10 lg:min-h-full lg:p-14">
        <div className="absolute inset-0 bg-[url('/images/service-login.jpg')] bg-cover bg-center" aria-hidden="true" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0b211f]/95 via-[#102c29]/60 to-[#173b35]/30" aria-hidden="true" />
        <div className="relative inline-flex rounded-lg bg-white/90 p-2"><BrandLogo className="h-9 w-36 sm:h-9 sm:w-36" /></div>
        <div className="relative mt-16 max-w-xl lg:mt-0"><p className="mb-4 text-xs font-semibold uppercase tracking-[0.2em] text-emerald-200">Tires · Service · Care</p><h1 className="text-3xl font-semibold leading-snug tracking-tight sm:text-4xl lg:text-[42px]">ดูแลงานบริการ<br />อย่างมั่นใจ ในที่เดียว</h1><p className="mt-4 max-w-md text-sm leading-7 text-white/80">พื้นที่ทำงานสำหรับทีมแหลมฉบัง อินเตอร์ ออโต้ ไทร์ จัดการลูกค้า งานบริการ และช่องทางสื่อสารอย่างเป็นระเบียบ</p><div className="mt-6 flex flex-wrap gap-2 text-xs text-white/90"><span className="rounded-full border border-white/20 bg-white/10 px-3 py-1.5">ลูกค้าและสมาชิก</span><span className="rounded-full border border-white/20 bg-white/10 px-3 py-1.5">คิวและงานบริการ</span><span className="rounded-full border border-white/20 bg-white/10 px-3 py-1.5">LINE Rich Menu</span></div></div>
      </section>
      <section className="flex items-center justify-center px-6 py-12 sm:px-12 lg:px-16"><div className="w-full max-w-md">
        <div className="mb-10"><BrandLogo className="h-11 w-44 sm:h-11 sm:w-44" /></div>
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#168161]">WELCOME BACK</p><h2 className="mt-2 text-3xl font-semibold tracking-tight text-slate-900">ยินดีต้อนรับกลับ</h2><p className="mb-8 mt-2 text-sm leading-relaxed text-slate-500">เข้าสู่ระบบเพื่อจัดการงานบริการและดูแลลูกค้า</p>
        <LoginForm demo={process.env.NODE_ENV !== "production"} />
        {fileSetupStatus() && <p className="mt-4 text-center text-sm"><a href="/setup" className="font-medium text-emerald-700 underline">ตั้งรหัสผู้ดูแลชั่วคราว</a></p>}
        <p className="mt-8 text-xs text-slate-400">© {new Date().getFullYear()} Laem Chabang Inter Auto Tire</p>
      </div></section>
    </div>
  </main>;
}
