import type { RowDataPacket } from 'mysql2';
import { getPool } from '@/lib/db';
import { newsPublicHtml } from '@/lib/news-content';
import PublicPageHero from '@/components/PublicPageHero';
export const dynamic='force-dynamic';
export const metadata={title:'ข่าวสารและกิจกรรม'};
export default async function News() {
 let rows:RowDataPacket[] | null=null;
 try { [rows]=await getPool().execute<RowDataPacket[]>("SELECT id,title,content,DATE_FORMAT(event_date,'%Y-%m-%d') AS event_date, (event_date >= DATE_SUB(DATE(DATE_ADD(UTC_TIMESTAMP(), INTERVAL 7 HOUR)), INTERVAL WEEKDAY(DATE(DATE_ADD(UTC_TIMESTAMP(), INTERVAL 7 HOUR))) DAY) AND event_date < DATE_ADD(DATE_SUB(DATE(DATE_ADD(UTC_TIMESTAMP(), INTERVAL 7 HOUR)), INTERVAL WEEKDAY(DATE(DATE_ADD(UTC_TIMESTAMP(), INTERVAL 7 HOUR))) DAY), INTERVAL 7 DAY)) AS this_week FROM crm_news WHERE published=1 ORDER BY this_week DESC, COALESCE(event_date, DATE(created_at)) DESC,id DESC LIMIT 100"); } catch { /* no invented content */ }
 return <><PublicPageHero eyebrow="NEWS & COMMUNITY" title="ข่าวสารและกิจกรรม" description="ติดตามข่าวสาร กิจกรรม และข้อมูลล่าสุดจากทีมงาน Laem Chabang Inter Auto Tire" image="people"/><main className="pb-16"><div className="mx-auto max-w-7xl space-y-12 px-5 py-10 sm:px-8 lg:px-12"><section><h2 className="text-2xl font-bold text-[#172b3d]">กิจกรรมสัปดาห์นี้และข่าวสาร</h2>{rows===null ? <p className="mt-5 rounded-xl bg-white p-6">ยังไม่สามารถแสดงข่าวสารได้ กรุณาลองใหม่ภายหลัง</p> : rows.length ? <div className="mt-5 grid gap-4 md:grid-cols-2">{rows.map(r=><article key={String(r.id)} className="rounded-xl border border-slate-200 bg-white p-6"><p className="text-xs font-bold text-[#a16b0c]">{r.this_week?'กิจกรรมสัปดาห์นี้':r.event_date?'กิจกรรม':'ข่าวสาร'}{r.event_date ? ` · ${r.event_date}` : ''}</p><h3 className="mt-2 text-lg font-bold">{String(r.title)}</h3><div className="news-content mt-3 break-words text-sm leading-7 text-slate-600" dangerouslySetInnerHTML={{__html:newsPublicHtml(String(r.content))}} /></article>)}</div> : <p className="mt-5 rounded-xl bg-white p-6 text-slate-500">ยังไม่มีข่าวสารหรือกิจกรรมที่เผยแพร่</p>}</section></div></main></>;
}
