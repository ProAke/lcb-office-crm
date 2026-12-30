import Link from "next/link";
import BrandLogo from "@/components/BrandLogo";

const columns = [
  { title: "สินค้าและบริการ", links: [["ยางรถยนต์และสินค้า", "/shop"], ["โปรโมชั่น", "/offers"], ["ตะกร้าสินค้า", "/cart"]] },
  { title: "ลูกค้า", links: [["TirePoint+ สมาชิกและคะแนน", "/member"], ["รีวิวจากลูกค้า", "/reviews"]] },
  { title: "ช่วยเหลือและข้อมูล", links: [["ข่าวสารและกิจกรรม", "/news"], ["ติดต่อเรา", "/contactus"], ["นโยบายความเป็นส่วนตัว", "/privacy"], ["เงื่อนไขการใช้บริการ", "/terms"]] },
] as const;

export default function PublicFooter() {
  return <footer className="mt-0 bg-[#111820] text-white">
    <div className="border-b border-white/15"><div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-4 sm:px-8"><Link href="/" aria-label="Cockpit — หน้าแรก" className="inline-flex rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#f6bf53]"><BrandLogo /></Link><p className="text-xs text-white/75">ดูแลทุกเส้นทาง ให้คุณขับขี่อย่างมั่นใจ</p></div></div>
    <div className="mx-auto grid max-w-7xl gap-8 px-5 py-9 sm:grid-cols-2 sm:px-8 lg:grid-cols-3">{columns.map(column => <section key={column.title}><h2 className="border-b border-white/20 pb-3 text-sm font-bold">{column.title}</h2><ul className="mt-3 grid gap-2">{column.links.map(([label, href]) => <li key={href}><Link href={href} className="text-xs text-white/70 transition hover:text-[#f6bf53]">{label}</Link></li>)}</ul></section>)}</div>
    <div className="border-t border-white/10"><div className="mx-auto flex max-w-7xl flex-wrap justify-between gap-2 px-5 py-4 text-[10px] text-white/45 sm:px-8"><span>© {new Date().getFullYear()} Laem Chabang Inter Auto Tire</span><span>ข้อมูลบริการและราคายืนยันกับร้านก่อนใช้บริการ</span></div></div>
  </footer>;
}
