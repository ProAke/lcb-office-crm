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
  return <div className="mt-6 space-y-4 text-sm leading-7"><h1 className="text-2xl font-semibold">ข้อมูลสมาชิก</h1>
    {!config && <p>LINE Login ยังไม่ได้ตั้งค่า กรุณาติดต่อร้าน</p>}
    {config && !member && <><p>เข้าสู่ระบบด้วย LINE เพื่อดูข้อมูลสมาชิกที่เชื่อม LINE ไว้แล้ว</p><a className="inline-block rounded-lg bg-green-700 px-4 py-2 font-semibold text-white" href="/api/member/line/start">เข้าสู่ระบบด้วย LINE</a></>}
    {result === "unlinked" && <p>ไม่พบบัญชีสมาชิกที่เชื่อม LINE นี้ กรุณาติดต่อร้านเพื่อยืนยันตัวตน</p>}
    {(result === "failed" || error) && <p>ไม่สามารถเข้าสู่ระบบหรืออ่านข้อมูลได้ กรุณาลองใหม่หรือติดต่อร้าน</p>}
    {member && <><p>ชื่อ: {String(member.name ?? "")} {String(member.lastname ?? "")}</p><p>คะแนน: {String(member.points ?? 0)}</p><form action="/api/member/line/logout" method="post"><button className="rounded-lg border px-4 py-2" type="submit">ออกจากระบบสมาชิก</button></form></>}
    <p className="text-slate-500">ระบบนี้ไม่เชื่อมบัญชีใหม่อัตโนมัติ และไม่ใช่การเข้าสู่ระบบพนักงาน</p>
  </div>;
}
