"use server";
import { createHash } from "node:crypto";
import { revalidatePath } from "next/cache";
import type { RowDataPacket, ResultSetHeader } from "mysql2";
import { getSession } from "@/lib/session";
import { getPool } from "@/lib/db";
import { validateNewMember } from "@/lib/member-create";
export type MemberFormState = { error?: string; success?: string; id?: number };

export async function createOfficeMember(_prev: MemberFormState, form: FormData): Promise<MemberFormState> {
  const session = await getSession();
  if (session?.role !== "admin" || session.bootstrap) return { error: "เฉพาะผู้ดูแลระบบเท่านั้น" };
  const value = validateNewMember({ name: String(form.get("name") ?? ""), lastname: String(form.get("lastname") ?? ""), phone: String(form.get("phone") ?? ""), address: String(form.get("address") ?? "") });
  if (!value) return { error: "กรุณาตรวจสอบชื่อ เบอร์โทรศัพท์ และข้อมูลสมาชิกอีกครั้ง" };
  let connection;
  let lock: string | null = null;
  let locked = false;
  try {
    connection = await getPool().getConnection();
    lock = "lcb_member_" + createHash("sha256").update(value.phone).digest("hex").slice(0, 40);
    const [locks] = await connection.execute<RowDataPacket[]>("SELECT GET_LOCK(?, 5) AS acquired", [lock]);
    if (Number(locks[0]?.acquired) !== 1) return { error: "ระบบกำลังบันทึกข้อมูล กรุณาลองใหม่" };
    locked = true;
    const [existing] = await connection.execute<RowDataPacket[]>("SELECT id FROM tb_member WHERE REPLACE(REPLACE(REPLACE(REPLACE(phone, ' ', ''), '-', ''), '(', ''), ')', '') = ? LIMIT 1", [value.phone]);
    if (existing.length) return { error: "มีเบอร์โทรนี้ในระบบแล้ว กรุณาค้นหาและตรวจสอบข้อมูลก่อนเพิ่ม" };
    const [tables] = await connection.execute<(RowDataPacket & { installed: number })[]>("SELECT COUNT(*) AS installed FROM information_schema.tables WHERE table_schema = DATABASE() AND table_name = 'crm_loyalty_points_ledger'");
    const ledgerInstalled = Number(tables[0]?.installed) === 1;
    await connection.beginTransaction();
    const [result] = await connection.execute<ResultSetHeader>("INSERT INTO tb_member (name,lastname,phone,address,points) VALUES (?,?,?,?,?)", [value.name, value.lastname, value.phone, value.address, ledgerInstalled ? 0 : 100]);
    if (ledgerInstalled) {
      const memberId = Number(result.insertId);
      const idempotency = createHash("sha256").update(`lcb-loyalty-v1:${memberId}:other:member-registration:${memberId}:earn`).digest("hex");
      await connection.execute<ResultSetHeader>("INSERT INTO crm_loyalty_points_ledger (member_id,entry_type,source,source_reference,points_delta,note,actor_id,idempotency_key) VALUES (?,'earn','other',?,100,?,?,?)", [memberId, `member-registration:${memberId}`, "คะแนนสมัครสมาชิกตามกติกาเดิมของระบบ Office", session.id, idempotency]);
    }
    await connection.commit();
    revalidatePath("/customers");
    revalidatePath("/loyalty");
    return { success: "เพิ่มสมาชิกและคะแนนสมัครใหม่ 100 คะแนนแล้ว", id: Number(result.insertId) };
  } catch {
    if (connection) try { await connection.rollback(); } catch { /* transaction may not have started */ }
    return { error: "บันทึกไม่สำเร็จ กรุณาตรวจการเชื่อมต่อ สิทธิ์เขียน และโครงสร้างฐาน Office" };
  } finally {
    if (connection && locked && lock) {
      try { await connection.execute("SELECT RELEASE_LOCK(?)", [lock]); } catch { connection.destroy(); connection = undefined; }
    }
    connection?.release();
  }
}
