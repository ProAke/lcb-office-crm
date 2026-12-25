import { publicNavigation } from '@/lib/public-navigation';
import PublicPageHero from '@/components/PublicPageHero';
export const dynamic = 'force-dynamic';
export const metadata = { title: 'ติดต่อเรา' };
export default function Contact() {
  const { facebook, contact } = publicNavigation();
  return <>
    <PublicPageHero eyebrow="GET IN TOUCH" title="ติดต่อทีมงานของเรา" description="สอบถามข้อมูลสินค้า การเข้ารับบริการ และรายละเอียดต่าง ๆ ก่อนเดินทางหรือสั่งซื้อ" image="workshop" />
    <main className="mx-auto grid max-w-7xl gap-5 px-5 py-10 sm:grid-cols-2 sm:px-8 sm:py-14 lg:px-12">
      <section className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8"><p className="text-xs font-bold tracking-[.18em] text-[#a16b0c]">CONTACT CHANNEL</p><h2 className="mt-2 text-xl font-bold">ช่องทางติดต่อ</h2>{contact ? <a className="mt-4 inline-flex min-h-11 items-center rounded-lg bg-[#172b3d] px-5 py-3 text-sm font-semibold text-white" href={contact} target="_blank" rel="noopener noreferrer">เปิดช่องทางติดต่อ ↗</a> : <p className="mt-3 text-sm leading-7 text-slate-600">ยังไม่ได้ตั้งค่าช่องทางติดต่อ กรุณาลองใหม่ภายหลัง</p>}</section>
      <section id="facebook" className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8"><p className="text-xs font-bold tracking-[.18em] text-[#a16b0c]">SOCIAL</p><h2 className="mt-2 text-xl font-bold">แฟนเพจ Facebook</h2>{facebook ? <a className="mt-4 inline-flex min-h-11 items-center rounded-lg border border-slate-300 px-5 py-3 text-sm font-semibold text-[#172b3d]" href={facebook} target="_blank" rel="noopener noreferrer">เปิดแฟนเพจ ↗</a> : <p className="mt-3 text-sm leading-7 text-slate-600">ยังไม่ได้ตั้งค่าลิงก์แฟนเพจ กรุณาลองใหม่ภายหลัง</p>}</section>
      <p className="text-xs leading-6 text-slate-500 sm:col-span-2">รายละเอียดเวลาเปิดทำการและช่องทางอื่น ๆ จะแสดงเมื่อร้านยืนยันข้อมูลแล้ว</p>
    </main>
  </>;
}
