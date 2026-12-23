"use client";

import { useActionState } from "react";
import { recordPointsAction } from "./actions";
import type { Member } from "@/lib/legacy-members";

export default function PointsEntryForm({ members, selectedId }: { members: Member[]; selectedId: number }) {
  const [state, action, pending] = useActionState(recordPointsAction, {});
  return <form action={action} className="grid gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:grid-cols-2">
    <label className="text-sm font-medium">สมาชิก<select name="memberId" className="input mt-1" required defaultValue={selectedId || ""}><option value="" disabled>เลือกสมาชิก</option>{members.map(member => <option key={member.id} value={member.id}>#{member.id} · {[member.name, member.lastname].filter(Boolean).join(" ") || "ไม่ระบุชื่อ"} · {member.phone || "ไม่ระบุเบอร์"}</option>)}</select></label>
    <label className="text-sm font-medium">รายการ<select name="type" className="input mt-1" defaultValue="earn"><option value="earn">เพิ่มคะแนน</option><option value="redeem">ใช้/แลกคะแนน</option></select></label>
    <label className="text-sm font-medium">ช่องทาง/ที่มา<select name="source" className="input mt-1" defaultValue="service"><option value="service">เข้ารับบริการ</option><option value="online_order">คำสั่งซื้อออนไลน์</option><option value="other">กิจกรรม/อื่น ๆ</option><option value="manual">รายการปรับโดยผู้ดูแล</option></select></label>
    <label className="text-sm font-medium">จำนวนคะแนน<input name="points" className="input mt-1" type="number" min="1" max="1000000000" step="1" required inputMode="numeric" /></label>
    <label className="text-sm font-medium sm:col-span-2">เลขอ้างอิงที่ไม่ซ้ำ *<input name="reference" className="input mt-1" maxLength={160} minLength={2} required placeholder="เช่น เลขใบงาน / เลขคำสั่งซื้อ / เลขกิจกรรม" /><span className="mt-1 block text-xs font-normal text-slate-500">เลขอ้างอิงเดียวกันในช่องทางและประเภทรายการเดียวกันบันทึกซ้ำไม่ได้</span></label>
    <label className="text-sm font-medium sm:col-span-2">หมายเหตุ<input name="note" className="input mt-1" maxLength={500} placeholder="เหตุผลหรือรายละเอียดสำหรับตรวจสอบย้อนหลัง" /></label>
    {state.error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800 sm:col-span-2">{state.error}</p>}
    {state.success && <p role="status" className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800 sm:col-span-2">{state.success}</p>}
    <button type="submit" disabled={pending || members.length === 0} className="min-h-11 rounded-lg bg-[#172b3d] px-5 py-2 text-sm font-semibold text-white disabled:opacity-50 sm:col-span-2 sm:justify-self-start">{pending ? "กำลังบันทึก…" : "บันทึกรายการคะแนน"}</button>
  </form>;
}
