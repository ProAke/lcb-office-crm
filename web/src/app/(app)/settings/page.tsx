import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { databaseUrl } from "@/lib/setup-database";
import { getSession } from "@/lib/session";
import { channelConfig } from "@/lib/channel-config";
import { checkConfiguredDatabase } from "@/lib/settings-check-result";
import { probeLineConnection } from "@/lib/connection-check";
import { memberLoginChecks, CALLBACK_PATH } from "@/lib/line/member-login";
import { requiredConnectionsPass, safeDatabaseDetails } from "@/lib/connection-overview";
import ChannelForm from "./ChannelForm";
import ConnectionCheck from "./ConnectionCheck";
import DatabaseForm from "./DatabaseForm";

export const metadata: Metadata = { title: "ศูนย์จัดการการเชื่อมต่อ" };
export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const user = await getSession();
  if (user?.role !== "admin") notFound();
  const dbUrl = databaseUrl();
  const details = safeDatabaseDetails(dbUrl);
  const line = channelConfig("line");
  const facebook = channelConfig("facebook");
  const [databaseResult, lineResult] = await Promise.all([checkConfiguredDatabase(dbUrl), probeLineConnection(line.token)]);
  const pass = requiredConnectionsPass(databaseResult, lineResult);
  const memberLogin = memberLoginChecks();
  const statusText = (status: string) => status === "success" ? "ผ่าน" : status === "unconfigured" ? "ยังไม่ได้ตั้งค่า" : "ไม่ผ่าน";
  return <div className="mx-auto max-w-6xl space-y-6">
    <header><p className="text-xs font-semibold uppercase tracking-[0.16em] text-amber-600">CONNECTION CENTER</p><h1 className="mt-2 text-2xl font-semibold text-slate-900">ศูนย์จัดการการเชื่อมต่อ</h1><p className="mt-1 text-sm text-muted">MySQL และ LINE OA เป็นการเชื่อมต่อหลัก · ช่องทางอื่นเป็นตัวเลือก</p></header>
    <section className={`rounded-xl border p-4 text-sm leading-relaxed ${pass ? "border-emerald-200 bg-emerald-50 text-emerald-900" : "border-amber-200 bg-amber-50 text-amber-900"}`} role="status">
      <strong>{pass ? "การเชื่อมต่อหลักผ่าน" : "การเชื่อมต่อหลักยังไม่ผ่านครบ"}</strong><p>MySQL: {statusText(databaseResult.status)} · LINE OA: {statusText(lineResult.status)}</p><p>ตรวจ ณ เวลาโหลดหน้านี้เท่านั้น ไม่ยืนยันว่า CRM ทั้งระบบออนไลน์หรือข้อมูลทุกส่วนเป็นข้อมูลจริง LINE ผ่านเฉพาะการตรวจ token ไม่ยืนยัน webhook หรือการส่งข้อความ</p>
    </section>
    <div className="grid gap-4 md:grid-cols-2">
      <section className="card space-y-4 p-5"><h2 className="font-semibold">MySQL · จำเป็น</h2><p className="text-sm text-slate-600">{databaseResult.message}</p>{details && <dl className="rounded-lg bg-slate-50 p-3 text-xs text-slate-600"><div>โฮสต์: {details.host}</div><div>ฐานข้อมูล: {details.database}</div><div>ผู้ใช้: {details.user}</div><div>รหัสผ่าน: ไม่แสดงเพื่อความปลอดภัย</div></dl>}<DatabaseForm configured={Boolean(dbUrl)} /><ConnectionCheck channel="database" configured={Boolean(dbUrl)} /></section>
      <section className="card space-y-4 p-5"><h2 className="font-semibold">LINE OA · จำเป็น</h2><p className="text-sm text-slate-600">{lineResult.message}</p><p className="text-xs text-slate-500">Token: {line.token ? "มีค่า (ไม่แสดง)" : "ยังไม่มีค่า"} · Webhook secret: {line.secret ? "มีค่า (ยังไม่ทดสอบลายเซ็น)" : "ยังไม่มีค่า"}</p><ChannelForm channel="line" /><ConnectionCheck channel="line" configured={Boolean(line.token)} /><Link href="/line-rich-menu" className="text-sm font-semibold text-brand-700 hover:underline">จัดการ Rich Menu →</Link></section>
    </div>
    {!user.bootstrap && <section className="card space-y-3 p-5"><h2 className="font-semibold">LINE Login · สมาชิก</h2><p className="text-sm text-slate-600">แยกจาก LINE OA ด้านบน ตรวจเฉพาะว่ามีค่าและรูปแบบถูกต้อง ไม่ได้ทดสอบเข้าสู่ระบบ LINE หรือฐานสมาชิก</p><ul className="space-y-1 text-sm">{memberLogin.map(check=><li key={check.name}><code>{check.name}</code> · <span className={check.state==='ready'?'text-emerald-700':'text-amber-800'}>{check.state==='ready'?'รูปแบบพร้อม':check.state==='missing'?'ยังไม่ได้ตั้งค่า':'รูปแบบไม่ถูกต้อง'}</span></li>)}</ul><p className="text-xs leading-6 text-slate-500">ตั้งค่าบนเซิร์ฟเวอร์ผ่านช่องทางปลอดภัย คีย์เซ็น session ต้องสุ่มอย่างน้อย 32 ตัวอักษร Origin เป็น HTTPS แบบไม่มี path แล้วลงทะเบียน callback ที่ Origin ตามด้วย <code>{CALLBACK_PATH}</code> ใน LINE Developers และทดสอบกับบัญชีจริง ค่าที่ถูกต้องตามรูปแบบไม่ได้ยืนยันว่า credential ใช้งานได้</p><p className="text-xs text-slate-500">ขณะนี้รองรับเฉพาะสมาชิกที่เชื่อม LINE แล้ว ยังไม่รองรับสมัครเองหรือเชื่อมบัญชีเดิมอัตโนมัติ</p></section>}
    <section className="card space-y-4 p-5"><h2 className="font-semibold">ช่องทางเสริม · ไม่เป็นเงื่อนไขผ่าน</h2><p className="text-sm text-slate-600">Facebook ตั้งค่าและทดสอบเมื่อพร้อมได้ ไม่ส่งผลต่อสถานะการเชื่อมต่อหลัก</p><ChannelForm channel="facebook" pageId={facebook.pageId} /><ConnectionCheck channel="facebook" configured={Boolean(facebook.token && facebook.pageId)} /></section>
    <section className="rounded-xl border border-slate-200 bg-white p-4 text-xs leading-relaxed text-slate-600">ใช้ HTTPS และจำกัด IP/VPN ก่อนตั้งค่า ค่าจาก environment มีลำดับเหนือฟอร์ม รหัสผ่านและ token ไม่ถูกดึงมาแสดง · การเชื่อมต่อ MySQL ไม่ได้เปลี่ยนข้อมูลเดโมอื่นเป็นข้อมูลจริง · LINE Login, สะสมแต้ม QR และ AI จริงยังไม่พร้อม</section>
  </div>;
}
