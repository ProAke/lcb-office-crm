"use client";
/* eslint-disable @next/next/no-img-element -- Product images use the catalog's validated URLs. */

import Link from "next/link";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { productImage } from "@/lib/shop-utils";
import { readShopCart, writeShopCart, updateCartQuantity, SHOP_CART_EVENT, type StoredCartLine } from "@/lib/shop-cart-storage";

type ProductQuote = { id: number; name: string; brand: string; category: string; price: number; image: string | null };
type OrderResult = { orderCode: string; subtotal: number; fulfillment: string };
const baht = (amount: number) => `${amount.toLocaleString("th-TH", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} บาท`;

export default function ShopCartPage({ enabled }: { enabled: boolean }) {
  const [cart, setCart] = useState<StoredCartLine[]>([]);
  const [products, setProducts] = useState<ProductQuote[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [quoteLoading, setQuoteLoading] = useState(false);
  const [quoteError, setQuoteError] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [fulfillment, setFulfillment] = useState<"pickup" | "delivery">("pickup");
  const [order, setOrder] = useState<OrderResult | null>(null);
  const idsKey = useMemo(() => cart.map(line => line.id).sort((a, b) => a - b).join(","), [cart]);
  const productMap = new Map(products.map(product => [product.id, product]));
  const missing = cart.filter(line => !productMap.has(line.id));
  const subtotal = cart.reduce((sum, line) => sum + (productMap.get(line.id)?.price ?? 0) * line.quantity, 0);

  useEffect(() => {
    const read = () => { setCart(readShopCart()); setLoaded(true); };
    read();
    window.addEventListener(SHOP_CART_EVENT, read);
    window.addEventListener("storage", read);
    return () => { window.removeEventListener(SHOP_CART_EVENT, read); window.removeEventListener("storage", read); };
  }, []);

  useEffect(() => {
    if (!loaded) return;
    if (!idsKey) { setProducts([]); setQuoteError(""); return; }
    let active = true;
    setQuoteLoading(true);
    setQuoteError("");
    fetch(`/api/shop/quote?ids=${encodeURIComponent(idsKey)}`, { cache: "no-store" })
      .then(async response => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "ยังอ่านราคาไม่ได้");
        return data as { products: ProductQuote[] };
      })
      .then(data => { if (active) setProducts(data.products); })
      .catch(error => { if (active) setQuoteError(error instanceof Error ? error.message : "ยังอ่านราคาไม่ได้"); })
      .finally(() => { if (active) setQuoteLoading(false); });
    return () => { active = false; };
  }, [loaded, idsKey]);

  function changeQuantity(id: number, quantity: number) {
    const next = updateCartQuantity(cart, id, quantity);
    setCart(next);
  }
  function remove(id: number) {
    const next = cart.filter(line => line.id !== id);
    writeShopCart(next);
    setCart(next);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!enabled || !loaded || !cart.length || missing.length || quoteLoading || quoteError) return;
    setSubmitError(""); setSubmitting(true);
    try {
      const form = new FormData(event.currentTarget);
      const items = cart.map(line => ({ id: line.id, quantity: line.quantity, quotedUnitPrice: productMap.get(line.id)?.price }));
      const payload = {
        idempotencyKey: window.crypto.randomUUID(),
        customerName: String(form.get("customerName") ?? ""),
        phone: String(form.get("phone") ?? ""),
        fulfillment,
        address: String(form.get("address") ?? ""),
        note: String(form.get("note") ?? ""),
        consent: form.get("consent") === "on",
        company: String(form.get("company") ?? ""),
        items,
      };
      const response = await fetch("/api/shop/orders", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const data = await response.json();
      if (response.status === 409 && Array.isArray(data.products)) {
        setProducts(data.products);
        setSubmitError(data.error || "ข้อมูลสินค้าถูกเปลี่ยน กรุณาตรวจสอบก่อนส่งใหม่");
        return;
      }
      if (!response.ok) throw new Error(data.error || "ส่งคำสั่งซื้อไม่สำเร็จ");
      const result = { orderCode: String(data.orderCode), subtotal: Number(data.subtotal), fulfillment: String(data.fulfillment) };
      setOrder(result);
      writeShopCart([]); setCart([]); setProducts([]);
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : "ส่งคำสั่งซื้อไม่สำเร็จ กรุณาลองใหม่");
    } finally { setSubmitting(false); }
  }

  if (order) return <section className="mx-auto max-w-3xl rounded-2xl border border-emerald-200 bg-white p-6 text-center shadow-sm sm:p-10"><span aria-hidden="true" className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-emerald-100 text-2xl text-emerald-800">✓</span><p className="mt-4 text-xs font-bold tracking-[.2em] text-emerald-800">ORDER REQUEST SENT</p><h1 className="mt-2 text-2xl font-bold text-[#172b3d]">ส่งคำขอสั่งซื้อแล้ว</h1><p className="mt-3 text-sm leading-7 text-slate-600">เลขอ้างอิงของคุณ</p><p className="mt-1 text-xl font-bold tracking-wider text-[#a36d10]">{order.orderCode}</p><p className="mt-4 text-sm">ยอดสินค้าตามราคาปัจจุบัน: <strong>{baht(order.subtotal)}</strong></p><div className="mt-5 rounded-xl bg-amber-50 p-4 text-left text-sm leading-6 text-amber-950">คำขอนี้ยังไม่ใช่การยืนยันสินค้า/สต็อกหรือการชำระเงิน ค่าจัดส่ง (ถ้ามี) และวิธีชำระเงินยังไม่รวม ร้านจะติดต่อกลับเพื่อยืนยันรายละเอียดก่อนดำเนินการ</div><Link href="/shop" className="mt-6 inline-flex min-h-11 items-center justify-center rounded-lg bg-[#172b3d] px-5 py-3 text-sm font-semibold text-white">เลือกซื้อสินค้าต่อ</Link></section>;

  return <div className="mx-auto max-w-6xl"><div className="mb-6 flex flex-wrap items-end justify-between gap-3"><div><p className="text-[10px] font-bold tracking-[.2em] text-[#a36d10]">YOUR CART</p><h1 className="mt-1 text-2xl font-bold text-[#172b3d]">ตะกร้าสินค้า</h1><p className="mt-2 text-sm text-slate-600">ระบบส่งคำขอให้ร้านตรวจสอบและยืนยัน ยังไม่มีการชำระเงินออนไลน์</p></div><Link href="/shop" className="text-sm font-semibold text-[#805d13] underline">← เลือกสินค้าต่อ</Link></div>
    {!enabled && <p role="status" className="mb-5 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm leading-6 text-amber-950">ระบบรับคำสั่งซื้อยังปิดอยู่ ต้องติดตั้ง migration ที่อนุมัติและเปิดค่า `SHOP_ORDERS_ENABLED` โดยผู้ดูแลก่อน</p>}
    {!loaded || quoteLoading ? <p role="status" className="rounded-xl bg-white p-6 text-sm text-slate-600">กำลังอ่านตะกร้าและราคาล่าสุด…</p> : !cart.length ? <p className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-600">ยังไม่มีสินค้าในตะกร้า</p> : <div className="grid items-start gap-6 lg:grid-cols-[1.25fr_.75fr]">
      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6"><h2 className="mb-3 font-bold">รายการสินค้า</h2>{quoteError && <p role="alert" className="mb-3 rounded-lg bg-red-50 p-3 text-sm text-red-800">{quoteError}</p>}{missing.length > 0 && <p role="status" className="mb-3 rounded-lg bg-amber-50 p-3 text-sm text-amber-950">สินค้าบางรายการไม่มีจำหน่ายแล้วหรืออ่านราคาไม่ได้ กรุณาลบรายการที่มีป้าย “ตรวจสอบไม่ได้” ออกก่อนส่ง</p>}
        <ul className="divide-y divide-slate-100">{cart.map(line => { const product = productMap.get(line.id); return <li key={line.id} className="flex gap-3 py-4 first:pt-1"><div className="h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-slate-100">{product?.image && <img src={productImage(product.image) ?? undefined} alt="" className="h-full w-full object-contain" />}</div><div className="min-w-0 flex-1"><h3 className="break-words text-sm font-semibold">{product?.name ?? `สินค้า #${line.id}`}</h3>{product ? <p className="mt-1 text-sm text-slate-600">{baht(product.price)} / ชิ้น</p> : <p className="mt-1 text-xs font-semibold text-amber-800">ตรวจสอบไม่ได้ / อาจปิดจำหน่าย</p>}<div className="mt-3 flex flex-wrap items-center gap-2"><label className="text-xs text-slate-600">จำนวน <input aria-label={`จำนวน ${product?.name ?? line.id}`} type="number" min="1" max="50" value={line.quantity} onChange={event => changeQuantity(line.id, Number(event.target.value))} className="ml-1 w-20 rounded-md border border-slate-300 px-2 py-1 text-sm" /></label><button type="button" onClick={() => remove(line.id)} className="text-xs text-red-700 underline">นำออก</button></div></div><p className="shrink-0 text-right text-sm font-bold">{product ? baht(product.price * line.quantity) : "—"}</p></li>; })}</ul>
      </section>
      <form onSubmit={submit} className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"><h2 className="font-bold text-[#172b3d]">ข้อมูลติดต่อและรับสินค้า</h2><label className="block text-sm font-medium">ชื่อผู้สั่งซื้อ *<input name="customerName" autoComplete="name" maxLength={120} required className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5" /></label><label className="block text-sm font-medium">เบอร์โทรศัพท์ *<input name="phone" type="tel" autoComplete="tel" inputMode="tel" maxLength={20} required placeholder="08x-xxx-xxxx" className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5" /><span className="mt-1 block text-xs font-normal text-slate-500">ร้านใช้ติดต่อเพื่อยืนยันคำสั่งซื้อ</span></label><fieldset><legend className="text-sm font-medium">วิธีรับสินค้า *</legend><label className="mt-2 flex items-center gap-2 text-sm"><input type="radio" name="fulfillmentChoice" checked={fulfillment === "pickup"} onChange={() => setFulfillment("pickup")} />รับที่ร้าน</label><label className="mt-2 flex items-center gap-2 text-sm"><input type="radio" name="fulfillmentChoice" checked={fulfillment === "delivery"} onChange={() => setFulfillment("delivery")} />จัดส่ง</label></fieldset>{fulfillment === "delivery" && <label className="block text-sm font-medium">ที่อยู่จัดส่ง *<textarea name="address" autoComplete="street-address" maxLength={1000} required rows={3} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5" /></label>}{fulfillment === "pickup" && <input type="hidden" name="address" value="" />}<label className="block text-sm font-medium">หมายเหตุถึงร้าน<textarea name="note" maxLength={500} rows={2} placeholder="ช่วงเวลาที่สะดวกรับสาย หรือคำขอเพิ่มเติม" className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5" /></label><label className="absolute -left-[10000px] top-auto h-px w-px overflow-hidden" aria-hidden="true">Company<input name="company" tabIndex={-1} autoComplete="off" /></label><label className="flex items-start gap-2 text-xs leading-5 text-slate-600"><input type="checkbox" name="consent" required className="mt-1" /><span>ยินยอมให้ร้านใช้ชื่อ เบอร์โทร และที่อยู่ที่ให้ไว้ (กรณีจัดส่ง) เพื่อติดต่อและดำเนินการกับคำขอสั่งซื้อนี้ ข้อมูลจะยังไม่ถูกส่งจนกดปุ่มด้านล่าง</span></label><div className="border-t border-slate-100 pt-4"><div className="flex justify-between text-sm"><span>ยอดสินค้า</span><strong>{baht(subtotal)}</strong></div><p className="mt-1 text-xs leading-5 text-slate-500">ยอดยังไม่รวมค่าจัดส่ง (ถ้ามี) · ไม่เรียกเก็บเงินออนไลน์</p></div>{submitError && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800">{submitError}</p>}<button type="submit" disabled={!enabled || !loaded || quoteLoading || !!quoteError || missing.length > 0 || submitting} className="min-h-12 w-full rounded-lg bg-[#172b3d] px-5 py-3 text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-50">{submitting ? "กำลังส่งคำขอ…" : "ส่งคำขอสั่งซื้อให้ร้านยืนยัน"}</button><p className="text-center text-[11px] leading-5 text-slate-500">การส่งคำขอไม่ถือเป็นการยืนยันสต็อก ราคา หรือการชำระเงิน</p></form>
    </div>}
  </div>;
}
