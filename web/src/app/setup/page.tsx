import Link from "next/link";
import { fileSetupStatus } from "@/lib/file-setup";
import SetupWizard from "./setup-wizard";
export const dynamic = "force-dynamic";
export const metadata = { title: "ขั้นตอนเตรียมระบบ" };
export default function SetupPage() {
  const available = fileSetupStatus();
  return <main className="mx-auto max-w-3xl space-y-6 px-4 py-8 sm:px-6">
    <header><p className="text-xs font-semibold tracking-widest text-amber-700">LCB OFFICE · SETUP</p><h1 className="mt-2 text-2xl font-semibold text-slate-900">ตั้งค่าทีละขั้นตอน</h1><p className="mt-2 text-sm text-slate-600">เตรียมพื้นที่ ตรวจฐานข้อมูล และตรวจช่องทาง โดยไม่ส่งข้อมูลลับผ่านแชท</p></header>
    <div role="status" className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm leading-relaxed text-amber-950"><strong>ยังไม่พร้อมใช้ข้อมูลจริงทั้งระบบ:</strong> การตรวจฐานข้อมูลเป็นแบบอ่านอย่างเดียว ไม่เปลี่ยน schema; CRM ส่วนใหญ่ยังเป็นเดโม และการเชื่อมบัญชี/ช่องทางจริงต้องตรวจแยก</div>
    {available ? <SetupWizard /> : <section className="card space-y-3 p-5"><h2 className="font-semibold">ยังไม่สามารถเริ่ม Setup ได้</h2><p className="text-sm leading-relaxed text-slate-600">อาจยังไม่ได้เปิดขั้นตอน รหัสหมดอายุ หรือเคยตั้งค่าแล้ว ระบบแยกสาเหตุจากหน้านี้ไม่ได้ ให้ผู้ดูแลตรวจบนโฮสต์ก่อน อย่าลบไฟล์หรือตั้งค่าใหม่โดยไม่ตรวจสถานะเดิม</p><p className="text-sm text-slate-600">หากบัญชีทดลองยังใช้งานได้ ให้เข้าสู่ระบบแล้วไปศูนย์การเชื่อมต่อเพื่อตรวจ MySQL และช่องทางต่าง ๆ</p><div className="flex gap-3 text-sm"><Link href="/login" className="font-semibold text-brand-700 underline">เข้าสู่ระบบ</Link><Link href="/settings" className="font-semibold text-brand-700 underline">ศูนย์การเชื่อมต่อ</Link></div></section>}
    <p className="text-xs text-slate-500">ห้ามส่งรหัสผ่าน รหัสตั้งค่า token หรือภาพข้อมูลบัญชีในแชท</p>
  </main>;
}
