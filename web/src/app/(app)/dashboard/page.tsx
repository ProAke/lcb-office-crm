import type { Metadata } from "next";
import Link from "next/link";
import { getSession } from "@/lib/session";
import {
  getCockpitSummary,
  getMonthlyStats,
  listBookings,
  listConversations,
  listJobs,
  listLowStock,
  listPromotions,
} from "@/lib/crm/repo";
import { baht, thDate } from "@/lib/format";
import { databaseUrl } from "@/lib/setup-database";
import { getLegacyCounts } from "@/lib/legacy-counts";
import { bangkokDate, cockpitBookings } from "@/lib/cockpit";

export const metadata: Metadata = { title: "Cockpit — แดชบอร์ดกลาง" };
export const dynamic = "force-dynamic";

const JOB_STATUS: Record<string, string> = {
  received: "รับรถ",
  diagnosing: "ตรวจเช็ก",
  working: "กำลังทำ",
  qc: "QC",
  done: "เสร็จ",
  delivered: "ส่งมอบ",
};

function BarChart({ data }: { data: { month: string; revenue: number }[] }) {
  const max = Math.max(0, ...data.map((d) => d.revenue));
  if (!data.length) return <p className="py-12 text-center text-sm text-muted">ไม่มีข้อมูลรายได้เดโม</p>;
  return (
    <div className="flex h-44 items-end gap-3 px-1">
      {data.map((d) => {
        const h = max > 0 ? Math.max(0, Math.round((d.revenue / max) * 100)) : 0;
        const isCurrent = d.month === data[data.length - 1]?.month;
        return (
          <div key={d.month} className="group flex h-full flex-1 flex-col justify-end items-center gap-1.5">
            <p className="text-[10px] font-medium text-muted opacity-0 transition group-hover:opacity-100">
              {(d.revenue / 1000).toFixed(0)}k
            </p>
            <div
              className={`w-full max-w-11 rounded-t-lg transition ${
                isCurrent
                  ? "bg-gradient-to-t from-[#6c5ce7] to-[#a594ff]"
                  : "bg-gradient-to-t from-[#2f7bf0] to-[#3ba7ff]"
              }`}
              style={{ height: `${h}%` }}
              title={`${d.month}: ${baht(d.revenue)}`}
            />
            <p className="text-[10px] text-muted">{d.month.slice(5)}</p>
          </div>
        );
      })}
    </div>
  );
}

