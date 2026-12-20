import Link from 'next/link';
import { publicNavigation } from '@/lib/public-navigation';

export const dynamic = 'force-dynamic';

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  const { facebook, review } = publicNavigation();
  const items = [
    { label: 'โปรโมชั่น', href: '/offers' },
    { label: 'สินค้า/บริการ', href: '/shop' },
    { label: 'สมาชิก / สะสมคะแนน', href: '/member' },
    { label: 'ข่าวสาร', href: '/news' },
    { label: 'รีวิว', href: review },
    { label: 'แฟนเพจ', href: facebook },
    { label: 'ติดต่อเรา', href: '/contactus' },
  ];

  return <>
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#101c2a] text-white shadow-sm">
      <div className="mx-auto flex min-h-16 max-w-7xl items-center justify-between gap-4 px-4 py-2.5 sm:px-5">
        <Link href="/offers" className="flex min-w-0 items-center gap-2.5 rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#f6bf53]" aria-label="Laem Chabang Inter Auto Tire — หน้าหลัก">
          <span aria-hidden="true" className="grid h-10 w-11 shrink-0 place-items-center rounded-md bg-[#f2ac28] text-sm font-black italic text-[#102033]">LCB</span>
          <span className="text-[10px] font-bold uppercase leading-tight tracking-[.12em] sm:text-[11px]">Laem Chabang<br /><span className="text-[#e7b74e]">Inter Auto Tire</span></span>
        </Link>

        <nav aria-label="เมนูลูกค้า" className="hidden items-center gap-1 lg:flex">
          {items.map(item => <Link key={item.label} href={item.href} className="inline-flex min-h-11 items-center whitespace-nowrap rounded-lg px-2.5 text-xs font-medium text-white/90 transition hover:bg-white/10 hover:text-[#f6bf53] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f6bf53] xl:px-3 xl:text-sm">{item.label}</Link>)}
        </nav>

        <details className="relative lg:hidden">
          <summary aria-label="เปิดเมนูนำทาง" className="flex min-h-11 min-w-11 cursor-pointer list-none items-center justify-center rounded-lg border border-white/25 px-3 text-white hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f6bf53] [&::-webkit-details-marker]:hidden">
            <svg aria-hidden="true" viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M4 6h16M4 12h16M4 18h16" /></svg>
            <span className="sr-only">เมนู</span>
          </summary>
          <nav aria-label="เมนูลูกค้า" className="absolute right-0 top-full z-50 mt-2 w-[min(18rem,calc(100vw-2rem))] overflow-hidden rounded-xl border border-white/10 bg-[#101c2a] p-2 shadow-xl">
            {items.map(item => <Link key={item.label} href={item.href} className="flex min-h-12 items-center rounded-lg px-4 py-2 text-sm font-medium text-white/90 hover:bg-white/10 hover:text-[#f6bf53] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#f6bf53]">{item.label}</Link>)}
          </nav>
        </details>
      </div>
    </header>
    {children}
  </>;
}
