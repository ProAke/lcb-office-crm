"use client";
import { useActionState } from "react";
import { checkConnection, type CheckState } from "./actions";
const initial: CheckState = {};
export default function ConnectionCheck({ channel, configured = false }: { channel: "line" | "facebook" | "database"; configured?: boolean }) {
  const [state, action, pending] = useActionState(checkConnection, initial);
  const status = pending ? "กำลังทดสอบ…" : state.status === "success" ? "อ่านยอดสำเร็จ ณ เวลาทดสอบ" : state.status === "failed" ? "ทดสอบไม่สำเร็จ" : state.status === "unconfigured" || !configured ? "ยังไม่ได้ตั้งค่า" : "มีค่า · ยังไม่ทดสอบในหน้านี้";
  return <form action={action} className="space-y-2"><input type="hidden" name="channel" value={channel} />{channel === "database" && <p role="status" className={`w-fit rounded-full px-2.5 py-1 text-[11px] font-medium ${!pending && state.status === "success" ? "bg-emerald-50 text-emerald-700" : !pending && state.status === "failed" ? "bg-red-50 text-red-700" : "bg-slate-100 text-slate-600"}`}>{status}</p>}<button type="submit" disabled={pending} className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50">{pending ? "กำลังทดสอบ…" : "ทดสอบการเชื่อมต่อ"}</button>{!pending && state.message && <p role="status" className="text-xs leading-relaxed text-slate-600">{state.message}</p>}{channel === "database" && <p className="text-[11px] text-slate-500">สถานะนี้เป็นผลตรวจในหน้านี้เท่านั้น เมื่อโหลดหน้าใหม่ต้องทดสอบอีกครั้ง</p>}</form>;
}
