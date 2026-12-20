import Link from 'next/link';

export default function CustomerLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-screen bg-[#f5f6f7] text-[#17202b]"><main>{children}</main><footer className="mt-16 bg-[#101c2a] px-5 py-10 text-white"><div className="mx-auto flex max-w-6xl flex-col gap-5 sm:flex-row sm:items-end sm:justify-between"><div><p className="text-sm font-bold">LAEM CHABANG INTER AUTO TIRE</p><p className="mt-2 text-xs text-slate-300">ดูแลทุกเส้นทาง ให้คุณขับขี่อย่างมั่นใจ</p></div><div className="flex gap-5 text-xs text-slate-300"><Link href="/privacy">นโยบายความเป็นส่วนตัว</Link><Link href="/terms">เงื่อนไขการใช้บริการ</Link></div></div></footer></div>;
}
