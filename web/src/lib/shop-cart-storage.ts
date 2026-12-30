export type StoredCartLine = { id: number; quantity: number };
export const SHOP_CART_KEY = "lcb_shop_cart_v1";
export const SHOP_CART_EVENT = "lcb-shop-cart-updated";

export function readShopCart(): StoredCartLine[] {
  if (typeof window === "undefined") return [];
  try {
    const value: unknown = JSON.parse(window.localStorage.getItem(SHOP_CART_KEY) ?? "[]");
    if (!Array.isArray(value)) return [];
    const seen = new Set<number>();
    return value.flatMap((line): StoredCartLine[] => {
      if (!line || typeof line !== "object") return [];
      const { id, quantity } = line as Record<string, unknown>;
      if (!Number.isSafeInteger(id) || Number(id) < 1 || !Number.isSafeInteger(quantity) || Number(quantity) < 1 || Number(quantity) > 50 || seen.has(Number(id))) return [];
      seen.add(Number(id));
      return [{ id: Number(id), quantity: Number(quantity) }];
    }).slice(0, 20);
  } catch { return []; }
}

export function writeShopCart(cart: StoredCartLine[]): boolean {
  if (typeof window === "undefined") return false;
  try {
    window.localStorage.setItem(SHOP_CART_KEY, JSON.stringify(cart));
    window.dispatchEvent(new Event(SHOP_CART_EVENT));
    return true;
  } catch {
    return false;
  }
}

export function updateCartQuantity(cart: StoredCartLine[], id: number, quantity: number) {
  if (!Number.isSafeInteger(quantity) || quantity < 1 || quantity > 50) return cart;
  const next = cart.map(line => line.id === id ? { ...line, quantity } : line);
  writeShopCart(next);
  return next;
}
