"use client";
import { useActionState, useEffect, useRef } from "react";
import { saveChannel, type ChannelState } from "./channel-actions";
const initial: ChannelState = {};
export default function ChannelForm({channel, pageId}: {channel:"line" | "facebook"; pageId?: string}) {
  const [state, action, pending] = useActionState(saveChannel, initial);
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => { if (state.success) ref.current?.reset(); }, [state]);
  return <details className="rounded-lg border border-slate-200 p-3"><summary className="cursor-pointer text-sm font-semibold text-slate-700">ตั้งค่า {channel === "line" ? "LINE" : "Facebook"}</summary><form ref={ref} action={action} className="mt-3 space-y-3">
    <input type="hidden" name="channel" value={channel} />
    <p className="text-xs leading-relaxed text-slate-500">ตั้งค่าเฉพาะในพื้นที่ที่จำกัด IP/VPN ผ่าน HTTPS ค่าเก็บในไฟล์ส่วนตัวบนเซิร์ฟเวอร์ หากตั้งค่า environment ไว้จะมีลำดับเหนือไฟล์ ไม่แสดงค่าเดิม</p>
    {channel === "facebook" && <label className="block text-xs">Facebook Page ID<input name="pageId" defaultValue={pageId} className="input mt-1" inputMode="numeric" required autoComplete="off" /></label>}
    <label className="block text-xs">{channel === "line" ? "LINE Channel Access Token" : "Facebook Page Access Token"}<input name="token" type="password" className="input mt-1" required autoComplete="new-password" maxLength={2048} /></label>
    {channel === "line" && <label className="block text-xs">LINE Channel Secret (สำหรับตรวจ webhook; ใส่ใหม่ทุกครั้งที่บันทึก)<input name="secret" type="password" className="input mt-1" autoComplete="new-password" maxLength={512} /></label>}
    <button disabled={pending} className="rounded-lg bg-slate-900 px-3 py-2 text-xs font-semibold text-white disabled:opacity-50">{pending ? "กำลังบันทึก…" : "บันทึกค่า"}</button>
    {state.message && <p role="status" className="text-xs text-slate-600">{state.message}</p>}
  </form></details>;
}
