import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { RowDataPacket } from "mysql2";
import { getSession } from "@/lib/session";
import { getPool } from "@/lib/db";
import { listLegacyMembers, type Member } from "@/lib/legacy-members";
import PointsEntryForm from "./PointsEntryForm";
import { reversePointsAction } from "./actions";
import { updateRedemptionAction } from "./redemption-actions";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "จัดการคะแนนสมาชิก" };

type LedgerRow = RowDataPacket & { id: number; member_id: number; entry_type: string; source: string; source_reference: string; points_delta: string | number; note: string; created_at: Date | string; name: string | null; lastname: string | null };
const sourceLabel: Record<string, string> = { legacy: "ยอดตั้งต้นเดิม", service: "เข้ารับบริการ", online_order: "คำสั่งซื้อออนไลน์", other: "กิจกรรม/อื่น ๆ", manual: "ปรับโดยผู้ดูแล" };
const typeLabel: Record<string, string> = { opening: "ยอดตั้งต้น", earn: "ได้รับ", redeem: "ใช้/แลก", reversal: "รายการย้อนกลับ" };

export default async function LoyaltyPage({ searchParams }: { searchParams: Promise<{ q?: string; page?: string; member?: string }> }) {
  const session = await getSession();
  if (session?.role !== "admin" || session.bootstrap) notFound();
  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q.trim().slice(0, 100) : "";
  const pageNum = Number(params.page ?? 1), page = Number.isSafeInteger(pageNum) && pageNum >= 1 && pageNum <= 10000 ? pageNum : 1;
  const requestedMember = Number(params.member ?? 0);
  let result: { members: Member[]; hasNext: boolean } | null = null;
  let schemaReady = false;
  let recent: LedgerRow[] = [];
  let redemptions: RowDataPacket[] = [];
  let rewardsSchemaReady = false;
  let ledgerError = false;
  try {
    result = await listLegacyMembers(async (sql, values) => {
      const [rows] = await getPool().execute<(RowDataPacket & Member)[]>(sql, values);
      return rows;
    }, q, page);
    try {
      const ids = result.members.map(member => member.id);
      if (ids.length) {
        const placeholders = ids.map(() => "?").join(",");
        const [rows] = await getPool().execute<LedgerRow[]>(`SELECT l.id,l.member_id,l.entry_type,l.source,l.source_reference,l.points_delta,l.note,l.created_at,m.name,m.lastname FROM crm_loyalty_points_ledger l INNER JOIN tb_member m ON m.id=l.member_id WHERE l.member_id IN (${placeholders}) ORDER BY l.id DESC LIMIT 100`, ids);
        recent = rows;
      } else {
        await getPool().execute("SELECT id FROM crm_loyalty_points_ledger LIMIT 0");
      }
      schemaReady = true;
    } catch { ledgerError = true; }
  } catch { /* fail closed; no demo member records */ }
  try {
    const [rows] = await getPool().execute<RowDataPacket[]>("SELECT r.id,r.request_code,r.reward_title,r.points_cost,r.status,r.created_at,r.member_id,r.ledger_entry_id,m.name,m.lastname FROM crm_loyalty_redemptions r INNER JOIN tb_member m ON m.id=r.member_id ORDER BY r.id DESC LIMIT 100");
    redemptions = rows; rewardsSchemaReady = true;
  } catch { /* rewards migration is opt-in and never applied by page load */ }
  const selectedMember = result?.members.find(member => member.id === requestedMember)?.id ?? (result?.members[0]?.id ?? 0);
  return <div className="mx-auto max-w-6xl space-y-5">
    <header><p className="text-xs font-bold tracking-[.18em] text-[#a36d10]">MEMBER LOYALTY</p><h1 className="mt-1 text-2xl font-bold text-[#172b3d]">สะสมและจัดการคะแนน</h1><p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">ลงรายการได้หลังตรวจสอบใบงานที่เสร็จ/ชำระแล้ว คำสั่งซื้อที่ชำระแล้ว หรือกิจกรรมที่อนุมัติ ระบบบันทึกเป็น ledger แบบเพิ่มรายการเท่านั้น พร้อมกันรายการซ้ำและยอดติดลบ</p></header>
    <div className="grid gap-3 sm:grid-cols-3"><div className="rounded-xl border border-slate-200 bg-white p-4"><p className="text-xs text-slate-500">เข้ารับบริการ</p><p className="mt-1 text-sm font-semibold">ลงคะแนนโดยอ้างอิงเลขใบงาน</p></div><div className="rounded-xl border border-slate-200 bg-white p-4"><p className="text-xs text-slate-500">ซื้อออนไลน์</p><p className="mt-1 text-sm font-semibold">ลงคะแนนโดยอ้างอิงเลขคำสั่งซื้อที่ชำระ</p></div><div className="rounded-xl border border-slate-200 bg-white p-4"><p className="text-xs text-slate-500">กิจกรรมและอื่น ๆ</p><p className="mt-1 text-sm font-semibold">ลงรายการพร้อมเหตุผลและเลขอ้างอิง</p></div></div>
    {!rewardsSchemaReady && <div role="status" className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm leading-6 text-amber-950"><strong>ยังอ่านระบบแลกรางวัลไม่ได้:</strong> ตรวจการเชื่อมต่อฐานข้อมูลและ schema; migration `web/migrations/005_loyalty_rewards.sql` เป็นตัวเลือกที่ต้องอนุมัติและติดตั้งเอง ไม่มีการสร้างตารางจากหน้านี้</div>}
    {rewardsSchemaReady && <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7"><div className="mb-4"><h2 className="font-bold text-[#172b3d]">คำขอแลกคะแนน</h2><p className="mt-1 text-xs leading-5 text-slate-500">ปฏิเสธคำขอจะคืนคะแนนด้วยรายการ reversal ใน ledger ภายใต้ transaction เดียวกัน การอนุมัติ/รับของไม่คืนคะแนน</p></div>{redemptions.length ? <div className="space-y-3">{redemptions.map(row => { const status=String(row.status); return <article key={String(row.id)} className="flex flex-wrap items-start justify-between gap-4 rounded-xl border border-slate-200 p-4"><div className="min-w-0"><p className="font-semibold text-[#172b3d]">{String(row.reward_title)} · {Number(row.points_cost).toLocaleString("th-TH")} คะแนน</p><p className="mt-1 text-xs text-slate-600">{String(row.request_code)} · #{String(row.member_id)} {[row.name,row.lastname].filter(Boolean).join(" ")}</p><p className="mt-1 text-xs text-slate-500">{new Date(row.created_at as string|number|Date).toLocaleString("th-TH",{timeZone:"Asia/Bangkok"})} · สถานะ: {({pending:"รอตรวจสอบ",approved:"อนุมัติแล้ว · รอรับรางวัล",rejected:"ปฏิเสธ · คืนคะแนนแล้ว",fulfilled:"รับรางวัลแล้ว"} as Record<string,string>)[status] ?? status}</p></div>{(status === "pending" || status === "approved") && <div className="flex flex-wrap items-end gap-2"><form action={updateRedemptionAction} className="flex flex-wrap items-end gap-2"><input type="hidden" name="redemptionId" value={String(row.id)}/><label className="text-xs text-slate-600">หมายเหตุ <input name="adminNote" maxLength={500} className="ml-1 w-40 rounded border px-2 py-1.5 text-xs"/></label>{status === "pending" ? <><button name="action" value="approve" className="rounded bg-emerald-700 px-3 py-2 text-xs font-semibold text-white">อนุมัติ</button><button name="action" value="reject" className="rounded border border-red-300 px-3 py-2 text-xs font-semibold text-red-700">ปฏิเสธและคืนแต้ม</button></> : <button name="action" value="fulfill" className="rounded bg-[#172b3d] px-3 py-2 text-xs font-semibold text-white">บันทึกรับรางวัลแล้ว</button>}</form></div>}</article>})}</div> : <p className="rounded-lg bg-slate-50 p-4 text-sm text-slate-600">ยังไม่มีคำขอแลกคะแนน</p>}</section>}
    {!schemaReady && <div role="status" className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm leading-6 text-amber-950"><strong>Ledger ยังไม่พร้อม:</strong> ต้องตรวจสอบและติดตั้ง `web/migrations/003_loyalty_points_ledger.sql` ด้วยแผน backup/rollback ก่อนใช้งาน ระบบไม่สร้างตารางอัตโนมัติ และไม่มีการเปลี่ยนฐานข้อมูลจากการเปิดหน้านี้.{ledgerError ? " ตาราง ledger ยังอ่านไม่ได้หรือการเชื่อมต่อฐานข้อมูลมีปัญหา." : ""}</div>}
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7"><h2 className="font-bold text-[#172b3d]">บันทึกรายการที่ตรวจสอบแล้ว</h2><p className="mb-4 mt-1 text-xs leading-5 text-slate-500">ยังไม่มีการคำนวณจากยอดเงินบาทอัตโนมัติ เพราะอัตราแต้ม/การคืนเงิน/วันหมดอายุยังรออนุมัติ ผู้ดูแลกรอกคะแนนตามหลักฐานที่ตรวจแล้ว</p>
      {!schemaReady ? <p className="rounded-lg bg-slate-50 p-4 text-sm text-slate-600">ปิดการบันทึกไว้จนกว่าจะติดตั้งและตรวจสอบ ledger</p> : result?.members.length ? <PointsEntryForm members={result.members} selectedId={selectedMember} /> : <p className="rounded-lg bg-slate-50 p-4 text-sm text-slate-600">ไม่พบสมาชิกในหน้าที่เลือก กรุณาตรวจการเชื่อมต่อฐาน Office</p>}
    </section>
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7"><div className="mb-4"><h2 className="font-bold text-[#172b3d]">ค้นหาและประวัติรายการ</h2><p className="mt-1 text-xs text-slate-500">แสดงสมาชิกจากฐาน Office และรายการ ledger ล่าสุดที่เกี่ยวข้องกับสมาชิกในผลค้นหา</p></div>
      <form className="mb-4 flex flex-wrap gap-2"><label className="sr-only" htmlFor="loyalty-search">ค้นหาสมาชิก</label><input id="loyalty-search" name="q" defaultValue={q} maxLength={100} placeholder="ค้นหาชื่อหรือเบอร์โทร" className="input max-w-sm"/><button className="rounded-lg bg-[#172b3d] px-4 py-2 text-sm font-semibold text-white">ค้นหา</button></form>
      {!result ? <p role="alert" className="rounded-lg bg-red-50 p-4 text-sm text-red-800">อ่านรายชื่อสมาชิกไม่ได้ กรุณาตรวจฐาน Office และสิทธิ์อ่านข้อมูล</p> : <>
        <div className="mb-4 flex flex-wrap gap-2">{result.members.map(member => <a key={member.id} href={`/loyalty?${new URLSearchParams({ ...(q ? { q } : {}), page: String(page), member: String(member.id) })}`} className={`rounded-full border px-3 py-1.5 text-xs ${selectedMember === member.id ? "border-[#172b3d] bg-[#172b3d] text-white" : "border-slate-200 bg-white text-slate-700"}`}>#{member.id} · {[member.name, member.lastname].filter(Boolean).join(" ") || "ไม่ระบุชื่อ"}</a>)}</div>
        {!schemaReady ? <p className="rounded-lg bg-slate-50 p-4 text-sm text-slate-600">ยังไม่สามารถอ่านประวัติคะแนนได้ก่อนติดตั้ง ledger</p> : recent.length ? <div className="overflow-x-auto"><table className="w-full min-w-[720px] text-left text-sm"><thead><tr className="border-b text-xs text-slate-500"><th className="py-3 pr-3">เวลา / สมาชิก</th><th className="py-3 pr-3">รายการ</th><th className="py-3 pr-3">ช่องทาง / อ้างอิง</th><th className="py-3 pr-3">หมายเหตุ</th><th className="py-3 pr-3 text-right">เปลี่ยนแปลง</th><th className="py-3">ย้อนรายการ</th></tr></thead><tbody>{recent.map(entry => {const delta=Number(entry.points_delta); return <tr key={entry.id} className="border-b border-slate-100 align-top"><td className="py-3 pr-3"><span className="block font-medium">#{entry.member_id} · {[entry.name,entry.lastname].filter(Boolean).join(" ")}</span><span className="text-xs text-slate-500">{new Date(entry.created_at).toLocaleString("th-TH",{timeZone:"Asia/Bangkok"})}</span></td><td className="py-3 pr-3">{typeLabel[entry.entry_type] ?? entry.entry_type}</td><td className="py-3 pr-3"><span className="block">{sourceLabel[entry.source] ?? entry.source}</span><span className="break-all text-xs text-slate-500">{entry.source_reference}</span></td><td className="max-w-48 whitespace-pre-wrap break-words py-3 pr-3 text-xs">{entry.note || "—"}</td><td className={`py-3 pr-3 text-right font-bold ${delta < 0 ? "text-red-700" : "text-emerald-700"}`}>{delta > 0 ? "+" : ""}{delta.toLocaleString("th-TH")}</td><td className="py-3">{["earn","redeem","opening"].includes(entry.entry_type) && <form action={reversePointsAction} className="flex max-w-48 gap-1"><input type="hidden" name="memberId" value={entry.member_id}/><input type="hidden" name="entryId" value={entry.id}/><label className="sr-only" htmlFor={`reason-${entry.id}`}>เหตุผลย้อนรายการ #{entry.id}</label><input id={`reason-${entry.id}`} name="reason" required maxLength={500} placeholder="ระบุเหตุผล" className="w-28 rounded border px-2 py-1 text-xs"/><button className="rounded border border-red-200 px-2 py-1 text-xs text-red-700">ย้อน</button></form>}</td></tr>})}</tbody></table></div> : <p className="rounded-lg bg-slate-50 p-4 text-sm text-slate-600">ยังไม่มีรายการคะแนนในผลค้นหานี้</p>}
        <nav aria-label="หน้าสมาชิก" className="mt-4 flex justify-between text-sm"><span>{page > 1 && <a href={`/loyalty?${new URLSearchParams({ ...(q ? { q } : {}), page: String(page - 1) })}`} className="text-[#805d13]">← ก่อนหน้า</a>}</span><span>หน้า {page}</span><span>{result.hasNext && page < 10000 && <a href={`/loyalty?${new URLSearchParams({ ...(q ? { q } : {}), page: String(page + 1) })}`} className="text-[#805d13]">ถัดไป →</a>}</span></nav>
      </>}
    </section>
  </div>;
}
