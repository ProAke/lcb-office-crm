import Image from "next/image";
import Link from "next/link";
import PublicPageHero from "@/components/PublicPageHero";
export const metadata = { title: "เกี่ยวกับเรา | Laem Chabang Inter Auto Tire" };

const care = "/images/member-benefits.png";
const workshop = "/images/service-login.jpg";

export default function AboutPage() {
  return <>
    <PublicPageHero eyebrow="ABOUT LCB INTER AUTO TIRE" title="ดูแลรถครบวงจร ใส่ใจทุกการเดินทาง" description="ศูนย์บริการยางรถยนต์และดูแลรถยนต์ ที่พร้อมให้คำแนะนำและบริการโดยคำนึงถึงความเหมาะสมกับรถและการใช้งานของคุณ" image="people">
      <Link href="/shop" className="inline-flex min-h-12 items-center justify-center rounded-lg bg-[#f6bf53] px-5 py-3 text-sm font-bold text-[#142638] transition hover:bg-[#ffd373]">เลือกชมสินค้า</Link>
      <Link href="/contactus" className="inline-flex min-h-12 items-center justify-center rounded-lg border border-white/50 bg-white/5 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/15">ติดต่อเรา</Link>
    </PublicPageHero>

    <main>
      <section className="bg-white py-12 sm:py-16 lg:py-20"><div className="mx-auto grid max-w-7xl items-center gap-8 px-5 sm:px-8 lg:grid-cols-2 lg:gap-14 lg:px-12"><div className="relative aspect-[4/3] overflow-hidden rounded-sm bg-slate-100"><Image src={care} alt="ทีมงานให้คำแนะนำเกี่ยวกับการดูแลรถ" fill priority sizes="(max-width: 1024px) 100vw, 50vw" className="object-cover" /></div><div className="max-w-xl py-3 lg:py-8"><p className="text-xs font-bold tracking-[.2em] text-[#a36d10]">CARE WITH CONFIDENCE</p><h2 className="mt-3 text-2xl font-bold leading-snug text-[#172b3d] sm:text-3xl">คุ้มครบรอบ อุ่นใจทุกการเดินทาง</h2><p className="mt-5 text-sm leading-7 text-slate-600 sm:text-base sm:leading-8">เราเชื่อว่าการดูแลรถที่ดีเริ่มจากการรับฟังความต้องการ อธิบายข้อมูลอย่างเข้าใจง่าย และช่วยให้ลูกค้าพิจารณาทางเลือกได้อย่างเหมาะสม ไม่ว่าจะเป็นยางรถยนต์หรือบริการดูแลรถตามการใช้งาน</p><p className="mt-4 text-sm leading-7 text-slate-600 sm:text-base sm:leading-8">รายละเอียดสินค้า ราคา และความพร้อมให้บริการอาจเปลี่ยนแปลงได้ ทีมงานพร้อมตรวจสอบข้อมูลล่าสุดและยืนยันก่อนเข้ารับบริการหรือสั่งซื้อทุกครั้ง</p></div></div></section>

      <section className="bg-[#f6f7f8] py-12 sm:py-16 lg:py-20"><div className="mx-auto grid max-w-7xl items-center gap-8 px-5 sm:px-8 lg:grid-cols-2 lg:gap-14 lg:px-12"><div className="order-2 max-w-xl py-3 lg:order-1 lg:py-8"><p className="text-xs font-bold tracking-[.2em] text-[#a36d10]">SERVICE &amp; ATTENTION</p><h2 className="mt-3 text-2xl font-bold leading-snug text-[#172b3d] sm:text-3xl">ใส่ใจทุกขั้นตอน ด้วยบริการที่เข้าใจรถ</h2><p className="mt-5 text-sm leading-7 text-slate-600 sm:text-base sm:leading-8">ตั้งแต่การเลือกสินค้าไปจนถึงการเข้ารับบริการ เรามุ่งให้ข้อมูลที่ชัดเจนและประสานงานอย่างใส่ใจ ลูกค้าสามารถสอบถามรายละเอียด นัดหมายล่วงหน้า หรือเลือกชมสินค้าจากช่องทางออนไลน์ได้</p><p className="mt-4 text-sm leading-7 text-slate-600 sm:text-base sm:leading-8">ก่อนเดินทางหรือยืนยันคำสั่งซื้อ กรุณาติดต่อร้านเพื่อตรวจสอบคิว สต็อก ราคา ค่าจัดส่ง และเงื่อนไขที่เกี่ยวข้อง</p><div className="mt-6 flex flex-wrap gap-3"><Link href="/shop" className="rounded-lg bg-[#172b3d] px-5 py-3 text-sm font-semibold text-white hover:bg-[#25435c]">เลือกชมสินค้า</Link><Link href="/contactus" className="rounded-lg border border-slate-300 px-5 py-3 text-sm font-semibold text-[#172b3d] hover:bg-white">สอบถามบริการ</Link></div></div><div className="relative order-1 aspect-[4/3] overflow-hidden rounded-sm bg-slate-200 lg:order-2"><Image src={workshop} alt="ช่างกำลังตรวจและดูแลล้อรถยนต์ภายในศูนย์บริการ" fill sizes="(max-width: 1024px) 100vw, 50vw" className="object-cover" /></div></div></section>

      <section className="bg-[#152739] px-5 py-12 text-white sm:px-8 sm:py-16 lg:px-12"><div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-5 sm:flex-row sm:items-center"><div><p className="text-xs font-bold tracking-[.2em] text-[#f6bf53]">READY WHEN YOU ARE</p><h2 className="mt-2 text-2xl font-bold sm:text-3xl">พร้อมดูแลรถของคุณ</h2><p className="mt-2 max-w-2xl text-sm leading-7 text-white/75">เลือกดูข้อมูลบริการและติดต่อทีมงานเพื่อสอบถามรายละเอียดเพิ่มเติม</p></div><Link href="/contactus" className="inline-flex min-h-12 shrink-0 items-center justify-center rounded-lg bg-[#f6bf53] px-6 py-3 text-sm font-bold text-[#142638] hover:bg-[#ffd373]">ช่องทางติดต่อ</Link></div></section>
    </main>
  </>;
}
