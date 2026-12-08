"use client";
import { useActionState, useEffect, useRef } from "react";
import { saveChannel, connectLineWebhook, type ChannelState } from "./channel-actions";
const initial: ChannelState = {};
function LineWebhookForm() {
  const [state, action, pending] = useActionState(connectLineWebhook, initial);
  return <form action={action} className="mt-3 space-y-2 border-t border-slate-200 pt-3">
    <p className="text-xs leading-relaxed text-slate-500">ตั้ง Webhook URL ของ LINE Messaging API ให้ชี้มาที่แอปนี้ แล้วทดสอบจากฝั่ง LINE โดยตรง (ใช้ token และ secret ที่บันทึกไว้ข้างบน)</p>
    <button disabled={pending} className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 disabled:opacity-50">{pending ? "กำลังตั้งค่า…" : "ตั้ง Webhook + ทดสอบ"}</button>
    {state.message && <p role="status" className={state.success ? "text-xs text-emerald-700" : "text-xs text-rose-700"}>{state.message}</p>}
  </form>;
}
export default function ChannelForm({channel}: {channel:"line" | "facebook"}) {
  const [state, action, pending] = useActionState(saveChannel, initial);
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => { if (state.success) ref.current?.reset(); }, [state]);
  return <details className="rounded-lg border border-slate-200 p-3"><summary className="cursor-pointer text-sm font-semibold text-slate-700">ตั้งค่า {channel === "line" ? "LINE" : "Facebook"}</summary><form ref={ref} action={action} className="mt-3 space-y-3">
    <input type="hidden" name="channel" value={channel} />
    <p className="text-xs leading-relaxed text-slate-500">ตั้งค่าเฉพาะในพื้นที่ที่จำกัด IP/VPN ผ่าน HTTPS ค่าเก็บในไฟล์ส่วนตัวบนเซิร์ฟเวอร์ หากตั้งค่า environment ไว้จะมีลำดับเหนือไฟล์ ไม่แสดงค่าเดิม — ช่องที่เว้นว่างจะคงค่าเดิมไว้</p>
    {channel === "facebook" && <label className="block text-xs">Facebook Page ID<input name="pageId" className="input mt-1" inputMode="numeric" required autoComplete="off" /></label>}
    <label className="block text-xs">{channel === "line" ? "LINE Channel Access Token" : "Facebook Page Access Token"}<input name="token" type="password" className="input mt-1" autoComplete="new-password" maxLength={2048} /></label>
    {channel === "line" && <label className="block text-xs">LINE Channel Secret (สำหรับตรวจ webhook)<input name="secret" type="password" className="input mt-1" autoComplete="new-password" maxLength={512} /></label>}
    <button disabled={pending} className="rounded-lg bg-slate-900 px-3 py-2 text-xs font-semibold text-white disabled:opacity-50">{pending ? "กำลังบันทึก…" : "บันทึกค่า"}</button>
    {state.message && <p role="status" className="text-xs text-slate-600">{state.message}</p>}
  </form>{channel === "line" && <LineWebhookForm />}</details>;
}
