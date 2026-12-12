/* eslint-disable @next/next/no-img-element -- Local membership hero. */
import { cookies } from "next/headers";
import { jwtVerify } from "jose";
import type { RowDataPacket } from "mysql2";
import { getPool } from "@/lib/db";
import { MEMBER_BY_LINE_QUERY, MEMBER_COOKIE, loginConfig } from "@/lib/line/member-login";

export const dynamic = "force-dynamic";
export const metadata = { title: "สมาชิก LINE" };
export default async function MemberPage({ searchParams }: { searchParams: Promise<{ result?: string }> }) {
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
  return <div className="mx-auto max-w-6xl px-5 py-9 sm:py-14"><div className="mb-9 overflow-hidden rounded-2xl bg-[#172b3d]"><img src="/images/member-benefits.png" alt="บริการดูแลรถสำหรับสมาชิก" className="aspect-[16/7] w-full object-cover" /></div><div className="grid items-start gap-7 md:grid-cols-[1fr_1.2fr]"><header><p className="text-xs font-bold tracking-[.2em] text-[#a36d10]">LCB MEMBER</p><h1 className="mt-2 text-3xl font-bold text-[#172b3d] sm:text-4xl">สมาชิกของเรา</h1><p className="mt-4 max-w-md text-sm leading-7 text-slate-600">ดูข้อมูลสมาชิกและคะแนนของคุณได้สะดวก ผ่านบัญชี LINE ที่เชื่อมไว้กับทางร้าน</p></header><section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"><p className="text-xs font-bold tracking-[.16em] text-[#a36d10]">MEMBER ACCOUNT</p><h2 className="mt-2 text-xl font-bold">ข้อมูลสมาชิก</h2>
    {!config && <p className="mt-5 text-sm leading-7 text-slate-600">ยังไม่สามารถเข้าสู่ระบบสมาชิกได้ กรุณาติดต่อร้าน</p>}
    {config && !member && <div className="mt-5"><p className="text-sm leading-7 text-slate-600">เข้าสู่ระบบด้วย LINE เพื่อดูข้อมูลสมาชิกที่เชื่อม LINE ไว้แล้ว</p><a className="mt-5 inline-flex w-full items-center justify-center rounded-lg bg-[#06a94d] px-5 py-3 text-sm font-semibold text-white sm:w-auto" href="/api/member/line/start">เข้าสู่ระบบด้วย LINE</a></div>}
    {result === "unlinked" && <p role="status" className="mt-4 text-sm text-amber-800">ไม่พบบัญชีสมาชิกที่เชื่อม LINE นี้ กรุณาติดต่อร้านเพื่อยืนยันตัวตน</p>}
    {(result === "failed" || error) && <p role="alert" className="mt-4 text-sm text-red-700">ไม่สามารถเข้าสู่ระบบหรืออ่านข้อมูลได้ กรุณาลองใหม่หรือติดต่อร้าน</p>}
    {member && <div className="mt-6 space-y-5"><div className="rounded-xl bg-[#172b3d] p-5 text-white"><p className="text-xs text-slate-300">ชื่อสมาชิก</p><p className="mt-1 break-words text-lg font-semibold">{String(member.name ?? "")} {String(member.lastname ?? "")}</p><p className="mt-6 text-xs text-slate-300">คะแนนปัจจุบัน</p><p className="mt-1 text-3xl font-bold text-[#f6bf53]">{member.points == null ? "—" : String(member.points)} <span className="text-sm font-normal">คะแนน</span></p></div><form action="/api/member/line/logout" method="post"><button className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium" type="submit">ออกจากระบบสมาชิก</button></form></div>}
  </section></div></div>;
}
