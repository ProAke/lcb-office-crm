"use server";

import { revalidatePath } from "next/cache";
import { getSession } from "@/lib/session";
import { getPool } from "@/lib/db";
import { reverseLoyaltyEntry } from "@/lib/loyalty-ledger";

export async function updateRedemptionAction(form: FormData): Promise<void> {
  const session = await getSession();
  if (session?.role !== "admin" || session.bootstrap) return;
  const id = Number(String(form.get("redemptionId") ?? ""));
  const action = String(form.get("action") ?? "");
  const note = String(form.get("adminNote") ?? "").trim().slice(0, 500);
  if (!Number.isSafeInteger(id) || id < 1 || !["approve", "reject", "fulfill"].includes(action)) return;

  let connection;
  try {
    connection = await getPool().getConnection();
    await connection.beginTransaction();
    const [rows] = await connection.execute<Array<{ id: number; member_id: number; ledger_entry_id: number | null; status: string; request_code: string } & import("mysql2/promise").RowDataPacket>>("SELECT id,member_id,ledger_entry_id,status,request_code FROM crm_loyalty_redemptions WHERE id=? LIMIT 1 FOR UPDATE", [id]);
    const redemption = rows[0];
    if (!redemption) { await connection.rollback(); return; }

    let nextStatus: "approved" | "rejected" | "fulfilled";
    if (action === "approve" && redemption.status === "pending") nextStatus = "approved";
    else if (action === "reject" && redemption.status === "pending") nextStatus = "rejected";
    else if (action === "fulfill" && redemption.status === "approved") nextStatus = "fulfilled";
    else { await connection.rollback(); return; }

    if (nextStatus === "rejected") {
      if (!redemption.ledger_entry_id) { await connection.rollback(); return; }
      const [priorRefunds] = await connection.execute<Array<{ id: number } & import("mysql2/promise").RowDataPacket>>("SELECT id FROM crm_loyalty_points_ledger WHERE member_id=? AND reversal_of=? LIMIT 1", [Number(redemption.member_id), Number(redemption.ledger_entry_id)]);
      if (priorRefunds.length === 0) {
        const refund = await reverseLoyaltyEntry(connection, Number(redemption.member_id), Number(redemption.ledger_entry_id), session.id, `คืนคะแนนคำขอที่ไม่อนุมัติ ${redemption.request_code}${note ? ` · ${note}` : ""}`);
        if (!refund.ok) { await connection.rollback(); return; }
      }
    }
    await connection.execute("UPDATE crm_loyalty_redemptions SET status=?,admin_note=? WHERE id=?", [nextStatus, note, id]);
    await connection.commit();
    revalidatePath("/loyalty");
    revalidatePath("/member");
  } catch {
    if (connection) try { await connection.rollback(); } catch { /* transaction already ended */ }
  } finally { connection?.release(); }
}
