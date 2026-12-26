import Link from "next/link";
import PublicPageHero from "@/components/PublicPageHero";
import MemberRewards from "@/components/MemberRewards";
import { cookies } from "next/headers";
import { jwtVerify } from "jose";
import type { RowDataPacket } from "mysql2";
import { getPool } from "@/lib/db";
import { MEMBER_BY_LINE_QUERY, MEMBER_COOKIE, loginConfig } from "@/lib/line/member-login";

export const dynamic = "force-dynamic";
export const metadata = { title: "สมาชิก TirePoint+" };

type MemberPageProps = { searchParams: Promise<{ result?: string }> };

function displayPoints(value: unknown) {
  if (value == null || value === "") return "—";
  const points = Number(value);
  return Number.isFinite(points) && points >= 0 ? points.toLocaleString("th-TH") : "—";
}

export default async function MemberPage({ searchParams }: MemberPageProps) {
  const config = loginConfig();
  const result = (await searchParams).result;
  let member: RowDataPacket | null = null;
  let error = false;
  if (config) {
    const token = (await cookies()).get(MEMBER_COOKIE)?.value;
    if (token) try {
      const { payload } = await jwtVerify(token, new TextEncoder().encode(config.sessionSecret), { algorithms: ["HS256"] });
      if (typeof payload.lineSub === "string" && /^U[0-9a-f]{32}$/.test(payload.lineSub) && /^\d+$/.test(payload.sub || "")) {
        const [rows] = await getPool().execute<RowDataPacket[]>(MEMBER_BY_LINE_QUERY, [payload.lineSub]);
        if (rows.length === 1 && String(rows[0].id) === payload.sub) member = rows[0];
      }
    } catch { error = true; }
  }
  let ledger: { balance: number; entries: RowDataPacket[] } | null = null;
  let ledgerReady = false;
  if (member) {
    try {
      const memberId = Number(member.id);
      const [balanceRows] = await getPool().execute<RowDataPacket[]>("SELECT COALESCE(SUM(points_delta),0) AS balance FROM crm_loyalty_points_ledger WHERE member_id = ?", [memberId]);
      const [entries] = await getPool().execute<RowDataPacket[]>("SELECT id,entry_type,source,source_reference,points_delta,note,created_at FROM crm_loyalty_points_ledger WHERE member_id = ? ORDER BY id DESC LIMIT 50", [memberId]);
      const balance = Number(balanceRows[0]?.balance ?? 0);
      if (Number.isSafeInteger(balance) && balance >= 0) { ledger = { balance, entries }; ledgerReady = true; }
    } catch { /* no DDL or demo fallback: keep the legacy read-only display until migration is installed */ }
  }
  let rewards: RowDataPacket[] = [];
  let redemptionRequests: RowDataPacket[] = [];
  let rewardsReady = false;
  try {
    const [catalog] = await getPool().execute<RowDataPacket[]>("SELECT id,title,description,points_cost FROM crm_loyalty_rewards WHERE active=1 ORDER BY points_cost ASC,id ASC LIMIT 50");
    rewards = catalog; rewardsReady = true;
    if (member) {
      const [requests] = await getPool().execute<RowDataPacket[]>("SELECT request_code,reward_title,points_cost,status,created_at FROM crm_loyalty_redemptions WHERE member_id=? ORDER BY id DESC LIMIT 10", [Number(member.id)]);
      redemptionRequests = requests;
    }
  } catch { /* Rewards are unavailable until the owner-approved rewards migration is applied. */ }
  const loginHref = "/api/member/line/start";
  const sourceNames: Record<string,string> = { legacy: "ยอดตั้งต้นเดิม", service: "เข้ารับบริการ", online_order: "ซื้อออนไลน์", other: "กิจกรรม/อื่น ๆ", manual: "ปรับโดยผู้ดูแล" };
  const typeNames: Record<string,string> = { opening: "ยอดตั้งต้น", earn: "ได้รับคะแนน", redeem: "ใช้/แลกคะแนน", reversal: "ปรับย้อนรายการ" };

  return <>
    <PublicPageHero eyebrow="LCB MEMBER · TIREPOINT+" title="สมาชิกและสะสมคะแนน" description="เข้าสู่ระบบด้วย LINE เพื่อดูบัญชีสมาชิก คะแนน และประวัติที่เชื่อมกับทางร้าน" image="people">
      <a href="#register" className="inline-flex min-h-11 items-center justify-center rounded-lg border border-white/50 px-5 py-3 text-sm font-semibold text-white hover:bg-white/10">ลงทะเบียน</a>
      <a href="#member-account" className="inline-flex min-h-11 items-center justify-center rounded-lg bg-[#f6bf53] px-5 py-3 text-sm font-bold text-[#142638]">หน้าสมาชิก</a>
    </PublicPageHero>
    <main className="mx-auto max-w-6xl px-5 py-8 sm:py-12">
    {(result === "ok" && member) && <p role="status" className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">เข้าสู่ระบบ LINE สำเร็จ แสดงข้อมูลสมาชิกที่เชื่อมบัญชีไว้แล้ว</p>}
    {result === "unlinked" && <p role="status" className="mb-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-900">LINE นี้ยังไม่พบการเชื่อมกับสมาชิกเดิม จึงยังไม่แสดงหรือผูกข้อมูลด้วยชื่อ/เบอร์โทรอัตโนมัติ การสมัครสมาชิกออนไลน์จะเปิดหลังร้านยืนยันขั้นตอนยืนยันตัวตนและกติกาสมาชิก</p>}
    {(result === "failed" || error) && <p role="alert" className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">ไม่สามารถเข้าสู่ระบบหรืออ่านข้อมูลสมาชิกได้ กรุณาลองใหม่ภายหลัง หรือติดต่อร้าน</p>}

    <div className="grid items-stretch gap-5 lg:grid-cols-2">
      <section id="register" className="scroll-mt-24 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-emerald-50 font-bold text-emerald-700">01</span><div><p className="text-xs font-bold tracking-widest text-emerald-700">REGISTER</p><h2 className="text-xl font-bold text-[#172b3d]">ลงทะเบียนสมาชิก</h2></div></div>
        <p className="mt-4 text-sm leading-7 text-slate-600">การสมัครจะเริ่มจากยืนยันบัญชี LINE แล้วจึงกรอกข้อมูลและให้ร้านตรวจสอบ เพื่อป้องกันบัญชีซ้ำหรือผูกข้อมูลผิดคน</p>
        <ol className="mt-5 space-y-3 text-sm text-slate-700">
          <li className="flex gap-3"><span className="font-bold text-[#a36d10]">1.</span><span>ยืนยันตัวตนด้วย LINE</span></li>
          <li className="flex gap-3"><span className="font-bold text-[#a36d10]">2.</span><span>กรอกข้อมูลสมาชิกที่จำเป็นและตรวจความถูกต้อง</span></li>
          <li className="flex gap-3"><span className="font-bold text-[#a36d10]">3.</span><span>อ่านเงื่อนไขและความเป็นส่วนตัวก่อนส่งคำขอ</span></li>
        </ol>
        {config ? <a href={loginHref} className="mt-6 inline-flex min-h-12 w-full items-center justify-center rounded-lg bg-[#06a94d] px-5 py-3 text-sm font-bold text-white hover:bg-[#058c40] sm:w-auto">ยืนยันบัญชี LINE / ตรวจสอบสมาชิก</a> : <p className="mt-6 rounded-lg bg-amber-50 p-3 text-sm leading-6 text-amber-900">ระบบลงทะเบียนยังไม่พร้อมใช้งาน กรุณาติดต่อร้าน ขณะนี้ยังไม่ได้เปิดแบบฟอร์มบันทึกสมาชิกจริง</p>}
        <div className="mt-5 rounded-lg bg-slate-50 p-3 text-xs leading-6 text-slate-600">หมายเหตุ: LINE Login ในขณะนี้ใช้ตรวจบัญชีสมาชิกที่เชื่อมไว้แล้วเท่านั้น ยังไม่สร้างสมาชิกใหม่หรือเชื่อมบัญชีด้วยเบอร์โทรอัตโนมัติ ร้านต้องอนุมัติกระบวนการสมัครและเอกสารนโยบายก่อนเปิดรับสมัคร</div>
        <div className="mt-4 flex gap-4 text-xs"><Link href="/privacy" className="text-[#87600f] underline">นโยบายความเป็นส่วนตัว</Link><Link href="/terms" className="text-[#87600f] underline">เงื่อนไขการใช้บริการ</Link></div>
      </section>

      <section id="member-account" className="scroll-mt-24 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-amber-50 font-bold text-amber-700">02</span><div><p className="text-xs font-bold tracking-widest text-[#a36d10]">MEMBER AREA</p><h2 className="text-xl font-bold text-[#172b3d]">หน้าสมาชิก</h2></div></div>
        {member ? <>
          <div className="mt-5 rounded-xl bg-[#172b3d] p-5 text-white"><p className="text-xs text-slate-300">สมาชิก</p><p className="mt-1 break-words text-lg font-semibold">{String(member.name ?? "")} {String(member.lastname ?? "")}</p><p className="mt-5 text-xs text-slate-300">{ledgerReady ? "คะแนนคงเหลือในบัญชี ledger" : "คะแนนปัจจุบันจากระบบสมาชิกเดิม"}</p><p className="mt-1 text-3xl font-bold text-[#f6bf53]">{displayPoints(ledgerReady ? ledger?.balance : member.points)} <span className="text-sm font-normal">คะแนน</span></p>{!ledgerReady && <p className="mt-2 text-xs leading-5 text-amber-100">แสดงยอดจากฐานเดิม · ประวัติ ledger จะเปิดเมื่อผู้ดูแลติดตั้ง schema ที่อนุมัติ</p>}</div>
          {ledgerReady && <div className="mt-5"><h3 className="font-semibold text-[#172b3d]">ประวัติคะแนนล่าสุด</h3>{ledger?.entries.length ? <ol className="mt-3 divide-y divide-slate-100">{ledger.entries.map(entry => {const delta=Number(entry.points_delta);return <li key={String(entry.id)} className="flex items-start justify-between gap-4 py-3"><div className="min-w-0"><p className="text-sm font-medium">{typeNames[String(entry.entry_type)] ?? "รายการคะแนน"} · {sourceNames[String(entry.source)] ?? String(entry.source)}</p><p className="mt-1 break-words text-xs text-slate-500">{String(entry.note || entry.source_reference)} · {new Date(entry.created_at as string | number | Date).toLocaleDateString("th-TH",{timeZone:"Asia/Bangkok"})}</p></div><span className={`shrink-0 text-sm font-bold ${delta < 0 ? "text-red-700" : "text-emerald-700"}`}>{delta > 0 ? "+" : ""}{delta.toLocaleString("th-TH")}</span></li>})}</ol> : <p className="mt-2 rounded-lg bg-slate-50 p-3 text-sm text-slate-600">ยังไม่มีรายการคะแนน</p>}</div>}
          <form action="/api/member/line/logout" method="post" className="mt-4"><button className="min-h-11 rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50" type="submit">ออกจากระบบสมาชิก</button></form>
        </> : <div className="mt-5 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-5">
          <p className="font-semibold text-slate-800">เข้าสู่ระบบเพื่อดูยอดคะแนนจริง</p>
          <p className="mt-2 text-sm leading-6 text-slate-600">ยอดคงเหลือจะแสดงเมื่อยืนยัน LINE และพบสมาชิกที่เชื่อมไว้แล้วเท่านั้น ไม่มีการใช้แต้มตัวอย่างแทนข้อมูลจริง</p>
          {config && <a href={loginHref} className="mt-4 inline-flex min-h-11 items-center justify-center rounded-lg border border-[#06a94d] px-4 py-2 text-sm font-semibold text-[#06783b] hover:bg-emerald-50">เข้าสู่ระบบด้วย LINE</a>}
        </div>}
      </section>
    </div>

    <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7"><div className="mb-5 flex flex-wrap items-end justify-between gap-3"><div><p className="text-xs font-bold tracking-[.2em] text-[#a36d10]">SHOP &amp; TIREPOINT+</p><h2 className="mt-1 text-xl font-bold text-[#172b3d]">ซื้อออนไลน์และใช้คะแนนแลกรางวัล</h2><p className="mt-2 text-sm text-slate-600">เลือกสินค้าเข้าตะกร้าได้ คะแนนแลกได้ในบัญชีสมาชิกที่ยืนยัน LINE แล้ว</p></div><Link href="/shop" className="inline-flex min-h-11 items-center justify-center rounded-lg bg-[#172b3d] px-5 py-3 text-sm font-semibold text-white">ไปเลือกซื้อสินค้า →</Link></div><MemberRewards rewards={rewards as Array<{id:number;title:string;description:string;points_cost:number}>} requests={redemptionRequests as Array<{request_code:string;reward_title:string;points_cost:number;status:string;created_at:string|Date}>} catalogReady={rewardsReady} enabled={process.env.LOYALTY_REDEMPTIONS_ENABLED === "true"} memberLoggedIn={!!member} /></section>

    <section className="mt-8 grid gap-4 sm:grid-cols-3"><article className="rounded-xl border border-slate-200 bg-slate-50 p-5"><p className="text-xs font-bold tracking-wider text-[#a16b0c]">คะแนนสะสม</p><h2 className="mt-2 text-lg font-bold">100–5,000 คะแนน</h2><p className="mt-2 text-sm leading-6 text-slate-600">รายการเพิ่มคะแนนเริ่มที่ 100 คะแนน ยอดสะสมใหม่สูงสุด 5,000 คะแนน</p></article><article className="rounded-xl border border-slate-200 bg-slate-50 p-5"><p className="text-xs font-bold tracking-wider text-[#a16b0c]">แลกรางวัล</p><h2 className="mt-2 text-lg font-bold">100–2,500 คะแนน</h2><p className="mt-2 text-sm leading-6 text-slate-600">แต่ละรางวัลต้องกำหนดราคาในช่วงนี้ และให้ร้านอนุมัติรายการจริงก่อนแสดง</p></article><article className="rounded-xl border border-slate-200 bg-slate-50 p-5"><p className="text-xs font-bold tracking-wider text-[#a16b0c]">ซื้อและรับบริการ</p><h2 className="mt-2 text-lg font-bold">เชื่อมด้วยเลขอ้างอิง</h2><p className="mt-2 text-sm leading-6 text-slate-600">คะแนนจากการซื้อหรือใบงานลงหลังตรวจสอบและชำระแล้ว ยังไม่คำนวณจากเงินบาทอัตโนมัติ</p></article></section>

    <aside className="mt-8 rounded-xl border border-amber-200 bg-amber-50 p-5 text-sm leading-7 text-amber-950">
      <h2 className="font-bold">ก่อนเปิดสมัครและสะสมคะแนนจริง</h2>
      <p className="mt-1">ร้านต้องยืนยันวิธีสมัคร/ตรวจสอบตัวตน อัตราสะสม วันหมดอายุ วิธีคืนหรือปรับแต้ม ของรางวัล และนโยบายข้อมูลส่วนบุคคลก่อน ระบบนี้ไม่แสดงกติกาหรือตัวเลขที่ยังไม่ได้รับอนุมัติ</p>
    </aside>
    </main>
  </>;
}
