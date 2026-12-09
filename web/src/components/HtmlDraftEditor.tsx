"use client";

import { useState } from "react";
import { draftHtmlAction } from "@/app/(app)/publish/html-draft-action";

export default function HtmlDraftEditor({ kind }: {kind: "promotion" | "news"}) {
  const [html, setHtml] = useState("");
  const [instructions, setInstructions] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [consent, setConsent] = useState(false);
  async function generate() {
    if (!consent) { setError("กรุณายืนยันก่อนส่งข้อมูลให้ผู้ให้บริการ AI"); return; }
    if (html && !window.confirm("ร่าง AI จะแทนที่ HTML ปัจจุบัน ต้องการดำเนินการหรือไม่?")) return;
    setBusy(true); setError("");
    try {
      const result = await draftHtmlAction(`${kind === "promotion" ? "โปรโมชั่น" : "ข่าวสาร"}: ${instructions}`);
      if (result.error) setError(result.error); else if (result.html) setHtml(result.html);
    } catch { setError("สร้างร่างไม่สำเร็จ กรุณาลองใหม่"); }
    finally { setBusy(false); }
  }
  return <details className="card p-4">
    <summary className="cursor-pointer font-medium text-brand-700">แก้ HTML / ให้ AI ช่วยร่าง{kind === "promotion" ? "โปรโมชั่น" : "ข่าวสาร"}</summary>
    <div className="mt-3 space-y-3 text-sm">
      <p className="text-amber-800">พื้นที่ร่างชั่วคราว: ยังไม่เชื่อมบันทึกหรือแก้รายการ Office จริง ปิดหน้าแล้วข้อมูลจะหาย ตรวจข้อเท็จจริงและความปลอดภัย HTML ก่อนนำไปใช้</p>
      <label className="block">ข้อมูลสำหรับ AI (ไม่ใส่ข้อมูลส่วนบุคคลหรือรหัสผ่าน)<textarea className="input mt-1" value={instructions} maxLength={3980} onChange={e => setInstructions(e.target.value)} rows={3} /></label>
      <label className="flex gap-2"><input type="checkbox" checked={consent} onChange={e => setConsent(e.target.checked)} /> ยินยอมส่งข้อมูลข้างต้นไปยัง OpenAI เพื่อสร้างร่าง อาจมีค่าใช้จ่าย</label>
      <button type="button" disabled={busy || !instructions.trim()} onClick={generate} className="btn-primary disabled:opacity-50">{busy ? "กำลังสร้าง…" : "ให้ AI สร้างร่าง HTML"}</button>
      {error && <p role="alert" className="text-red-700">{error}</p>}
      <label className="block">แก้ไข HTML<textarea className="input mt-1 font-mono" value={html} onChange={e => setHtml(e.target.value)} rows={10} spellCheck={false} /></label>
      <p>ตัวอย่างแบบแยก sandbox ปิดสคริปต์และการโหลดภายนอก อาจแสดงต่างจากเว็บจริง</p>
      <iframe title="ตัวอย่าง HTML แบบปลอดภัย" sandbox="" className="h-64 w-full rounded border border-line bg-white" srcDoc={'<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; base-uri \'none\'; form-action \'none\'">' + html} />
      <p>คัดลอก HTML จากช่องด้านบนเพื่อนำไปตรวจและใช้ต่อ ไม่มีการเผยแพร่จากเครื่องมือนี้</p>
    </div>
  </details>;
}
