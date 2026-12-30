import { notFound } from "next/navigation";
import type { Metadata } from "next";
import type { RowDataPacket } from "mysql2";
import { getSession } from "@/lib/session";
import { getPool } from "@/lib/db";
import { updateShopOrderStatus } from "./actions";
export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "คำสั่งซื้อออนไลน์" };

type OrderRow = RowDataPacket & { id: number; order_code: string; customer_name: string; phone: string; fulfillment_method: string; delivery_address: string; customer_note: string; items_subtotal: string | number; shipping_fee: string | number | null; order_status: string; created_at: Date | string };
type ItemRow = RowDataPacket & { order_id: number; product_name: string; unit_price: string | number; quantity: number; line_total: string | number };
const statuses: Record<string, string> = { pending: "รอตรวจสอบ", confirmed: "ร้านรับคำขอแล้ว", cancelled: "ยกเลิก", fulfilled: "ส่งมอบแล้ว" };
const money = (value: unknown) => { const n = Number(value); return Number.isFinite(n) ? `${n.toLocaleString("th-TH", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} บาท` : "—"; };

export default async function ShopOrdersPage() {
  const session = await getSession();
  if (session?.role !== "admin" || session.bootstrap) notFound();
  let orders: OrderRow[] | null = null;
  let items: ItemRow[] = [];
  let storeError: "missing_table" | "unavailable" | null = null;
  const ordersEnabled = process.env.SHOP_ORDERS_ENABLED === "true";
  try {
    const [rows] = await getPool().execute<OrderRow[]>("SELECT id,order_code,customer_name,phone,fulfillment_method,delivery_address,customer_note,items_subtotal,shipping_fee,order_status,created_at FROM crm_web_orders ORDER BY id DESC LIMIT 100");
    orders = rows;
    if (rows.length) {
      const ids = rows.map(row => Number(row.id)), marks = ids.map(() => "?").join(",");
      const [lineRows] = await getPool().execute<ItemRow[]>(`SELECT order_id,product_name,unit_price,quantity,line_total FROM crm_web_order_items WHERE order_id IN (${marks}) ORDER BY id ASC`, ids);
      items = lineRows;
    }
  } catch (error) {
    const code = error && typeof error === "object" && "code" in error ? String((error as { code?: unknown }).code) : "";
    storeError = code === "ER_NO_SUCH_TABLE" ? "missing_table" : "unavailable";
  }
  const byOrder = new Map<number, ItemRow[]>();
  for (const item of items) byOrder.set(Number(item.order_id), [...(byOrder.get(Number(item.order_id)) ?? []), item]);
  return <div className="mx-auto max-w-6xl space-y-5"><header><p className="text-xs font-bold tracking-[.18em] text-[#a36d10]">ONLINE SHOP</p><h1 className="mt-1 text-2xl font-bold text-[#172b3d]">คำขอสั่งซื้อออนไลน์</h1><p className="mt-2 text-sm leading-6 text-slate-600">ตรวจสินค้าและติดต่อผู้ซื้อเพื่อยืนยันสต็อก ค่าจัดส่ง และวิธีชำระเงิน รายการนี้ยังไม่ใช่การชำระเงินหรือยอดขายที่รับรู้แล้ว</p></header>
    <section className="rounded-xl border border-slate-200 bg-white p-4 text-sm"><h2 className="font-semibold">สถานะเปิดรับคำขอ</h2><p className="mt-1 text-slate-700">Feature flag: <strong>{ordersEnabled ? "เปิด" : "ปิด"}</strong> · ตารางคำสั่งซื้อ: <strong>{orders === null ? storeError === "missing_table" ? "ไม่พบตาราง crm_web_orders" : "อ่านไม่ได้ — ตรวจ DB/สิทธิ์และ server logs" : "อ่านได้"}</strong></p>{!ordersEnabled && <p className="mt-2 text-xs leading-5 text-slate-600">หลังตรวจ migration 004 และ staging UAT แล้ว ผู้ดูแล deployment จึงตั้ง SHOP_ORDERS_ENABLED=true และ restart/redeploy ตามกระบวนการได้</p>}{storeError === "missing_table" && <p className="mt-1 text-xs leading-5 text-amber-900">ตรวจสำรองฐานและ migration `web/migrations/004_web_orders.sql` ก่อนติดตั้งด้วยผู้ดูแลฐานข้อมูล</p>}</section>
    {orders === null ? <div role="status" className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm leading-6 text-amber-950"><strong>ยังอ่านระบบเก็บคำสั่งซื้อไม่ได้:</strong> {storeError === "missing_table" ? "ไม่พบตารางคำสั่งซื้อ; ตรวจและติดตั้ง migration หลัง backup/อนุมัติ" : "ตรวจการเชื่อมต่อฐานข้อมูลและสิทธิ์อ่านตาราง"} ระบบไม่มีการสร้างตารางอัตโนมัติ</div> : !orders.length ? <p className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-600">ยังไม่มีคำขอสั่งซื้อ</p> : <div className="space-y-4">{orders.map(order => <article key={order.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"><div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-xs font-semibold text-[#a36d10]">{order.order_code}</p><h2 className="mt-1 text-lg font-bold text-[#172b3d]">{order.customer_name}</h2><p className="mt-1 text-sm"><a href={`tel:${order.phone}`} className="underline">{order.phone}</a> · {order.fulfillment_method === "pickup" ? "รับที่ร้าน" : "จัดส่ง"}</p><p className="mt-1 text-xs text-slate-500">{new Date(order.created_at).toLocaleString("th-TH", { timeZone: "Asia/Bangkok" })}</p></div><span className={`rounded-full px-3 py-1.5 text-xs font-semibold ${order.order_status === "pending" ? "bg-amber-100 text-amber-900" : order.order_status === "cancelled" ? "bg-red-100 text-red-800" : "bg-emerald-100 text-emerald-900"}`}>{statuses[order.order_status] ?? order.order_status}</span></div>
      {order.fulfillment_method === "delivery" && <p className="mt-3 rounded-lg bg-slate-50 p-3 text-sm leading-6"><strong>ที่อยู่จัดส่ง:</strong> {order.delivery_address}</p>}
      <ul className="mt-4 divide-y divide-slate-100 rounded-lg border border-slate-100 px-3">{(byOrder.get(Number(order.id)) ?? []).map((item, index) => <li key={`${order.id}-${index}`} className="flex justify-between gap-3 py-2 text-sm"><span>{item.product_name} · {item.quantity} × {money(item.unit_price)}</span><strong className="whitespace-nowrap">{money(item.line_total)}</strong></li>)}</ul>
      <div className="mt-3 flex flex-wrap justify-between gap-3 text-sm"><span>ยอดสินค้า {money(order.items_subtotal)}{order.shipping_fee == null ? " · ยังไม่รวมค่าจัดส่ง" : ` · ค่าส่ง ${money(order.shipping_fee)}`}</span>{order.customer_note && <span className="max-w-md text-slate-600">หมายเหตุ: {order.customer_note}</span>}</div>
      {order.order_status === "pending" && <div className="mt-4 flex flex-wrap gap-2"><form action={updateShopOrderStatus}><input type="hidden" name="orderId" value={order.id}/><input type="hidden" name="status" value="confirmed"/><button className="min-h-10 rounded-lg bg-[#172b3d] px-4 py-2 text-xs font-semibold text-white">รับเรื่องและติดต่อลูกค้า</button></form><form action={updateShopOrderStatus}><input type="hidden" name="orderId" value={order.id}/><input type="hidden" name="status" value="cancelled"/><button className="min-h-10 rounded-lg border border-red-200 px-4 py-2 text-xs text-red-700">ยกเลิก</button></form></div>}
      {order.order_status === "confirmed" && <div className="mt-4 flex flex-wrap items-center gap-3"><form action={updateShopOrderStatus}><input type="hidden" name="orderId" value={order.id}/><input type="hidden" name="status" value="fulfilled"/><button className="min-h-10 rounded-lg bg-emerald-700 px-4 py-2 text-xs font-semibold text-white">บันทึกว่าส่งมอบแล้ว</button></form><form action={updateShopOrderStatus}><input type="hidden" name="orderId" value={order.id}/><input type="hidden" name="status" value="cancelled"/><button className="min-h-10 rounded-lg border border-red-200 px-4 py-2 text-xs text-red-700">ยกเลิก</button></form><span className="text-xs text-slate-500">เปลี่ยนสถานะนี้ไม่บันทึกการชำระเงินหรือปรับสต็อก</span></div>}
    </article>)}</div>}</div>;
}
