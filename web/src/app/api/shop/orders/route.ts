import { randomBytes } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import type { PoolConnection, ResultSetHeader, RowDataPacket } from "mysql2/promise";
import { getPool } from "@/lib/db";
import { hasTextProductStatus } from "@/lib/public-products";
import { calculateOrderSubtotal, moneyToCents, sameQuotedPrices, validateCheckoutInput } from "@/lib/shop-orders";

export const dynamic = "force-dynamic";
type ProductRow = RowDataPacket & { id: number; name: string; price: string | number; status?: string };
type ExistingOrder = RowDataPacket & { order_code: string; items_subtotal: string | number; order_status: string; fulfillment_method: string };
function json(body: unknown, status = 200) { return NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } }); }
function duplicate(error: unknown) { return !!error && typeof error === "object" && "code" in error && (error as { code?: string }).code === "ER_DUP_ENTRY"; }
function orderCode() {
  const date = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Bangkok", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date()).replaceAll("-", "");
  return `LCB-${date}-${randomBytes(5).toString("hex").toUpperCase()}`;
}
async function existingByIdempotency(connection: PoolConnection, key: string) {
  const [rows] = await connection.execute<ExistingOrder[]>("SELECT order_code,items_subtotal,order_status,fulfillment_method FROM crm_web_orders WHERE idempotency_key = ? LIMIT 1", [key]);
  return rows[0] ?? null;
}

export async function POST(request: NextRequest) {
  if (process.env.SHOP_ORDERS_ENABLED !== "true") return json({ error: "ระบบรับคำสั่งซื้อยังปิดอยู่ กรุณาติดต่อร้าน" }, 503);
  if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") return json({ error: "รูปแบบคำขอไม่รองรับ" }, 415);
  const fetchSite = request.headers.get("sec-fetch-site");
  if (fetchSite && fetchSite !== "same-origin" && fetchSite !== "none") return json({ error: "ไม่อนุญาตคำขอข้ามเว็บไซต์" }, 403);
  const origin = request.headers.get("origin");
  if (origin && origin !== request.nextUrl.origin) return json({ error: "ไม่อนุญาตคำขอข้ามเว็บไซต์" }, 403);
  const length = Number(request.headers.get("content-length") ?? 0);
  if (length > 16_384) return json({ error: "ข้อมูลคำสั่งซื้อมีขนาดใหญ่เกินไป" }, 413);
  let raw: string;
  try { raw = await request.text(); } catch { return json({ error: "อ่านคำสั่งซื้อไม่สำเร็จ" }, 400); }
  if (raw.length > 16_384) return json({ error: "ข้อมูลคำสั่งซื้อมีขนาดใหญ่เกินไป" }, 413);
  let body: unknown;
  try { body = JSON.parse(raw); } catch { return json({ error: "ข้อมูลคำสั่งซื้อไม่ถูกต้อง" }, 400); }
  const checked = validateCheckoutInput(body);
  if (!checked.ok) return json({ error: checked.error }, 400);
  const order = checked.value;
  let connection: PoolConnection | undefined;
  try {
    if (!await hasTextProductStatus()) return json({ error: "ระบบสั่งซื้อยังไม่พร้อมใช้งาน กรุณาติดต่อร้าน" }, 503);
    connection = await getPool().getConnection();
    await connection.beginTransaction();
    const prior = await existingByIdempotency(connection, order.idempotencyKey);
    if (prior) {
      await connection.commit();
      return json({ ok: true, duplicate: true, orderCode: prior.order_code, subtotal: Number(prior.items_subtotal), status: prior.order_status, fulfillment: prior.fulfillment_method });
    }
    const [recentRows] = await connection.execute<(RowDataPacket & { recent: number })[]>("SELECT COUNT(*) AS recent FROM crm_web_orders WHERE phone = ? AND created_at >= DATE_SUB(CURRENT_TIMESTAMP, INTERVAL 15 MINUTE)", [order.phone]);
    if (Number(recentRows[0]?.recent ?? 0) >= 5) {
      await connection.rollback();
      return json({ error: "มีคำขอสั่งซื้อหลายรายการในช่วงสั้น ๆ กรุณารอหรือติดต่อร้าน" }, 429);
    }
    const ids = order.items.map(item => item.id), placeholders = ids.map(() => "?").join(",");
    const [products] = await connection.execute<ProductRow[]>(`SELECT id,name,price,status FROM tb_products WHERE status = ? AND id IN (${placeholders}) FOR UPDATE`, ["active", ...ids]);
    const current = products.map(product => ({ id: Number(product.id), price: moneyToCents(product.price) === null ? null : moneyToCents(product.price)! / 100, name: String(product.name ?? "") }));
    if (products.length !== ids.length || current.some(product => product.price === null || product.price <= 0)) {
      await connection.rollback();
      return json({ error: "มีสินค้าถูกปิดหรือเปลี่ยนสถานะแล้ว กรุณาตรวจตะกร้าอีกครั้ง", code: "PRODUCT_UNAVAILABLE", products: current }, 409);
    }
    if (!sameQuotedPrices(order.items, current)) {
      await connection.rollback();
      return json({ error: "ราคาสินค้าเปลี่ยน กรุณาตรวจสอบราคาใหม่ก่อนยืนยัน", code: "PRICE_CHANGED", products: current }, 409);
    }
    const subtotal = calculateOrderSubtotal(order.items);
    if (subtotal === null || subtotal <= 0 || subtotal > 99_999_999.99) {
      await connection.rollback();
      return json({ error: "ยอดสั่งซื้อไม่ถูกต้อง" }, 400);
    }
    const code = orderCode();
    const [header] = await connection.execute<ResultSetHeader>(
      "INSERT INTO crm_web_orders (order_code,idempotency_key,customer_name,phone,fulfillment_method,delivery_address,customer_note,consent_version,consented_at,items_subtotal,shipping_fee,order_status) VALUES (?,?,?,?,?,?,?,?,CURRENT_TIMESTAMP,?,NULL,'pending')",
      [code, order.idempotencyKey, order.customerName, order.phone, order.fulfillment, order.address, order.note, "order-contact-v1", subtotal],
    );
    const itemById = new Map(order.items.map(item => [item.id, item]));
    for (const product of products) {
      const item = itemById.get(Number(product.id));
      if (!item) throw new Error("Order product mismatch");
      const price = moneyToCents(product.price);
      if (price === null) throw new Error("Invalid product price");
      await connection.execute(
        "INSERT INTO crm_web_order_items (order_id,product_id,product_name,unit_price,quantity,line_total) VALUES (?,?,?,?,?,?)",
        [header.insertId, Number(product.id), String(product.name).slice(0, 255), price / 100, item.quantity, (price * item.quantity) / 100],
      );
    }
    await connection.commit();
    return json({ ok: true, orderCode: code, subtotal, status: "pending", fulfillment: order.fulfillment }, 201);
  } catch (error) {
    if (connection) try { await connection.rollback(); } catch { /* transaction already ended */ }
    if (duplicate(error)) {
      try {
        if (connection) {
          const prior = await existingByIdempotency(connection, order.idempotencyKey);
          if (prior) return json({ ok: true, duplicate: true, orderCode: prior.order_code, subtotal: Number(prior.items_subtotal), status: prior.order_status, fulfillment: prior.fulfillment_method });
        }
      } catch { /* return generic failure */ }
    }
    return json({ error: "รับคำสั่งซื้อไม่สำเร็จ กรุณาลองใหม่หรือติดต่อร้าน" }, 503);
  } finally { connection?.release(); }
}
