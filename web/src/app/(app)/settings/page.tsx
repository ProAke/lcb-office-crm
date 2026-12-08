import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { databaseUrl } from "@/lib/setup-database";
import { getSession } from "@/lib/session";
import { channelConfig } from "@/lib/channel-config";
import ChannelForm from "./ChannelForm";
import ConnectionCheck from "./ConnectionCheck";
import DatabaseForm from "./DatabaseForm";

export const metadata: Metadata = { title: "ศูนย์จัดการการเชื่อมต่อ" };
export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const user = await getSession();
  if (user?.role !== "admin") notFound();
  const line = channelConfig("line");
  const facebook = channelConfig("facebook");
  const items = [
    { name: "ฐานข้อมูลและบัญชีผู้ใช้", detail: "ยอดสรุป Office อ่านจากฐานเดิมเมื่อเชื่อมต่อได้; หน้าสมาชิกอ่านฐานเดิมแบบอ่านอย่างเดียว ส่วน CRM อื่นยังเป็นเดโมและการล็อกอินจริงต้องตั้งค่าแยก", status: databaseUrl() ? "มีค่า · ยังไม่ยืนยัน" : "ยังไม่ได้ตั้งค่า", href: "/plan", action: "ดูแผน" },
    { name: "LINE Rich Menu", detail: "สร้างเมนู 6 ช่อง ตั้งปลายทาง และอัปโหลดภาพผ่าน LINE API; ตั้ง token ผ่านฟอร์มผู้ดูแลหรือ environment ฝั่งเซิร์ฟเวอร์", status: line.token ? "มีค่า token · ยังไม่ยืนยัน" : "ยังไม่มี token", href: "/line-rich-menu", action: "จัดการ Rich Menu" },
    { name: "Facebook Page", detail: "ทดสอบการอ่าน Page ID ด้วย token ที่ตั้งบนเซิร์ฟเวอร์ (ไม่ส่งโพสต์)", status: facebook.token && facebook.pageId ? "มีค่า · ยังไม่ยืนยัน" : "ยังตั้งค่าไม่ครบ", href: "/publish", action: "เปิด Publishing Hub" },
    { name: "สินค้าและบริการ", detail: "จัดหมวดสินค้า ราคา และสต็อกในข้อมูลเดโมก่อนเชื่อมฐานจริง", status: "ข้อมูลเดโม", href: "/products", action: "จัดการสินค้า" },
    { name: "โปรโมชั่นและการเผยแพร่", detail: "ตรวจรายการและแผนก่อนเผยแพร่ สถิติ reach/clicks ปัจจุบันเป็นข้อมูลจำลอง", status: "ต้องทดสอบ", href: "/publish", action: "เปิด Publishing Hub" },
    { name: "สมาชิกและสะสมแต้ม", detail: "LINE Login สำหรับสมาชิกที่เคยผูก LINE แล้วมีให้ตั้งค่าแยกและยังไม่ทดสอบจริง; การผูกบัญชีใหม่และสะสมแต้ม QR ยังไม่พร้อม", status: "ยังไม่เปิดใช้", href: "/plan", action: "ดูขั้นตอน" },
    { name: "ปัญหาและการแจ้งเตือน", detail: "ตรวจเหตุการณ์ล่าสุด ข้อมูลหน้าแสดงผลอยู่ในหน่วยความจำ และยังไม่มีการแจ้งเตือนภายนอก", status: "ต้นแบบ", href: "/diagnostics", action: "ตรวจสอบปัญหา" },
  ];
  return <div className="mx-auto max-w-6xl space-y-6"><header><p className="text-xs font-semibold uppercase tracking-[0.16em] text-amber-600">CONNECTION CENTER</p><h1 className="mt-2 text-2xl font-semibold text-slate-900">ศูนย์จัดการการเชื่อมต่อ</h1><p className="mt-1 text-sm text-muted">ตรวจสอบการเชื่อมต่อและขั้นตอนแก้ไขสำหรับผู้ดูแล</p></header>
    <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-relaxed text-amber-900"><strong>ยังไม่พร้อมใช้งานจริง:</strong> ช่องทางบันทึก token ในไฟล์ส่วนตัวบนเซิร์ฟเวอร์ จำกัด IP/VPN และใช้ HTTPS ก่อนตั้งค่า การตั้งค่าฐานข้อมูลผ่านฟอร์มรองรับเฉพาะ localhost และไม่เขียนทับค่าเดิม ผลตรวจเป็นเพียงการทดสอบ ณ ขณะนั้น ไม่ใช่การตรวจอัตโนมัติหรือการยืนยันว่าระบบพร้อมใช้งานจริง</div>
    <section className="card space-y-3 p-5" aria-labelledby="connection-guide"><h2 id="connection-guide" className="font-semibold">วิธีตั้งค่าและขอบเขตการทดสอบ</h2><ol className="list-decimal space-y-2 pl-5 text-sm leading-relaxed text-slate-600"><li><strong>MySQL:</strong> ในการ์ดฐานข้อมูล กรอกชื่อฐาน ผู้ใช้ และรหัสผ่าน แล้วกดทดสอบและบันทึก หากมีค่าอยู่แล้วให้กดทดสอบค่าปัจจุบัน ฟอร์มรองรับเฉพาะฐานบนเครื่องเดียวกันและไม่เขียนทับค่าเดิม</li><li><strong>LINE:</strong> เปิด “ตั้งค่า LINE” กรอก Channel Access Token และ Channel Secret ของ Messaging API แล้วบันทึก จากนั้นกดทดสอบ ผลตรวจ token ไม่ได้ยืนยัน webhook หรือการส่งจริง</li><li><strong>Facebook:</strong> เปิด “ตั้งค่า Facebook” กรอก Page ID และ Page Access Token แล้วบันทึกและกดทดสอบ ผลตรวจไม่ได้ยืนยันสิทธิ์โพสต์หรือการส่งจริง</li></ol><p className="text-xs text-slate-500">ห้ามส่งรหัสผ่านหรือ token ผ่านแชท · ใช้ HTTPS และจำกัด IP/VPN ก่อนตั้งค่า · ค่าจาก environment มีลำดับเหนือฟอร์ม · ไม่เปลี่ยน webhook เดิมจนทดสอบและเตรียม rollback</p></section>
    <div className="grid gap-4 md:grid-cols-2">{items.map(item => <section key={item.name} className="card flex flex-col gap-4 p-5"><div className="flex items-start justify-between gap-3"><div><span className="mb-3 grid h-9 w-9 place-items-center rounded-lg bg-slate-900 text-sm font-semibold text-amber-300">•</span><h2 className="font-semibold text-slate-900">{item.name}</h2></div>{item.name !== "ฐานข้อมูลและบัญชีผู้ใช้" && <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-medium text-slate-600">{item.status}</span>}</div><p className="flex-1 text-sm leading-relaxed text-slate-500">{item.detail}</p>{item.name === "ฐานข้อมูลและบัญชีผู้ใช้" && <><DatabaseForm configured={Boolean(databaseUrl())} /><ConnectionCheck channel="database" configured={Boolean(databaseUrl())} /></>}{item.name === "LINE Rich Menu" && <><p className="text-xs text-slate-500">Webhook secret: {line.secret ? "มีค่า · ยังไม่ทดสอบลายเซ็น" : "ยังไม่มีค่า · webhook production จะปฏิเสธคำขอ"}</p><ChannelForm channel="line" /><ConnectionCheck channel="line" /></>}{item.name === "Facebook Page" && <><ChannelForm channel="facebook" /><ConnectionCheck channel="facebook" /></>}<Link href={item.href} className="w-fit text-sm font-semibold text-brand-700 hover:underline">{item.action} →</Link></section>)}</div>
    <section className="card space-y-3 p-5" aria-labelledby="not-connected"><h2 id="not-connected" className="font-semibold">ส่วนที่ยังไม่มีฟอร์มเชื่อมระบบจริง</h2><ul className="list-disc space-y-2 pl-5 text-sm leading-relaxed text-slate-600"><li>หน้าสมาชิกอ่านฐานเดิมแบบอ่านอย่างเดียว; การแก้ไขสมาชิก สินค้า คิว โปรโมชั่น และรายชื่อทีมยังไม่เชื่อมข้อมูลจริง ไม่เปลี่ยนเป็นข้อมูลจริงเพียงเพราะ MySQL ทดสอบผ่าน</li><li>LINE Login: มีหน้า /member สำหรับบัญชีที่ผูก LINE แล้วเท่านั้น ตั้งค่าฝั่งเซิร์ฟเวอร์และทดสอบก่อนใช้งานจริง; ยังไม่มีฟอร์มหรือระบบผูกบัญชีใหม่ โดย LINE Messaging API ไม่ใช่ LINE Login</li><li>โมเดล AI: ยังไม่มีการเชื่อมผู้ให้บริการโมเดลจริง; แชทเป็นเดโม</li><li>สะสมแต้ม QR และแจ้งเตือนปัญหาภายนอก: ยังไม่พัฒนาให้ใช้งานจริง</li></ul><p className="text-xs text-slate-500">ดูสถานะและลำดับดำเนินการใน <Link className="font-semibold text-brand-700 underline" href="/plan">แผนระบบ</Link></p></section>
  </div>;
}
