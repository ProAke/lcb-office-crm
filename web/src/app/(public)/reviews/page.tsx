import { googleReviews } from '@/lib/google-reviews';
import { publicNavigation } from '@/lib/public-navigation';
import PublicPageHero from '@/components/PublicPageHero';
export const dynamic = 'force-dynamic';
export const metadata = { title: 'รีวิวจากลูกค้า' };

export default async function Reviews() {
  const google = await googleReviews(), { review } = publicNavigation();
  return <>
    <PublicPageHero eyebrow="CUSTOMER STORIES" title="เสียงจากผู้ใช้บริการ" description="อ่านความคิดเห็นจากลูกค้าและแบ่งปันประสบการณ์การใช้บริการกับเรา" image="people">
      {review && <a href={review} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center justify-center rounded-lg bg-[#f6bf53] px-5 py-3 text-sm font-bold text-[#142638]">เขียนรีวิวบน Google Maps ↗</a>}
    </PublicPageHero>
    <main className="mx-auto max-w-7xl px-5 py-10 sm:px-8 sm:py-14 lg:px-12">
      {!google ? <p className="rounded-xl bg-white p-6 text-sm text-slate-600">ยังไม่สามารถแสดงรีวิว Google Maps ได้ในขณะนี้</p> : google.reviews.length ? <><div className="mb-6 border-b border-slate-200 pb-4"><p className="text-xs font-bold tracking-[.18em] text-[#a16b0c]">GOOGLE MAPS</p><h2 className="mt-1 text-xl font-bold text-[#172b3d]">รีวิวจากลูกค้า</h2><p className="mt-2 text-xs text-slate-500">รีวิวที่ Google ส่งมา เรียงตามวันที่ล่าสุดในชุดข้อมูลนี้</p></div><div className="grid gap-4 md:grid-cols-2">{google.reviews.map((item, index) => <article key={index} className="rounded-xl border border-slate-200 bg-white p-5"><p className="font-bold">{item.authorUri.startsWith('https://www.google.com/maps/') ? <a href={item.authorUri} target="_blank" rel="noopener noreferrer" className="underline">{item.author}</a> : item.author}</p><p className="mt-1 text-sm text-[#a16b0c]">{'★'.repeat(Math.max(0, Math.min(5, Math.round(item.rating))))} <span className="text-xs text-slate-500">{item.relative}</span></p><p className="mt-3 whitespace-pre-wrap break-words text-sm leading-6">{item.text}</p><p className="mt-3 text-xs text-slate-500">รีวิวจาก Google Maps</p></article>)}</div></> : <p className="rounded-xl bg-white p-6 text-sm text-slate-500">Google ยังไม่มีรีวิวที่ส่งมาแสดง</p>}
    </main>
  </>;
}
