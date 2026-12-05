"use client";
import { useActionState, useEffect, useRef } from "react";
import { configureDatabaseAction } from "./database-actions";
export default function DatabaseForm({ configured }: { configured: boolean }) {
  const [state, action, pending] = useActionState(configureDatabaseAction, null);
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => { if (state?.saved) ref.current?.reset(); }, [state]);
  if (configured) return <p className="rounded-lg bg-[#efedfd] p-3 text-xs text-[#454a75]">มีการตั้งค่าฐานข้อมูลแล้ว เพื่อป้องกันระบบเดิมเสียหาย ฟอร์มนี้ไม่เขียนทับค่าปัจจุบัน ใช้ปุ่มทดสอบด้านล่าง</p>;
  return <form ref={ref} action={action} className="space-y-3 rounded-lg border border-slate-200 p-3">
    <p className="text-xs leading-relaxed text-slate-600">สำหรับ MySQL บนเครื่องเดียวกับเว็บ (localhost:3306) เท่านั้น · ใช้ HTTPS และจำกัด IP/VPN ค่าเก็บในไฟล์ส่วนตัวบนเซิร์ฟเวอร์ และจะไม่แสดงรหัสผ่านเดิม</p>
    <label className="block text-xs">ชื่อฐานข้อมูล<input name="database" required maxLength={64} autoComplete="off" className="input mt-1" /></label>
    <label className="block text-xs">ชื่อผู้ใช้ MySQL<input name="user" required maxLength={80} autoComplete="off" className="input mt-1" /></label>
    <label className="block text-xs">รหัสผ่าน MySQL<input name="password" type="password" required autoComplete="new-password" maxLength={256} className="input mt-1" /></label>
    <div className="flex flex-wrap gap-2"><button name="operation" value="test" disabled={pending} className="rounded-lg border border-[#8e7cf3] px-3 py-2 text-xs font-semibold text-[#6c5ce7] disabled:opacity-50">{pending ? "กำลังตรวจ…" : "ทดสอบข้อมูลในฟอร์ม"}</button><button name="operation" value="save" disabled={pending} className="rounded-lg bg-[#6c5ce7] px-3 py-2 text-xs font-semibold text-white disabled:opacity-50">ทดสอบและบันทึก</button></div>
    {state && <div role="status" className={`rounded-lg p-3 text-xs leading-relaxed ${state.ok ? "bg-emerald-50 text-emerald-800" : "bg-amber-50 text-amber-900"}`}><p>{state.message}</p>{state.counts && <p className="mt-1">สมาชิก {state.counts.members} · คิวจอง {state.counts.bookings} · โปรโมชั่น active {state.counts.activePromotions}</p>}{state.issues && <ul className="mt-2 list-disc pl-4">{state.issues.map(issue => <li key={issue}>{issue}</li>)}</ul>}<p className="mt-2">การทดสอบนี้ไม่เปลี่ยนข้อมูล ไม่ยืนยันว่ารายการ CRM ทั้งหมดใช้ฐานจริง</p></div>}
  </form>;
}
