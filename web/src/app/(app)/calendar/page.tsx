import Link from "next/link";
import { bangkokDate } from "@/lib/cockpit";
import { listPosts } from "@/lib/crm/repo";
import { publicationEvents, validCalendarDate } from "@/lib/publication-calendar";

export const dynamic = "force-dynamic";
export const metadata = { title: "ปฏิทินเผยแพร่" };
const dot = { promotion: "bg-amber-500", news: "bg-sky-500" };
const channels: Record<string, string> = { line: "LINE", facebook: "Facebook", web: "เว็บ" };
export default async function CalendarPage({ searchParams }: { searchParams: Promise<{ month?: string; day?: string }> }) {
  const today = bangkokDate();
  const params = await searchParams;
  const month = params.month && /^(20\d\d)-(0[1-9]|1[0-2])$/.test(params.month) ? params.month : today.slice(0, 7);
  const day = params.day && validCalendarDate(params.day) && params.day.startsWith(month + "-") ? params.day : `${month}-01`;
  const [year, number] = month.split("-").map(Number);
  const first = new Date(Date.UTC(year, number - 1, 1));
  const days = new Date(Date.UTC(year, number, 0)).getUTCDate();
  const shifted = (delta: number) => { const d = new Date(Date.UTC(year, number - 1 + delta, 1)); return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`; };
  const events = publicationEvents(listPosts()).filter(event => event.date.startsWith(month + "-"));
  const daily = events.filter(event => event.date === day);
  const label = new Intl.DateTimeFormat("th-TH", { month: "long", year: "numeric", timeZone: "UTC" }).format(first);
  return <div className="mx-auto max-w-6xl space-y-5">
    <header><h1 className="text-xl font-semibold">ปฏิทินเผยแพร่</h1><p className="mt-1 text-sm text-muted">เวลาไทย 24 ชั่วโมง · แสดงเวลาที่บันทึกผลเผยแพร่จาก Publishing Hub เท่านั้น ข้อมูลเก่าอาจเป็นเดโม</p></header>
    <div role="status" className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">ยังไม่มีระบบตั้งเวลาเผยแพร่หรือส่งอัตโนมัติ รายการที่ไม่มีเวลาส่งจะไม่ปรากฏในปฏิทิน ผล API รับคำขอไม่ยืนยันว่าลูกค้าได้รับ</div>
    <section className="card overflow-hidden p-4 sm:p-5">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3"><h2 className="font-semibold">{label}</h2><div className="flex gap-2 text-sm"><Link className="rounded-lg bg-[#efedfd] px-3 py-2 text-[#6c5ce7]" href={`/calendar?month=${shifted(-1)}`}>← ก่อนหน้า</Link><Link className="rounded-lg bg-[#f3f4fb] px-3 py-2 text-[#454a75]" href={`/calendar?month=${today.slice(0,7)}&day=${today}`}>เดือนนี้</Link><Link className="rounded-lg bg-[#efedfd] px-3 py-2 text-[#6c5ce7]" href={`/calendar?month=${shifted(1)}`}>ถัดไป →</Link></div></div>
      <p className="mb-3 flex gap-4 text-xs"><span><span className="mr-1 inline-block h-2 w-2 rounded-full bg-amber-500" />โปรโมชั่น</span><span><span className="mr-1 inline-block h-2 w-2 rounded-full bg-sky-500" />ข่าวสาร</span></p>
      <div className="grid grid-cols-7 gap-1 sm:gap-2">{["อา", "จ", "อ", "พ", "พฤ", "ศ", "ส"].map(name => <div key={name} className="pb-2 text-center text-xs text-muted">{name}</div>)}{Array.from({length:first.getUTCDay()}, (_, i) => <div key={`blank-${i}`} />)}{Array.from({length:days}, (_, i) => { const date = `${month}-${String(i + 1).padStart(2, "0")}`; const items = events.filter(event => event.date === date); return <Link href={`/calendar?month=${month}&day=${date}`} key={date} aria-label={`${date} ${items.length} รายการ`} className={`min-h-20 min-w-0 rounded-lg border p-1 text-xs sm:min-h-28 sm:p-2 ${date === day ? "border-[#8e7cf3] bg-[#efedfd]" : "border-[#e9ebf6] bg-[#fbfbfe] hover:bg-[#f3f4fb]"}`}><span className="font-semibold">{i + 1}</span>{items.slice(0, 2).map(item => <span key={item.id} className="mt-1 flex min-w-0 items-start gap-1"><span className={`mt-1 h-2 w-2 shrink-0 rounded-full ${dot[item.kind]}`} /><span className="truncate">{item.title}</span></span>)}{items.length > 2 && <span className="block text-[10px] text-muted">+{items.length - 2} รายการ</span>}</Link>; })}</div>
    </section>
    <section className="card p-4 sm:p-5"><h2 className="font-semibold">รายการวันที่ {day}</h2><p className="mt-1 text-xs text-muted">เวลา 00:00–23:59 · เลือกวันในปฏิทินเพื่อดูรายละเอียด</p><div className="mt-4 divide-y divide-slate-100">{Array.from({length:24}, (_, hour) => { const items = daily.filter(item => Number(item.time.slice(0, 2)) === hour); return <div key={hour} className="grid grid-cols-[52px_1fr] gap-3 py-2 text-sm"><span className="text-xs text-muted">{String(hour).padStart(2,"0")}:00</span><div>{items.length ? items.map(item => <div key={item.id} className="flex gap-2 py-1"><span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${dot[item.kind]}`} /><span><strong>{item.time}</strong> · {item.kind === "promotion" ? "โปรโมชั่น" : "ข่าวสาร"} · {item.title} <span className="text-xs text-muted">({channels[item.channel] ?? item.channel} · {item.confirmed ? "API รับคำขอ" : "สถานะเดิม ไม่ยืนยัน"})</span></span></div>) : <span className="text-xs text-slate-300">—</span>}</div></div>; })}</div><Link href="/publish" className="mt-4 inline-block text-sm font-semibold text-brand-700">เปิด Publishing Hub →</Link></section>
  </div>;
}
