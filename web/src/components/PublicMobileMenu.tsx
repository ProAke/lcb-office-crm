'use client';

import Link from 'next/link';
import { useRef, useState } from 'react';

type MenuItem = { label: string; href: string };

export default function PublicMobileMenu({ items }: { items: MenuItem[] }) {
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);

  return <div className="relative lg:hidden" onKeyDown={event => {
    if (event.key === 'Escape' && open) {
      setOpen(false);
      button.current?.focus();
    }
  }}>
    <button ref={button} type="button" aria-expanded={open} aria-controls="public-mobile-navigation" aria-label={open ? 'ปิดเมนูนำทาง' : 'เปิดเมนูนำทาง'} onClick={() => setOpen(value => !value)} className="flex min-h-11 min-w-11 items-center justify-center rounded-lg border border-white/25 px-3 text-white hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f6bf53]">
      <svg aria-hidden="true" viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">{open ? <path d="m6 6 12 12M18 6 6 18" /> : <path d="M4 6h16M4 12h16M4 18h16" />}</svg>
    </button>
    {open && <nav id="public-mobile-navigation" aria-label="เมนูลูกค้า" className="absolute right-0 top-full z-50 mt-2 w-[min(18rem,calc(100vw-2rem))] overflow-hidden rounded-xl border border-white/10 bg-[#101c2a] p-2 shadow-xl">
      {items.map(item => <Link key={item.label} href={item.href} onClick={() => setOpen(false)} className="flex min-h-12 items-center rounded-lg px-4 py-2 text-sm font-medium text-white/90 hover:bg-white/10 hover:text-[#f6bf53] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#f6bf53]">{item.label}</Link>)}
    </nav>}
  </div>;
}
