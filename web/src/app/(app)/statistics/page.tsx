import Link from 'next/link';
import {notFound} from 'next/navigation';
import {getSession} from '@/lib/session';
import {databaseUrl} from '@/lib/setup-database';
import {getLegacyCounts} from '@/lib/legacy-counts';
import {canViewStatistics} from '@/lib/statistics-access';
export const dynamic = 'force-dynamic';
export const metadata = {title:'สถิติ'};
export default async function Statistics() {
 const session=await getSession();
 if (!canViewStatistics(session)) notFound();
 const url=databaseUrl();
 const counts=await getLegacyCounts(url);
 const cards=counts ? [
  {label:'สมาชิกทั้งหมด',value:counts.members,href:'/customers',detail:'จำนวนรายการสมาชิกทั้งหมดใน tb_member'},
  {label:'คิวจองทั้งหมด',value:counts.bookings,href:'/service',detail:'จำนวนรายการจองทุกสถานะใน tb_booking'},
  {label:'โปรโมชั่น active',value:counts.activePromotions,href:'/promotions',detail:'จำนวนรายการที่ status ตรงกับ active ใน tb_promotion'},
 ] : [];
 return <div className="mx-auto max-w-6xl space-y-5"><header><h1 className="text-xl font-semibold">สถิติ</h1><p className="mt-1 text-sm text-muted">ภาพรวมจากฐาน Office · เฉพาะผู้ดูแล · อ่านอย่างเดียว ณ เวลาที่เปิดหน้า</p></header>
 {counts ? <section className="grid gap-4 sm:grid-cols-3" aria-label="สถิติ Office">{cards.map(card=><article key={card.label} className="card space-y-2 p-5"><h2 className="text-sm text-slate-600">{card.label}</h2><p className="text-3xl font-bold">{card.value.toLocaleString('th-TH')}</p><p className="text-xs text-slate-500">{card.detail}</p><Link className="inline-block text-sm font-medium text-brand-700 underline" href={card.href}>เปิดหน้าที่เกี่ยวข้อง →</Link></article>)}</section> : <div role="alert" className="card p-5 text-sm text-amber-800">{url ? 'อ่านสถิติไม่ได้ ตรวจสิทธิ์ SELECT การเชื่อมต่อ และ schema ของฐาน Office' : 'ยังไม่ได้ตั้งค่าฐาน Office'} · ไม่มีการใช้ข้อมูลจำลองแทน <Link href="/settings" className="underline">ตรวจการเชื่อมต่อ</Link></div>}
 <p className="text-sm text-slate-600">ตัวเลขเป็นยอดรวม ไม่ใช่สถิติรายวันหรือรายได้ · คิวบริการในหน้าที่เกี่ยวข้องอาจเป็นข้อมูลต้นแบบ ไม่ยืนยันว่าตรงกับยอด Office · ยังไม่มีกราฟ ยอดขาย สต็อก ประวัติคะแนน หรือสถิติช่องทางจริง</p></div>;
}
