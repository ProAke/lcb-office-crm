import { randomBytes } from "node:crypto";
import { jwtVerify } from "jose";
import { cookies } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";
import type { PoolConnection, ResultSetHeader, RowDataPacket } from "mysql2/promise";
import { getPool } from "@/lib/db";
import { LOYALTY_RULES, loyaltyIdempotencyKey, recordLoyaltyPoints } from "@/lib/loyalty-ledger";
import { MEMBER_COOKIE, loginConfig } from "@/lib/line/member-login";

export const dynamic = "force-dynamic";
type ExistingRedemption = RowDataPacket & { request_code: string; points_cost: number; status: string };
const json = (body: unknown, status = 200) => NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });
const UUID_V4 = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
function duplicate(error: unknown) { return !!error && typeof error === "object" && "code" in error && (error as { code?: string }).code === "ER_DUP_ENTRY"; }
function code() { const date = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Bangkok", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date()).replaceAll("-", ""); return `RDM-${date}-${randomBytes(5).toString("hex").toUpperCase()}`; }
async function byRequestKey(connection: PoolConnection, idempotency: string, memberId: number) {
  const [rows] = await connection.execute<ExistingRedemption[]>("SELECT request_code,points_cost,status FROM crm_loyalty_redemptions WHERE idempotency_key=? AND member_id=? LIMIT 1", [idempotency, memberId]);
  return rows[0] ?? null;
}

export async function POST(request: NextRequest) {
  if (process.env.LOYALTY_REDEMPTIONS_ENABLED !== "true") return json({ error: "ระบบแลกคะแนนยังปิดอยู่ กรุณาติดต่อร้าน" }, 503);
  if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") return json({ error: "รูปแบบคำขอไม่รองรับ" }, 415);
  const site = request.headers.get("sec-fetch-site"), origin = request.headers.get("origin");
  if ((site && site !== "same-origin" && site !== "none") || (origin && origin !== request.nextUrl.origin)) return json({ error: "ไม่อนุญาตคำขอข้ามเว็บไซต์" }, 403);
  const length = Number(request.headers.get("content-length") ?? 0);
  if (length > 4096) return json({ error: "ข้อมูลคำขอใหญ่เกินกำหนด" }, 413);
  let body: unknown;
  try { const text = await request.text(); if (text.length > 4096) return json({ error: "ข้อมูลคำขอใหญ่เกินกำหนด" }, 413); body = JSON.parse(text); } catch { return json({ error: "ข้อมูลคำขอไม่ถูกต้อง" }, 400); }
  if (!body || typeof body !== "object" || Array.isArray(body)) return json({ error: "ข้อมูลคำขอไม่ถูกต้อง" }, 400);
  const input = body as Record<string, unknown>;
  const rewardId = input.rewardId, idempotency = input.idempotencyKey, note = typeof input.note === "string" ? input.note.trim() : "";
  if (!Number.isSafeInteger(rewardId) || Number(rewardId) < 1 || typeof idempotency !== "string" || !UUID_V4.test(idempotency) || note.length > 300) return json({ error: "กรุณาตรวจสอบรางวัลและหมายเหตุ" }, 400);
  const config = loginConfig();
  if (!config) return json({ error: "LINE Login ยังไม่พร้อมใช้งาน" }, 503);
  const token = (await cookies()).get(MEMBER_COOKIE)?.value;
  if (!token) return json({ error: "กรุณาเข้าสู่ระบบสมาชิกด้วย LINE ก่อน" }, 401);
  let memberId: number, lineSub: string;
  try {
    const { payload } = await jwtVerify(token, new TextEncoder().encode(config.sessionSecret), { algorithms: ["HS256"] });
    if (typeof payload.sub !== "string" || !/^\d+$/.test(payload.sub) || typeof payload.lineSub !== "string" || !/^U[0-9a-f]{32}$/.test(payload.lineSub)) return json({ error: "เซสชันสมาชิกไม่ถูกต้อง กรุณาเข้าสู่ระบบใหม่" }, 401);
    memberId = Number(payload.sub); lineSub = payload.lineSub;
    if (!Number.isSafeInteger(memberId) || memberId < 1) return json({ error: "เซสชันสมาชิกไม่ถูกต้อง กรุณาเข้าสู่ระบบใหม่" }, 401);
  } catch { return json({ error: "เซสชันสมาชิกหมดอายุ กรุณาเข้าสู่ระบบใหม่" }, 401); }

  let connection: PoolConnection | undefined;
  try {
    connection = await getPool().getConnection();
    await connection.beginTransaction();
    const prior = await byRequestKey(connection, idempotency, memberId);
    if (prior) { await connection.commit(); return json({ ok: true, duplicate: true, requestCode: prior.request_code, points: Number(prior.points_cost), status: prior.status }); }
    const [members] = await connection.execute<RowDataPacket[]>("SELECT id FROM tb_member WHERE id=? AND line_user_id=? LIMIT 2 FOR UPDATE", [memberId, lineSub]);
    if (members.length !== 1) { await connection.rollback(); return json({ error: "ไม่พบสมาชิกที่ยืนยันตัวตนแล้ว" }, 403); }
    const [rewards] = await connection.execute<(RowDataPacket & { id: number; title: string; points_cost: number; active: number })[]>("SELECT id,title,points_cost,active FROM crm_loyalty_rewards WHERE id=? AND active=1 LIMIT 1 FOR UPDATE", [Number(rewardId)]);
    const reward = rewards[0];
    if (!reward || !Number.isSafeInteger(Number(reward.points_cost)) || Number(reward.points_cost) < LOYALTY_RULES.redeemMin || Number(reward.points_cost) > LOYALTY_RULES.redeemMax) { await connection.rollback(); return json({ error: "รางวัลนี้ไม่พร้อมให้แลกแล้ว กรุณาโหลดหน้าใหม่" }, 409); }
    const requestCode = code();
    const [created] = await connection.execute<ResultSetHeader>("INSERT INTO crm_loyalty_redemptions (request_code,idempotency_key,member_id,reward_id,reward_title,points_cost,ledger_entry_id,member_note,status) VALUES (?,?,?,?,?,?,NULL,?,'pending')", [requestCode, idempotency, memberId, Number(reward.id), String(reward.title).slice(0,120), Number(reward.points_cost), note]);
    const posted = await recordLoyaltyPoints(connection, { memberId, type: "redeem", source: "other", reference: `reward-request:${requestCode}`, points: Number(reward.points_cost), note: `คำขอแลกรางวัล ${String(reward.title).slice(0,200)}`, actorId: 0 });
    if (!posted.ok) {
      await connection.rollback();
      return json({ error: posted.error === "insufficient" ? "คะแนนคงเหลือไม่พอสำหรับรางวัลนี้" : posted.error === "duplicate" ? "คำขอนี้ถูกส่งแล้ว" : "ไม่สามารถบันทึกการแลกคะแนนได้" }, posted.error === "insufficient" ? 409 : 400);
    }
    const ledgerKey = loyaltyIdempotencyKey(memberId, "other", `reward-request:${requestCode}`, "redeem");
    const [ledgerRows] = await connection.execute<(RowDataPacket & { id: number })[]>("SELECT id FROM crm_loyalty_points_ledger WHERE idempotency_key=? LIMIT 1", [ledgerKey]);
    if (ledgerRows.length !== 1) throw new Error("Missing redemption ledger entry");
    await connection.execute("UPDATE crm_loyalty_redemptions SET ledger_entry_id=? WHERE id=?", [ledgerRows[0].id, created.insertId]);
    await connection.commit();
    return json({ ok: true, requestCode, points: Number(reward.points_cost), balance: posted.balance, status: "pending" }, 201);
  } catch (error) {
    if (connection) try { await connection.rollback(); } catch { /* already rolled back */ }
    if (duplicate(error) && connection) {
      try { const prior = await byRequestKey(connection, idempotency, memberId); if (prior) return json({ ok: true, duplicate: true, requestCode: prior.request_code, points: Number(prior.points_cost), status: prior.status }); } catch { /* generic failure */ }
    }
    return json({ error: "ส่งคำขอแลกรางวัลไม่สำเร็จ กรุณาลองใหม่หรือติดต่อร้าน" }, 503);
  } finally { connection?.release(); }
}
