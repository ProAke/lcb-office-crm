import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getSession } from '@/lib/session';
import { getPool } from '@/lib/db';
import type { RowDataPacket } from 'mysql2';
import { saveNews } from './actions';
import DeleteNewsButton from './DeleteNewsButton';
import NewsEditor from './NewsEditor';
import { newsEditorContent } from '@/lib/news-content';
import { loadNewsWithAutoSetup, NEWS_ADMIN_SELECT } from '@/lib/news-auto-setup';
export const dynamic='force-dynamic';
export default async function NewsAdmin({searchParams}:{searchParams:Promise<{edit?:string}>}) {
 const session=await getSession(); if(session?.role!=='admin' || session.bootstrap) notFound();
 const result=await loadNewsWithAutoSetup(async () => {const [rows]=await getPool().execute<RowDataPacket[]>(NEWS_ADMIN_SELECT); return rows;}, async sql=>{await getPool().query(sql);});
 if (!result.ok) {
  console.error('[news-admin] database setup/read failed:',result.reason);
  const messages={create_denied:'ยังไม่มีตารางข่าวสาร และระบบสร้างให้อัตโนมัติไม่ได้เพราะสิทธิ์ฐานข้อมูลไม่เพียงพอ',read_denied:'บัญชีฐานข้อมูลไม่มีสิทธิ์อ่านตารางข่าวสาร',schema:'โครงสร้างตารางข่าวสารไม่ตรงกับที่ระบบรองรับ ระบบไม่ได้แก้ตารางเดิม',connection:'เชื่อมต่อฐานข้อมูลไม่ได้ กรุณาตรวจสถานะฐานและการตั้งค่าการเชื่อมต่อ',unavailable:'ยังไม่สามารถอ่านข้อมูลข่าวสารได้ กรุณาตรวจการเชื่อมต่อและโครงสร้างตาราง'};
  return <div role="alert" className="card space-y-3 p-5"><h1 className="font-semibold">ข่าวสารยังไม่พร้อมใช้งาน</h1><p className="text-sm text-amber-800">{messages[result.reason]}</p><p className="text-sm text-slate-600">แจ้งทีมดูแลตรวจฐาน Office และ migration 002_news.sql รหัสตรวจสอบ: {result.reason}</p><Link href="/news-admin" className="inline-block text-sm font-medium text-blue-700">ลองใหม่</Link></div>;
 }
 const rows=result.rows;
 const id=Number((await searchParams).edit || 0), item=rows.find(r=>Number(r.id)===id);
 return <main className="mx-auto max-w-4xl space-y-6"><header><h1 className="text-2xl font-bold">ข่าวสารและกิจกรรม</h1><p className="text-sm text-slate-500">จัดการข้อมูลศูนย์บริการ · <Link href="/news" className="text-blue-700">ดูหน้าลูกค้า</Link></p></header>
 <form action={saveNews} className="card space-y-4 p-5"><h2 className="font-bold">{item?'แก้ไขรายการ':'เพิ่มรายการ'}</h2><input type="hidden" name="id" value={item ? String(item.id) : '0'}/><label className="block text-sm">หัวข้อ<input name="title" required maxLength={255} defaultValue={item?.title} className="mt-1 w-full rounded border p-2" /></label><NewsEditor key={item ? String(item.id) : "new"} initial={item ? newsEditorContent(String(item.content)) : ""} /><label className="block text-sm">วันที่กิจกรรม (ไม่บังคับ)<input type="date" name="event_date" defaultValue={item?.event_date || ''} className="ml-2 rounded border p-2" /></label><label className="block text-sm"><input type="checkbox" name="published" defaultChecked={Boolean(item?.published)} /> เผยแพร่ให้ลูกค้าเห็น</label><button className="rounded bg-[#263d50] px-4 py-2 text-white">บันทึก</button>{item && <Link href="/news-admin" className="ml-4 text-sm text-blue-700">ยกเลิก</Link>}</form>
 <section className="card p-5"><h2 className="font-bold">รายการล่าสุด (ไม่เกิน 100)</h2><ul className="divide-y">{rows.map(r=><li key={String(r.id)} className="flex justify-between gap-3 py-3 text-sm"><span>{String(r.title)} · {r.published?'เผยแพร่':'ฉบับร่าง'} {r.event_date ? `· ${r.event_date}` : ''}</span><span className="flex items-center gap-4"><Link href={`/news-admin?edit=${r.id}`} className="text-blue-700">แก้ไข</Link><DeleteNewsButton id={String(r.id)} title={String(r.title)}/></span></li>)}</ul>{!rows.length && <p className="py-4 text-sm text-slate-500">ยังไม่มีรายการ</p>}</section></main>;
}
