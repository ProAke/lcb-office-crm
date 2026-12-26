"use client";

import { useState } from "react";

type Reward = { id: number; title: string; description: string; points_cost: number };
type Redemption = { request_code: string; reward_title: string; points_cost: number; status: string; created_at: string | Date };
const statusName: Record<string, string> = { pending: "รอร้านตรวจสอบ", approved: "อนุมัติแล้ว · รอรับรางวัล", rejected: "ไม่อนุมัติ · คืนคะแนนแล้ว", fulfilled: "รับรางวัลแล้ว" };

export default function MemberRewards({ rewards, requests, enabled, memberLoggedIn, catalogReady }: { rewards: Reward[]; requests: Redemption[]; enabled: boolean; memberLoggedIn: boolean; catalogReady: boolean }) {
  const [working, setWorking] = useState<number | null>(null);
  const [message, setMessage] = useState("");
  async function requestReward(reward: Reward) {
    if (!enabled || !memberLoggedIn || working !== null) return;
    const confirmed = window.confirm(`ยืนยันส่งคำขอแลก “${reward.title}” ใช้ ${reward.points_cost.toLocaleString("th-TH")} คะแนน? คะแนนจะถูกพักไว้ระหว่างร้านตรวจสอบ และคืนหากร้านไม่อนุมัติ`);
    if (!confirmed) return;
    setWorking(reward.id); setMessage("");
    try {
      const response = await fetch("/api/member/rewards", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ rewardId: reward.id, idempotencyKey: window.crypto.randomUUID(), note: "" }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "ส่งคำขอไม่สำเร็จ");
      setMessage(`ส่งคำขอ ${data.requestCode} แล้ว หักคะแนนชั่วคราว ${Number(data.points).toLocaleString("th-TH")} คะแนน`);
      window.setTimeout(() => window.location.reload(), 900);
    } catch (error) { setMessage(error instanceof Error ? error.message : "ส่งคำขอไม่สำเร็จ กรุณาลองใหม่"); }
    finally { setWorking(null); }
  }

  return <div className="space-y-5">
    {!catalogReady && <p role="status" className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-950">ยังโหลดรายการของแลกไม่ได้ ให้ผู้ดูแลตรวจฐานข้อมูลและ migration rewards แล้วเพิ่มรายการจริงที่ร้านอนุมัติก่อนเปิดคำขอแลก</p>}
    {!enabled && catalogReady && <p role="status" className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-950">คำขอแลกคะแนนยังปิดอยู่ รอร้านตรวจ UAT และเปิดระบบก่อน</p>}
    {message && <p role="status" className="rounded-lg bg-slate-100 p-3 text-sm text-slate-800">{message}</p>}
    {rewards.length ? <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{rewards.map(reward => <article key={reward.id} className="flex flex-col rounded-xl border border-slate-200 bg-white p-5"><p className="text-xs font-bold tracking-[.15em] text-[#a16b0c]">TIREPOINT+ REWARD</p><h3 className="mt-2 text-lg font-bold text-[#172b3d]">{reward.title}</h3><p className="mt-2 flex-1 text-sm leading-6 text-slate-600">{reward.description || "สอบถามเงื่อนไขกับพนักงานก่อนแลก"}</p><div className="mt-4 flex items-center justify-between gap-3"><span className="font-bold text-[#a16b0c]">{reward.points_cost.toLocaleString("th-TH")} คะแนน</span><button type="button" disabled={!enabled || !memberLoggedIn || working !== null} onClick={() => void requestReward(reward)} className="min-h-10 rounded-lg bg-[#172b3d] px-4 py-2 text-xs font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50">{working === reward.id ? "กำลังส่ง…" : "ขอแลก"}</button></div></article>)}</div> : catalogReady ? <p className="rounded-xl border border-dashed border-slate-300 bg-white p-6 text-sm leading-6 text-slate-600">ยังไม่มีของแลกที่ร้านอนุมัติให้แสดง กรุณาตรวจสอบภายหลัง</p> : null}
    {!memberLoggedIn && <p className="text-sm text-slate-600">เข้าสู่ระบบด้วย LINE ที่เชื่อมกับสมาชิกเพื่อส่งคำขอแลกคะแนน</p>}
    {requests.length > 0 && <section><h3 className="font-bold text-[#172b3d]">คำขอแลกคะแนนของคุณ</h3><ul className="mt-3 divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white px-4">{requests.map(item => <li key={item.request_code} className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm"><span><strong>{item.reward_title}</strong> · {Number(item.points_cost).toLocaleString("th-TH")} คะแนน <span className="block text-xs text-slate-500">{item.request_code}</span></span><span className="rounded-full bg-slate-100 px-3 py-1 text-xs">{statusName[item.status] ?? item.status}</span></li>)}</ul></section>}
    <p className="text-xs leading-5 text-slate-500">กติกาต้นแบบที่รอยืนยัน: earn รายการละ 100–5,000 คะแนน โดยตีความยอดคงเหลือใหม่ไม่เกิน 5,000; redeem รายการละ 100–2,500 คะแนน กรุณายืนยันว่าการตีความเพดานและราคาเหมาะกับนโยบายร้านก่อนเปิดจริง</p>
  </div>;
}
