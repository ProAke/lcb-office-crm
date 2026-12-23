export type CartRequestItem = { id: number; quantity: number; quotedUnitPrice: number };
export type CheckoutInput = {
  idempotencyKey: string;
  customerName: string;
  phone: string;
  fulfillment: "pickup" | "delivery";
  address: string;
  note: string;
  consent: boolean;
  company: string;
  items: CartRequestItem[];
};

export function moneyToCents(value: unknown): number | null {
  if (value === null || value === undefined || value === "") return null;
  const amount = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(amount) || amount < 0 || amount > 99_999_999.99) return null;
  const cents = Math.round(amount * 100);
  return Number.isSafeInteger(cents) ? cents : null;
}

export function validateCheckoutInput(value: unknown): { ok: true; value: CheckoutInput } | { ok: false; error: string } {
  if (!value || typeof value !== "object" || Array.isArray(value)) return { ok: false, error: "ข้อมูลสั่งซื้อไม่ถูกต้อง" };
  const input = value as Record<string, unknown>;
  const idempotencyKey = typeof input.idempotencyKey === "string" ? input.idempotencyKey : "";
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(idempotencyKey)) return { ok: false, error: "กรุณาเริ่มรายการสั่งซื้อใหม่" };
  const customerName = typeof input.customerName === "string" ? input.customerName.trim() : "";
  const phoneRaw = typeof input.phone === "string" ? input.phone.trim() : "";
  const phone = phoneRaw.replace(/[\s()-]/g, "");
  const fulfillment = input.fulfillment;
  const address = typeof input.address === "string" ? input.address.trim() : "";
  const note = typeof input.note === "string" ? input.note.trim() : "";
  const company = typeof input.company === "string" ? input.company.trim() : "";
  if (company) return { ok: false, error: "ไม่สามารถรับคำสั่งซื้อได้" };
  if (input.consent !== true) return { ok: false, error: "กรุณายืนยันการใช้ข้อมูลเพื่อดำเนินการสั่งซื้อ" };
  if (!customerName || customerName.length > 120 || !/^0\d{8,9}$/.test(phone)) return { ok: false, error: "กรุณาตรวจสอบชื่อและเบอร์โทรศัพท์" };
  if (fulfillment !== "pickup" && fulfillment !== "delivery") return { ok: false, error: "กรุณาเลือกวิธีรับสินค้า" };
  if (fulfillment === "delivery" && (!address || address.length > 1000)) return { ok: false, error: "กรุณากรอกที่อยู่จัดส่งไม่เกิน 1,000 ตัวอักษร" };
  if (fulfillment === "pickup" && address.length > 1000) return { ok: false, error: "ที่อยู่ยาวเกินกำหนด" };
  if (note.length > 500) return { ok: false, error: "หมายเหตุยาวเกิน 500 ตัวอักษร" };
  if (!Array.isArray(input.items) || input.items.length < 1 || input.items.length > 20) return { ok: false, error: "ตะกร้าต้องมีสินค้า 1–20 รายการ" };
  const seen = new Set<number>();
  const items: CartRequestItem[] = [];
  for (const raw of input.items) {
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) return { ok: false, error: "รายการสินค้าไม่ถูกต้อง" };
    const item = raw as Record<string, unknown>;
    const id = item.id, quantity = item.quantity, cents = moneyToCents(item.quotedUnitPrice);
    if (!Number.isSafeInteger(id) || Number(id) < 1 || !Number.isSafeInteger(quantity) || Number(quantity) < 1 || Number(quantity) > 50 || cents === null || cents < 1 || seen.has(Number(id))) return { ok: false, error: "กรุณาตรวจสอบสินค้าและจำนวนในตะกร้า" };
    seen.add(Number(id));
    items.push({ id: Number(id), quantity: Number(quantity), quotedUnitPrice: cents / 100 });
  }
  return { ok: true, value: { idempotencyKey, customerName, phone, fulfillment, address: fulfillment === "delivery" ? address : "", note, consent: true, company: "", items } };
}

export function sameQuotedPrices(requested: CartRequestItem[], current: { id: number; price: unknown }[]) {
  const byId = new Map(current.map(item => [item.id, moneyToCents(item.price)]));
  return requested.every(item => byId.has(item.id) && byId.get(item.id) === moneyToCents(item.quotedUnitPrice)) && current.length === requested.length;
}

export function calculateOrderSubtotal(items: CartRequestItem[]) {
  let total = 0;
  for (const item of items) {
    const cents = moneyToCents(item.quotedUnitPrice);
    if (cents === null) return null;
    const line = cents * item.quantity;
    if (!Number.isSafeInteger(line) || !Number.isSafeInteger(total + line)) return null;
    total += line;
  }
  return total / 100;
}

export const SHOP_ORDER_TRANSITIONS: Record<string, readonly string[]> = {
  pending: ["confirmed", "cancelled"],
  confirmed: ["fulfilled", "cancelled"],
  cancelled: [],
  fulfilled: [],
};
