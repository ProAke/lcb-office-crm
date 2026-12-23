import ShopCartPage from "@/components/ShopCartPage";
export const dynamic = "force-dynamic";
export const metadata = { title: "ตะกร้าสินค้า | Laem Chabang Inter Auto Tire" };
export default function CartPage() {
  return <section className="mx-auto max-w-7xl px-5 py-8 sm:py-12"><ShopCartPage enabled={process.env.SHOP_ORDERS_ENABLED === "true"} /></section>;
}
