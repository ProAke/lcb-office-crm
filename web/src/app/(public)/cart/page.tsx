import ShopCartPage from "@/components/ShopCartPage";
import PublicPageHero from "@/components/PublicPageHero";
export const dynamic = "force-dynamic";
export const metadata = { title: "ตะกร้าสินค้า | Laem Chabang Inter Auto Tire" };
export default function CartPage() {
  return <><PublicPageHero eyebrow="ONLINE SHOPPING" title="ตรวจสอบตะกร้าสินค้า" description="ตรวจราคา เลือกรับที่ร้านหรือจัดส่ง แล้วส่งคำขอให้ทีมงานติดต่อกลับเพื่อยืนยันสินค้าและรายละเอียด" image="workshop"/><section className="mx-auto max-w-7xl px-5 py-8 sm:py-12"><ShopCartPage enabled={process.env.SHOP_ORDERS_ENABLED === "true"} /></section></>;
}
