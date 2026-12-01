import Link from "next/link";
import { fileSetupStatus } from "@/lib/file-setup";
import SetupForm from "./setup-form";
import DatabaseForm from "./database-form";

export const dynamic = "force-dynamic";
export const metadata = { title: "ขั้นตอนเตรียมระบบ" };

export default function SetupPage() {
  const available = fileSetupStatus();
  return (
    <main className="mx-auto max-w-3xl space-y-6 px-4 py-8 sm:px-6">
      <header>
        <p className="text-xs font-semibold tracking-widest text-amber-700">LCB OFFICE · SETUP</p>
        <h1 className="mt-2 text-2xl font-semibold text-slate-900">ขั้นตอนเตรียมระบบ</h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">ดูขั้นตอนตามลำดับ โดยไม่ต้องส่งรหัสผ่านหรือ token ผ่านแชท</p>
      </header>
      <div role="status" className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm leading-relaxed text-amber-950">
        <strong>ยังไม่ใช่ตัวติดตั้ง production:</strong> การเชื่อมบัญชีและข้อมูล CRM จริงยังไม่พร้อม หน้านี้ไม่สร้างหรือเปลี่ยนฐานข้อมูล การตั้งค่าฐานข้อมูลสำหรับตรวจอ่านต้องใช้พื้นที่ private เท่านั้น ห้ามนำข้อมูลลูกค้าจริงมาใช้กับระบบเดโม
      </div>
      <ol className="space-y-4">
        <li className="card space-y-3 p-5">
          <div className="flex gap-3"><span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-slate-900 text-sm font-semibold text-white">1</span><div><h2 className="font-semibold">เตรียมพื้นที่ทดสอบแบบจำกัดการเข้าถึง</h2><p className="mt-1 text-sm leading-relaxed text-slate-600">ผู้ดูแลโฮสต์ต้องตั้ง HTTPS และจำกัดด้วย VPN หรือ IP ก่อนใช้บัญชีชั่วคราว บน Plesk ให้ใช้ Document Root เป็น <code>web/public</code> และเก็บไฟล์ส่วนตัวนอกพื้นที่สาธารณะ</p></div></div>
          <p className="pl-11 text-xs text-slate-500">ยังไม่สามารถตรวจ VPN, IP allowlist หรือการตั้งค่าโฮสต์จากหน้านี้ได้</p>
        </li>
        <li className="card space-y-3 p-5">
          <div className="flex gap-3"><span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-slate-900 text-sm font-semibold text-white">2</span><div><h2 className="font-semibold">เชื่อมฐานข้อมูลเดิมและสร้างบัญชีทดลอง</h2><p className="mt-1 text-sm leading-relaxed text-slate-600">เฉพาะ staging ที่จำกัดการเข้าถึง ผู้ดูแลต้องเริ่มขั้นตอนบนโฮสต์ก่อน รหัสตั้งค่าใช้ครั้งเดียวและหมดอายุใน 15 นาที บัญชีทดลองหมดอายุหลังตั้งค่า 24 ชั่วโมง</p></div></div>
          {available ? <div className="space-y-4 pl-0 sm:pl-11"><p className="text-sm font-semibold">ก. ตรวจและบันทึกฐานข้อมูลก่อนตั้งบัญชี</p><DatabaseForm /><p className="text-sm font-semibold">ข. ตั้งบัญชีทดลอง (จะปิดรหัสตั้งค่าเมื่อเสร็จ)</p><SetupForm /></div> : <p className="rounded-lg bg-slate-100 p-3 text-sm text-slate-700">ยังไม่ได้เปิดขั้นตอนนี้ หรือรหัสหมดอายุ หรือเคยตั้งค่าแล้ว กรุณาให้ผู้ดูแลตรวจสถานะบนโฮสต์ ไม่ต้องส่งรหัสในแชท</p>}
        </li>
        <li className="card space-y-2 p-5">
          <div className="flex gap-3"><span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-slate-900 text-sm font-semibold text-white">3</span><div><h2 className="font-semibold">ตรวจการเชื่อมต่อ</h2><p className="mt-1 text-sm leading-relaxed text-slate-600">หลังเข้าสู่ระบบด้วยบัญชีทดลอง ผู้ดูแลสามารถตรวจ MySQL, LINE และ Facebook ที่ศูนย์การเชื่อมต่อ ผลตรวจ MySQL เป็นเพียง SELECT 1 ไม่ได้เชื่อมข้อมูล CRM หรือยืนยันสิทธิ์บัญชีจริง</p><Link href="/settings" className="mt-2 inline-block text-sm font-semibold text-brand-700 hover:underline">ไปศูนย์การเชื่อมต่อ →</Link></div></div>
        </li>
        <li className="card space-y-2 p-5">
          <div className="flex gap-3"><span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-slate-200 text-sm font-semibold text-slate-700">4</span><div><h2 className="font-semibold">เชื่อมบัญชีและข้อมูลจริง</h2><p className="mt-1 text-sm leading-relaxed text-slate-600">ยังไม่พร้อมใช้งาน ต้องพัฒนาและทดสอบกับฐานสำเนา ตรวจสิทธิ์ ความปลอดภัย และ backup ก่อนเปิด production โดยไม่เปลี่ยน schema เดิม</p></div></div>
        </li>
      </ol>
      <p className="text-sm text-slate-600"><Link href="/login" className="font-semibold text-brand-700 hover:underline">กลับหน้าเข้าสู่ระบบ</Link> · อย่าส่งรหัสผ่าน ภาพ token หรือข้อมูลบัญชีผ่านแชท</p>
    </main>
  );
}
