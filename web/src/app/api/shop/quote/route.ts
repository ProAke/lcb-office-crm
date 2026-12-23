import { NextResponse, type NextRequest } from "next/server";
import type { RowDataPacket } from "mysql2";
import { getPool } from "@/lib/db";
import { hasTextProductStatus } from "@/lib/public-products";
import { productImage } from "@/lib/shop-utils";
import { moneyToCents } from "@/lib/shop-orders";

export const dynamic = "force-dynamic";
export async function GET(request: NextRequest) {
  const raw = request.nextUrl.searchParams.get("ids") ?? "";
  const parts = raw.split(",").filter(Boolean);
  const ids = parts.map(value => /^\d+$/.test(value) ? Number(value) : NaN);
  if (!ids.length || ids.length > 20 || ids.some(id => !Number.isSafeInteger(id) || id < 1) || new Set(ids).size !== ids.length) {
    return NextResponse.json({ error: "รายการสินค้าไม่ถูกต้อง" }, { status: 400, headers: { "Cache-Control": "no-store" } });
  }
  try {
    if (!await hasTextProductStatus()) return NextResponse.json({ error: "ยังไม่สามารถอ่านรายการสินค้าได้" }, { status: 503, headers: { "Cache-Control": "no-store" } });
    const placeholders = ids.map(() => "?").join(",");
    const [rows] = await getPool().execute<RowDataPacket[]>(`SELECT id,name,brand,category,price,image FROM tb_products WHERE status = ? AND id IN (${placeholders})`, ["active", ...ids]);
    const products = rows.map(row => ({ id: Number(row.id), name: String(row.name ?? ""), brand: String(row.brand ?? ""), category: String(row.category ?? ""), price: moneyToCents(row.price) === null ? null : moneyToCents(row.price)! / 100, image: productImage(row.image) })).filter(row => Number.isSafeInteger(row.id) && row.id > 0 && row.name && row.price !== null && row.price > 0);
    return NextResponse.json({ products }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ error: "ยังไม่สามารถอ่านราคาได้ กรุณาลองใหม่" }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
}
