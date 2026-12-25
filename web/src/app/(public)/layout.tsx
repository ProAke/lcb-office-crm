import Link from 'next/link';
import PublicMobileMenu from '@/components/PublicMobileMenu';
import { ShopCartLink } from '@/components/ShopCartControls';
import { publicNavigation } from '@/lib/public-navigation';
import PublicFooter from '@/components/PublicFooter';

export const dynamic = 'force-dynamic';

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  const { review, maps } = publicNavigation();
  const items = [
    { label: 'โปรโมชั่น', href: '/offers' },
    { label: 'สินค้า', href: '/shop' },
    { label: 'รีวิว', href: review },
    { label: 'สะสมคะแนน', href: 'https://office.laemchabanginterautotire.com/tirepointplus/' },
    { label: 'แผนที่ร้าน', href: maps },
    { label: 'ติดต่อเรา', href: '/contactus' },
    { label: 'เกี่ยวกับเรา', href: '/about' },
  ];

  return <>
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#101c2a] text-white shadow-sm">
      <div className="mx-auto flex min-h-16 max-w-7xl items-center justify-between gap-4 px-4 py-2.5 sm:px-5">
        <Link href="/about" className="flex min-w-0 items-center gap-2.5 rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#f6bf53]" aria-label="Laem Chabang Inter Auto Tire — หน้าหลัก">
          <span aria-hidden="true" className="grid h-10 w-11 shrink-0 place-items-center rounded-md bg-[#f2ac28] text-sm font-black italic text-[#102033]">LCB</span>
          <span className="text-[10px] font-bold uppercase leading-tight tracking-[.12em] sm:text-[11px]">Laem Chabang<br /><span className="text-[#e7b74e]">Inter Auto Tire</span></span>
        </Link>

        <nav aria-label="เมนูลูกค้า" className="hidden items-center gap-1 lg:flex">
          {items.map(item => <Link key={item.label} href={item.href} className="inline-flex min-h-11 items-center whitespace-nowrap rounded-lg px-2.5 text-xs font-medium text-white/90 transition hover:bg-white/10 hover:text-[#f6bf53] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f6bf53] xl:px-3 xl:text-sm">{item.label}</Link>)}
        </nav>

        <div className="flex shrink-0 items-center gap-2"><ShopCartLink /><PublicMobileMenu items={items} /></div>
      </div>
    </header>
    {children}
    <PublicFooter />
  </>;
}
