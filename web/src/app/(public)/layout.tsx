import Link from 'next/link';
import {publicNavigation} from '@/lib/public-navigation';
export const dynamic = 'force-dynamic';
export default function PublicLayout({ children }: { children: React.ReactNode }) {
 const {facebook,contact,review} = publicNavigation();
 const items = [
  {label:'โปรโมชั่น',href:'/offers'},
  {label:'สินค้า/บริการ',href:'/shop'},
  {label:'สมาชิก / สะสมคะแนน',href:'/member'},
  {label:'ข่าวสาร',href:'/news'},
  {label:'รีวิว',href:review || '/reviews'},
  {label:'แฟนเพจ',href:facebook || '/contact#facebook'},
  {label:'ติดต่อเรา',href:contact || '/contact'},
 ];
 return <><header className="border-b border-slate-200 bg-white"><div className="mx-auto max-w-6xl px-5 py-4"><Link href="/offers" className="text-sm font-bold tracking-wide text-[#172b3d]">LAEM CHABANG INTER AUTO TIRE</Link><nav aria-label="เมนูลูกค้า" className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm font-medium text-[#263d50]">{items.map(item=><Link key={item.label} href={item.href} className="inline-flex min-h-11 items-center hover:text-[#a16b0c] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a16b0c]">{item.label}</Link>)}</nav></div></header>{children}</>;
}
