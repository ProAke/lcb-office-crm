"use client";
import { useState } from "react";

type Result = { ok?: boolean; message?: string; error?: string } | null;

async function post(body: Record<string, unknown>): Promise<Result> {
  try {
    const response = await fetch("/api/admin/channel", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = (await response.json().catch(() => ({}))) as Result;
    return data;
  } catch {
    return { error: "เรียกเซิร์ฟเวอร์ไม่สำเร็จ · ตรวจการเชื่อมต่อแล้วลองใหม่" };
  }
}

function LineWebhookForm() {
  const [state, setState] = useState<Result>(null);
  const [pending, setPending] = useState(false);
  return <div className="mt-3 space-y-2 border-t border-slate-200 pt-3">
    <p className="text-xs leading-relaxed text-slate-500">ตั้ง Webhook URL ของ LINE Messaging API ให้ชี้มาที่แอปนี้ แล้วทดสอบจากฝั่ง LINE โดยตรง (ใช้ token และ secret ที่บันทึกไว้ข้างบน)</p>
    <button
      type="button"
      disabled={pending}
      onClick={async () => { setPending(true); setState(await post({ action: "webhook" })); setPending(false); }}
      className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 disabled:opacity-50"
    >{pending ? "กำลังตั้งค่า…" : "ตั้ง Webhook + ทดสอบ"}</button>
    {state && <p role="status" className={state.ok ? "text-xs text-emerald-700" : "text-xs text-rose-700"}>{state.ok ? state.message : state.error}</p>}
  </div>;
}

export default function ChannelForm({ channel }: { channel: "line" | "facebook" }) {
  const [state, setState] = useState<Result>(null);
  const [pending, setPending] = useState(false);
  const [testing, setTesting] = useState(false);

  async function submit(formData: FormData) {
    setPending(true);
    const body: Record<string, unknown> = { action: "save", channel };
    for (const key of ["token", "secret", "pageId"]) {
      const value = formData.get(key);
      if (typeof value === "string") body[key] = value;
    }
    setState(await post(body));
    setPending(false);
  }

  return <details className="rounded-lg border border-slate-200 p-3">
    <summary className="cursor-pointer text-sm font-semibold text-slate-700">ตั้งค่า {channel === "line" ? "LINE" : "Facebook"}</summary>
    <form action={submit} className="mt-3 space-y-3">
      <input type="hidden" name="channel" value={channel} />
      <p className="text-xs leading-relaxed text-slate-500">ตั้งค่าเฉพาะในพื้นที่ที่จำกัด IP/VPN ผ่าน HTTPS ค่าเก็บในไฟล์ส่วนตัวบนเซิร์ฟเวอร์ หากตั้งค่า environment ไว้จะมีลำดับเหนือไฟล์ ไม่แสดงค่าเดิม — ช่องที่เว้นว่างจะคงค่าเดิมไว้</p>
      {channel === "facebook" && <label className="block text-xs">Facebook Page ID<input name="pageId" className="input mt-1" inputMode="numeric" autoComplete="off" /></label>}
      <label className="block text-xs">{channel === "line" ? "LINE Channel Access Token" : "Facebook Page Access Token"}<input name="token" type="password" className="input mt-1" autoComplete="new-password" maxLength={2048} /></label>
      {channel === "line" && <label className="block text-xs">LINE Channel Secret (สำหรับตรวจ webhook)<input name="secret" type="password" className="input mt-1" autoComplete="new-password" maxLength={512} /></label>}
      <button disabled={pending} className="rounded-lg bg-slate-900 px-3 py-2 text-xs font-semibold text-white disabled:opacity-50">{pending ? "กำลังบันทึก…" : "บันทึกค่า"}</button>
      <button
        type="button"
        disabled={testing}
        onClick={async () => { setTesting(true); setState(await post({ action: "test", channel })); setTesting(false); }}
        className="ml-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 disabled:opacity-50"
      >{testing ? "กำลังทดสอบ…" : "ทดสอบค่าที่บันทึกไว้"}</button>
      {state && <p role="status" className={state.ok ? "text-xs text-emerald-700" : "text-xs text-rose-700"}>{state.ok ? state.message : state.error}</p>}
    </form>
    {channel === "line" && <LineWebhookForm />}
  </details>;
}
