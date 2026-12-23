"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { readShopCart, writeShopCart, SHOP_CART_EVENT } from "@/lib/shop-cart-storage";

export function AddToCartButton({ productId, disabled = false }: { productId: number; disabled?: boolean }) {
  const [added, setAdded] = useState(false);
  function add() {
    const cart = readShopCart();
    const current = cart.find(line => line.id === productId);
    if (current) {
      if (current.quantity >= 50) { setAdded(false); return; }
      current.quantity += 1;
      writeShopCart([...cart]);
    } else if (cart.length < 20) {
      writeShopCart([...cart, { id: productId, quantity: 1 }]);
    } else { setAdded(false); return; }
    setAdded(true);
  }
  return <div className="mt-3 flex items-center gap-2"><button type="button" disabled={disabled} onClick={add} className="min-h-10 flex-1 rounded-lg bg-[#172b3d] px-3 py-2 text-xs font-semibold text-white hover:bg-[#27435a] disabled:cursor-not-allowed disabled:bg-slate-400">{disabled ? "สอบถามราคา" : added ? "เพิ่มลงตะกร้าแล้ว ✓" : "ใส่ตะกร้า"}</button><Link href="/cart" aria-label="ไปที่ตะกร้าสินค้า" className="grid min-h-10 min-w-10 place-items-center rounded-lg border border-slate-300 text-lg text-[#172b3d] hover:bg-slate-50">🛒</Link></div>;
}

export function ShopCartLink() {
  const [count, setCount] = useState(0);
  useEffect(() => {
    const update = () => setCount(readShopCart().reduce((sum, line) => sum + line.quantity, 0));
    update();
    window.addEventListener(SHOP_CART_EVENT, update);
    window.addEventListener("storage", update);
    return () => { window.removeEventListener(SHOP_CART_EVENT, update); window.removeEventListener("storage", update); };
  }, []);
  return <Link href="/cart" className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-[#f6bf53] px-4 py-2 text-sm font-bold text-[#152739]">ตะกร้า <span className="rounded-full bg-[#152739] px-2 py-0.5 text-xs text-white" aria-label={`${count} ชิ้น`}>{count}</span></Link>;
}
