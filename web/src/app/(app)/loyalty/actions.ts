"use server";

import { revalidatePath } from "next/cache";
import { getSession } from "@/lib/session";
import { getPool } from "@/lib/db";
import { recordLoyaltyPoints, reverseLoyaltyEntry, type LoyaltyCommand, type LoyaltySource } from "@/lib/loyalty-ledger";

export type LoyaltyFormState = { error?: string; success?: string };
const SOURCES = new Set<LoyaltySource>(["service", "online_order", "other", "manual"]);

function safeText(form: FormData, name: string, max: number) {
  const value = form.get(name);
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

export async function recordPointsAction(_previous: LoyaltyFormState, form: FormData): Promise<LoyaltyFormState> {
  const session = await getSession();
  if (session?.role !== "admin" || session.bootstrap) return { error: "เฉพาะผู้ดูแลระบบที่เข้าสู่ระบบจริงเท่านั้น" };
  const memberId = Number(safeText(form, "memberId", 20));
  const points = Number(safeText(form, "points", 20));
  const type = safeText(form, "type", 16);
  const source = safeText(form, "source", 32) as LoyaltySource;
  const reference = safeText(form, "reference", 160);
  const note = safeText(form, "note", 500);
  if ((type !== "earn" && type !== "redeem") || !SOURCES.has(source)) return { error: "ประเภทรายการไม่ถูกต้อง" };
  const command: LoyaltyCommand = { memberId, type, source, reference, points, note, actorId: session.id };
  let connection;
  try {
    connection = await getPool().getConnection();
    await connection.beginTransaction();
    const result = await recordLoyaltyPoints(connection, command);
    if (!result.ok) {
      await connection.rollback();
      const messages = { invalid: "กรุณาตรวจสอบสมาชิก จำนวนคะแนน และเลขอ้างอิง", duplicate: "รายการอ้างอิงนี้ถูกบันทึกแล้ว ป้องกันการให้/ใช้แต้มซ้ำ", insufficient: "คะแนนคงเหลือไม่เพียงพอ", not_found: "ไม่พบสมาชิกในฐานข้อมูล" };
      return { error: messages[result.error] };
    }
    await connection.commit();
    revalidatePath("/loyalty");
    revalidatePath("/member");
    return { success: `บันทึกสำเร็จ · ยอดในบัญชี ledger ${result.balance.toLocaleString("th-TH")} คะแนน` };
  } catch {
    if (connection) try { await connection.rollback(); } catch { /* transaction already ended */ }
    return { error: "บันทึกไม่สำเร็จ กรุณาตรวจว่าติดตั้ง migration ledger แล้วและฐานข้อมูลพร้อมใช้งาน" };
  } finally { connection?.release(); }
}

export async function reversePointsAction(form: FormData): Promise<void> {
  const session = await getSession();
  if (session?.role !== "admin" || session.bootstrap) return;
  const memberId = Number(safeText(form, "memberId", 20));
  const entryId = Number(safeText(form, "entryId", 20));
  const reason = safeText(form, "reason", 500);
  if (!reason) return;
  let connection;
  try {
    connection = await getPool().getConnection();
    await connection.beginTransaction();
    const result = await reverseLoyaltyEntry(connection, memberId, entryId, session.id, reason);
    if (!result.ok) { await connection.rollback(); return; }
    await connection.commit();
    revalidatePath("/loyalty");
    revalidatePath("/member");
  } catch {
    if (connection) try { await connection.rollback(); } catch { /* transaction already ended */ }
  } finally { connection?.release(); }
}
