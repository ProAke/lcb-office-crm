import Link from "next/link";
import { bangkokDate } from "@/lib/cockpit";
import { listBookings } from "@/lib/crm/repo";

export const dynamic = "force-dynamic";
export const metadata = { title: "ปฏิทินนัดหมาย" };

export default async function CalendarPage({ searchParams }: { searchParams: Promise<{ month?: string }> }) {
  const today = bangkokDate();
  const requested = (await searchParams).month;
  const month = requested && /^(20\d\d)-(0[1-9]|1[0-2])$/.test(requested) ? requested : today.slice(0, 7);
  const [year, number] = month.split("-").map(Number);
  const first = new Date(Date.UTC(year, number - 1, 1));
  const days = new Date(Date.UTC(year, number, 0)).getUTCDate();
  const shifted = (delta: number) => { const d = new Date(Date.UTC(year, number - 1 + delta, 1)); return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`; };
  const bookings = listBookings().filter(b => b.date.startsWith(month + "-") && b.status !== "cancelled");
  const label = new Intl.DateTimeFormat("th-TH", { month: "long", year: "numeric", timeZone: "UTC" }).format(first);
  return <div className="mx-auto max-w-6xl space-y-5">
    <header><h1 className="text-xl font-semibold">ปฏิทินนัดหมาย</h1><p className="mt-1 text-sm text-muted">เวลาไทย · แสดงคิวจากข้อมูลเดโม ไม่ใช่คิวจริงจาก Office</p></header>
    <section className="card overflow-hidden p-4 sm:p-5">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3"><h2 className="font-semibold">{label}</h2><div className="flex gap-2 text-sm"><Link className="rounded-lg bg-[#efedfd] px-3 py-2 text-[#6c5ce7]" href={`/calendar?month=${shifted(-1)}`}>← ก่อนหน้า</Link><Link className="rounded-lg bg-[#f3f4fb] px-3 py-2 text-[#454a75]" href="/calendar">เดือนนี้</Link><Link className="rounded-lg bg-[#efedfd] px-3 py-2 text-[#6c5ce7]" href={`/calendar?month=${shifted(1)}`}>ถัดไป →</Link></div></div>
      <div className="grid grid-cols-7 gap-1 sm:gap-2">{["อา", "จ", "อ", "พ", "พฤ", "ศ", "ส"].map(day => <div key={day} className="pb-2 text-center text-xs text-muted">{day}</div>)}{Array.from({length:first.getUTCDay()}, (_, i) => <div key={`blank-${i}`} />)}{Array.from({length:days}, (_, i) => { const date = `${month}-${String(i + 1).padStart(2, "0")}`; const count = bookings.filter(b => b.date === date).length; return <Link href="/service" key={date} aria-label={`${date} มี ${count} คิวเดโม ไปศูนย์บริการ`} className={`min-h-16 rounded-xl border p-1 text-center text-xs sm:min-h-24 sm:p-2 ${date === today ? "border-[#8e7cf3] bg-[#efedfd]" : "border-[#e9ebf6] bg-[#fbfbfe] hover:bg-[#f3f4fb]"}`}><span className="font-semibold">{i + 1}</span>{count > 0 && <span className="mt-2 block rounded-md bg-[#e9f3ff] p-1 text-[10px] text-[#2f7bf0]">{count} คิวเดโม</span>}</Link>; })}</div>
      <p className="mt-4 text-xs text-muted">เลือกวันเพื่อไปยังศูนย์บริการ · ยอดคิวรวมสถานะเสร็จแล้ว แต่ไม่รวมคิวยกเลิก</p>
    </section>
  </div>;
}
