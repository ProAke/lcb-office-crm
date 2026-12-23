"use server";
import { revalidatePath } from "next/cache";
import type { ResultSetHeader, RowDataPacket } from "mysql2/promise";
import { getPool } from "@/lib/db";
import { getSession } from "@/lib/session";
import { SHOP_ORDER_TRANSITIONS } from "@/lib/shop-orders";

export async function updateShopOrderStatus(form: FormData): Promise<void> {
  const session = await getSession();
  if (session?.role !== "admin" || session.bootstrap) return;
  const id = Number(form.get("orderId"));
  const target = String(form.get("status") ?? "");
  if (!Number.isSafeInteger(id) || id < 1 || !["confirmed", "cancelled", "fulfilled"].includes(target)) return;
  let connection;
  try {
    connection = await getPool().getConnection();
    await connection.beginTransaction();
    const [rows] = await connection.execute<(RowDataPacket & { order_status: string })[]>("SELECT order_status FROM crm_web_orders WHERE id = ? LIMIT 1 FOR UPDATE", [id]);
    const current = rows[0]?.order_status;
    if (!current || !(SHOP_ORDER_TRANSITIONS[current] ?? []).includes(target)) { await connection.rollback(); return; }
    await connection.execute<ResultSetHeader>("UPDATE crm_web_orders SET order_status = ? WHERE id = ?", [target, id]);
    await connection.commit();
    revalidatePath("/shop-orders");
  } catch {
    if (connection) try { await connection.rollback(); } catch { /* already ended */ }
  } finally { connection?.release(); }
}