export default async function DashboardPage() {
  const session = await getSession();
  const configured = Boolean(databaseUrl());
  const realCounts = session?.role === "admin" && configured ? await getLegacyCounts(databaseUrl()) : null;
  // Production must not read the JSON/demo store, even when the live database is unavailable.
  if (process.env.NODE_ENV === "production") {
    return <div className="cockpit-theme mx-auto max-w-6xl space-y-6 text-[#23264d]">
      <header className="card p-6"><h1 className="text-xl font-semibold">Cockpit · สวัสดี, {session?.name ?? "ผู้ใช้งาน"}</h1><p className="mt-1 text-sm text-muted">ภาพรวมข้อมูลจริงจาก Office</p></header>
      <section className="card p-5" aria-labelledby="live-counts-title">
        <div className="flex flex-wrap items-center justify-between gap-3"><div><h2 id="live-counts-title" className="font-semibold">ยอดจากฐาน Office เดิม · อ่านอย่างเดียว</h2><p className="mt-1 text-xs text-muted">ข้อมูล ณ เวลาที่เปิดหน้านี้</p></div><Link href="/settings" className="text-sm font-semibold text-brand-700">ตรวจการเชื่อมต่อ →</Link></div>
        {realCounts ? <div className="mt-4 grid gap-3 sm:grid-cols-3">{[{label:"สมาชิกทั้งหมด", value:realCounts.members}, {label:"คิวจองทั้งหมด", value:realCounts.bookings}, {label:"โปรโมชั่นสถานะ active", value:realCounts.activePromotions}].map(item => <div key={item.label} className="rounded-xl bg-slate-50 p-4"><p className="text-xs text-muted">{item.label}</p><p className="mt-1 text-2xl font-semibold">{item.value.toLocaleString("th-TH")}</p></div>)}</div> : <p role="status" className="mt-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">{session?.role !== "admin" ? "ข้อมูลสรุปนี้จำกัดเฉพาะผู้ดูแล" : configured ? "อ่านยอดจากฐานเดิมไม่ได้ กรุณาตรวจการเชื่อมต่อ สิทธิ์และ schema" : "ยังไม่ได้ตั้งค่าการเชื่อมต่อฐานเดิม"} · ไม่แสดงข้อมูลจำลองแทน</p>}
        <p className="mt-3 text-xs text-muted">แสดงเฉพาะยอดที่อ่านได้จริง ส่วนรายได้ งานบริการ สต็อก และแชทยังไม่แสดงในภาพรวมจนกว่าจะเชื่อมข้อมูลจริง</p>
      </section>
    </div>;
  }
  const s = getCockpitSummary();
  const stats = getMonthlyStats();
  const today = bangkokDate();
  const bookings = cockpitBookings(listBookings(), today);
  const jobs = listJobs().filter((j) => j.status !== "delivered");
  const promos = listPromotions().filter((p) => p.status === "active");
  const lowStock = listLowStock();
  const unreadChats = listConversations().filter((c) => c.unread > 0);

  const kpis = [
    { label: "ลูกค้าทั้งหมด · เดโม", value: String(s.customers), sub: `VIP ${s.vipCustomers} ราย`, href: "/customers" },
    { label: "รายได้เดโมล่าสุด", value: baht(stats.at(-1)?.revenue ?? 0), sub: stats.at(-1)?.month ?? "ไม่มีข้อมูล", href: "/service" },
    { label: "คิวจองวันนี้ · เดโม", value: String(bookings.today.length), sub: `งานเปิดอยู่ ${s.openJobCount} ใบ`, href: "/service" },
    { label: "โปรที่กำลังวิ่ง · เดโม", value: String(s.activePromoCount), sub: "สถานะโปรในข้อมูลเดโม", href: "/promotions" },
  ];

  return (
    <div className="cockpit-theme -mx-4 -my-6 min-h-[calc(100vh-4rem)] bg-[#f6f7fc] px-4 py-6 text-[#23264d] lg:-mx-7 lg:-my-8 lg:px-7 lg:py-8"><div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 rounded-[18px] border border-[#e9ebf6] bg-white px-5 py-6 shadow-sm lg:px-7">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#6c5ce7]">SERVICE COCKPIT</p>
          <h1 className="text-xl font-semibold tracking-tight text-[#23264d] lg:text-2xl">
            Cockpit · สวัสดี, {session?.name ?? "ผู้ใช้งาน"} 👋
          </h1>
          <p className="mt-1 text-sm text-[#8a8fb1]">
            ศูนย์บัญชาการร้านยางแหลมฉบัง — ลูกค้า สินค้า โปรโมชัน และช่องทางขาย ในจอเดียว
          </p>
        </div>
      </div>

      <section className="card p-5" aria-labelledby="daily-work">
        <div className="flex flex-wrap items-start justify-between gap-2"><div><h2 id="daily-work" className="font-semibold text-slate-900">ภาพรวมงานเปิด–ปิดร้าน · เดโม</h2><p className="mt-1 text-xs text-muted">{thDate(today)} · วันตามเวลาไทย · ลิงก์สำหรับตรวจงาน ไม่ใช่การบันทึกส่งเวร</p></div><Link href="/service" className="text-sm font-semibold text-brand-700 hover:underline">ไปศูนย์บริการ →</Link></div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2"><div className="rounded-xl bg-slate-50 p-4"><h3 className="text-sm font-semibold">เริ่มวัน · ตรวจคิวและความพร้อม</h3><p className="mt-2 text-sm text-slate-600">คิวเปิดวันนี้ {bookings.today.length} ราย · คิวค้างก่อนวันนี้ {bookings.overdue.length} ราย</p><div className="mt-2 flex gap-4 text-xs font-semibold text-brand-700"><Link href="/service">ตรวจคิว →</Link><Link href="/products">ตรวจสต็อก →</Link></div></div><div className="rounded-xl bg-slate-50 p-4"><h3 className="text-sm font-semibold">สิ้นวัน · ตรวจงานค้างและข้อความ</h3><p className="mt-2 text-sm text-slate-600">งานยังไม่ส่งมอบ {jobs.length} ใบ · ข้อความยังไม่อ่าน {s.unreadChats} ข้อความ</p><div className="mt-2 flex gap-4 text-xs font-semibold text-brand-700"><Link href="/service">ตรวจใบงาน →</Link><Link href="/chat">ตรวจแชท →</Link></div></div></div>
      </section>

      {session?.role === "admin" && <section className="card p-5" aria-labelledby="legacy-counts-title">
        <div className="flex flex-wrap items-center justify-between gap-3"><div><h2 id="legacy-counts-title" className="font-semibold">ยอดจากฐาน Office เดิม · อ่านอย่างเดียว</h2><p className="mt-1 text-xs text-muted">ตรวจ ณ เวลาที่เปิดหน้านี้ · เทียบกับ phpMyAdmin ได้</p></div><Link href="/settings" className="text-sm font-semibold text-brand-700 hover:underline">ตรวจการเชื่อมต่อ →</Link></div>
        {realCounts ? <div className="mt-4 grid gap-3 sm:grid-cols-3">{[{label:"สมาชิกทั้งหมด", value:realCounts.members}, {label:"คิวจองทั้งหมด", value:realCounts.bookings}, {label:"โปรโมชั่นสถานะ active", value:realCounts.activePromotions}].map(item => <div key={item.label} className="rounded-xl bg-slate-50 p-4"><p className="text-xs text-muted">{item.label}</p><p className="mt-1 text-2xl font-semibold">{item.value.toLocaleString("th-TH")}</p></div>)}</div> : <p role="status" className="mt-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">{configured ? "อ่านข้อมูลจากฐานเดิมไม่สำเร็จ ตรวจการเชื่อมต่อและสิทธิ์อ่านตาราง" : "ยังไม่ได้ตั้งค่าการเชื่อมต่อฐานเดิม"} · ไม่มีการใช้ตัวเลขเดโมแทน</p>}
        <p className="mt-3 text-xs text-muted">เฉพาะยอดสรุปนี้อ่านจาก MySQL ส่วนรายการและการแก้ไข CRM ด้านล่างยังเป็นเดโม</p>
      </section>}

      {/* KPI */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((k) => (
          <Link key={k.label} href={k.href} className="card border-t-2 border-t-[#8e7cf3] p-4 transition hover:-translate-y-0.5 hover:shadow-md">
            <p className="text-xs font-medium uppercase tracking-wide text-muted">{k.label}</p>
            <p className="mt-2 text-[26px] font-semibold leading-none">{k.value}</p>
            <p className="mt-1.5 text-[11px] leading-snug text-muted">{k.sub}</p>
          </Link>
        ))}
      </div>

      <div className="grid gap-5 lg:grid-cols-[1.45fr_1fr]">
        {/* รายได้ */}
        <section className="card overflow-hidden">
          <header className="flex items-center justify-between border-b border-line px-4 py-3">
            <h2 className="text-sm font-semibold">รายได้ย้อนหลัง · ข้อมูลเดโม</h2>
            <span className="rounded-full bg-brand-500/10 px-2 py-0.5 text-[11px] font-medium text-brand-700">
              {stats.at(-1)?.month ?? "ไม่มีข้อมูล"}
            </span>
          </header>
          <div className="p-4">
            <BarChart data={stats} />
          </div>
        </section>

        {/* คิววันนี้ */}
        <section className="card overflow-hidden">
          <header className="flex items-center justify-between border-b border-line px-4 py-3">
            <h2 className="text-sm font-semibold">คิวเปิดวันนี้ · เวลาไทย</h2>
            <Link href="/service" className="text-xs font-medium text-brand-600 hover:underline">
              จัดการทั้งหมด
            </Link>
          </header>
          <ul className="max-h-56 divide-y divide-line overflow-y-auto text-sm">
            {bookings.today.slice(0, 5).map((b) => (
              <li key={b.id} className="flex items-center gap-3 px-4 py-2.5">
                <span className="grid h-9 w-12 shrink-0 place-items-center rounded-lg bg-brand-500/10 text-[11px] font-semibold text-brand-700">
                  {b.time}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{b.customerName}</p>
                  <p className="truncate text-xs text-muted">{b.service}</p>
                </div>
                <span
                  className={`rounded-md px-2 py-0.5 text-[10px] font-medium ${
                    b.status === "confirmed"
                      ? "bg-emerald-50 text-emerald-700"
                      : b.status === "in_service"
                        ? "bg-blue-50 text-blue-700"
                        : "bg-amber-50 text-amber-700"
                  }`}
                >
                  {b.status === "confirmed" ? "ยืนยันแล้ว" : b.status === "in_service" ? "กำลังทำ" : "รอยืนยัน"}
                </span>
              </li>
            ))}
            {!bookings.today.length && (
              <li className="px-4 py-6 text-center text-xs text-muted">ไม่มีคิวเปิดวันนี้</li>
            )}
          </ul>
          <p className="border-t border-line px-4 py-3 text-xs text-muted">คิวค้างก่อนวันนี้ {bookings.overdue.length} ราย · คิววันถัดไป {bookings.upcoming.length} ราย <Link href="/service" className="font-semibold text-brand-700">ตรวจทั้งหมด →</Link></p>
        </section>
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        {/* งานในศูนย์ */}
        <section className="card overflow-hidden">
          <header className="flex items-center justify-between border-b border-line px-4 py-3">
            <h2 className="text-sm font-semibold">งานในศูนย์บริการ · เดโม</h2>
            <Link href="/service" className="text-xs font-medium text-brand-600 hover:underline">Kanban</Link>
          </header>
          <ul className="divide-y divide-line text-sm">
            {jobs.slice(0, 4).map((j) => (
              <li key={j.id} className="px-4 py-2.5">
                <div className="flex justify-between gap-2">
                  <p className="font-mono text-xs text-muted">{j.jobNo}</p>
                  <span className="rounded bg-brand-500/10 px-1.5 py-0.5 text-[10px] font-medium text-brand-700">
                    {JOB_STATUS[j.status]}
                  </span>
                </div>
                <p className="mt-0.5 truncate font-medium">{j.customerName}</p>
                <p className="text-xs text-muted">{j.plate} · {baht(j.total)}</p>
              </li>
            ))}
            {!jobs.length && <li className="px-4 py-6 text-center text-xs text-muted">ไม่มีงานค้าง</li>}
          </ul>
        </section>

        {/* โปร */}
        <section className="card overflow-hidden">
          <header className="flex items-center justify-between border-b border-line px-4 py-3">
            <h2 className="text-sm font-semibold">โปรโมชันสถานะเปิด · เดโม</h2>
            <Link href="/promotions" className="text-xs font-medium text-brand-600 hover:underline">สร้างใหม่</Link>
          </header>
          <ul className="divide-y divide-line text-sm">
            {promos.slice(0, 3).map((p) => (
              <li key={p.id} className="px-4 py-2.5">
                <p className="font-medium leading-snug">{p.title}</p>
                <p className="mt-0.5 text-xs text-muted">
                  👁 {p.views.toLocaleString()} · ใช้สิทธิ์ {p.claims} ครั้ง
                </p>
              </li>
            ))}
            {!promos.length && <li className="px-4 py-6 text-center text-xs text-muted">ไม่มีโปรโมชันสถานะเปิด</li>}
          </ul>
        </section>

        {/* สต็อก + แชท */}
        <section className="card overflow-hidden">
          <header className="flex items-center justify-between border-b border-line px-4 py-3">
            <h2 className="text-sm font-semibold">สัญญาณเตือน · เดโม</h2>
            <Link href="/products" className="text-xs font-medium text-brand-600 hover:underline">คลังสินค้า</Link>
          </header>
          <div className="space-y-3 p-4 text-sm">
            {lowStock.map((p) => (
              <div key={p.id} className="flex items-start gap-2.5 rounded-lg bg-red-50/60 p-2.5 ring-1 ring-red-100">
                <span className="mt-0.5 text-red-500">⚠</span>
                <div className="min-w-0">
                  <p className="truncate text-xs font-medium">{p.name}</p>
                  <p className="text-[11px] text-muted">
                    เหลือ {p.stock} {p.unit} (เตือนที่ {p.minStock})
                  </p>
                </div>
              </div>
            ))}
            {unreadChats.map((c) => (
              <Link key={c.id} href={`/chat?id=${c.id}`} className="flex items-start gap-2.5 rounded-lg bg-blue-50/60 p-2.5 ring-1 ring-blue-100">
                <span className="mt-0.5 text-blue-500">💬</span>
                <div className="min-w-0">
                  <p className="truncate text-xs font-medium">{c.displayName} ({c.channel})</p>
                  <p className="text-[11px] text-muted">{c.unread} ข้อความรอตอบ</p>
                </div>
              </Link>
            ))}
            {!lowStock.length && !unreadChats.length && (
              <p className="py-3 text-center text-xs text-muted">ไม่พบสต็อกต่ำหรือแชทค้างในข้อมูลเดโม</p>
            )}
          </div>
        </section>
      </div>

      <p className="text-center text-[11px] text-muted">
        รายการ CRM ด้านบนเป็นเดโมจาก JSON · ยอด Office แยกตามที่ระบุ
      </p>
    </div></div>
  );
}
