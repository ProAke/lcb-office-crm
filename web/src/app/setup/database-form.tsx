"use client";
import { useState } from "react";

type Result = { ok?: boolean; message?: string; error?: string; counts?: { members: number; bookings: number; active_promotions: number } };
export default function DatabaseForm({ onConnected }: { onConnected?: () => void }) {
  const [result, setResult] = useState<Result | null>(null);
  const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); if (busy) return;
    const form = new FormData(e.currentTarget); setBusy(true); setResult(null);
    try {
      const r = await fetch("/api/setup/database", { method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({code:form.get("code"),user:form.get("user"),password:form.get("password"),database:form.get("database")}) });
      const data: Result = await r.json(); setResult(data);
      if (data.ok) { (e.target as HTMLFormElement).reset(); onConnected?.(); }
    } catch { setResult({message:"เชื่อมต่อเว็บไม่สำเร็จ กรุณาลองใหม่"}); }
    finally { setBusy(false); }
  }
  return <form onSubmit={submit} className="mt-4 space-y-3 rounded-lg border border-slate-200 bg-white p-4">
    <p className="text-sm text-slate-600">เชื่อม MySQL บนเซิร์ฟเวอร์เดียวกัน (localhost:3306) ด้วยบัญชีสิทธิ์อ่านเท่านั้น ระบบจะตรวจการเชื่อมต่อก่อนบันทึก ไม่เปลี่ยนตารางหรือข้อมูล และยังไม่ยืนยัน schema</p>
    <label className="block text-sm">รหัสตั้งค่าครั้งเดียว<input name="code" type="password" autoComplete="off" className="input mt-1" required /></label>
    <label className="block text-sm">ชื่อฐานข้อมูล<input name="database" autoComplete="off" maxLength={64} className="input mt-1" required /></label>
    <label className="block text-sm">ชื่อผู้ใช้ฐานข้อมูล<input name="user" autoComplete="off" maxLength={80} className="input mt-1" required /></label>
    <label className="block text-sm">รหัสผ่านฐานข้อมูล<input name="password" type="password" autoComplete="new-password" maxLength={256} className="input mt-1" required /></label>
    <button disabled={busy} className="btn-primary">{busy ? "กำลังตรวจสอบ…" : "ตรวจและบันทึกการเชื่อมต่อ"}</button>
    {result && <div role="status" className="rounded-lg bg-slate-100 p-3 text-sm"><p>{result.message || result.error}</p>{result.counts && <p className="mt-2">สมาชิก {result.counts.members} · คิวจองทั้งหมด {result.counts.bookings} · โปรโมชั่น active {result.counts.active_promotions}<br />เทียบกับ phpMyAdmin ณ เวลาเดียวกัน ตัวเลขอาจเปลี่ยนหากมีการใช้งานระบบเดิม</p>}</div>}
  </form>;
}
