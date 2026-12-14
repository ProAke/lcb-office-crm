import {publicNavigation} from '@/lib/public-navigation';
export const dynamic = 'force-dynamic';
export const metadata = {title:'ติดต่อเรา'};
export default function Contact() {
 const {facebook,contact} = publicNavigation();
 return <main className="mx-auto max-w-3xl space-y-7 px-5 py-12"><h1 className="text-3xl font-bold text-[#172b3d]">ติดต่อเรา</h1><section className="rounded-xl border border-slate-200 bg-white p-6"><h2 className="font-bold">ช่องทางติดต่อ</h2>{contact ? <a className="mt-3 inline-block text-blue-700 underline" href={contact} target="_blank" rel="noopener noreferrer">เปิดช่องทางติดต่อ ↗</a> : <p className="mt-3 text-sm text-slate-600">ยังไม่ได้ตั้งค่าช่องทางติดต่อ กรุณาลองใหม่ภายหลัง</p>}</section><section id="facebook" className="rounded-xl border border-slate-200 bg-white p-6"><h2 className="font-bold">แฟนเพจ Facebook</h2>{facebook ? <a className="mt-3 inline-block text-blue-700 underline" href={facebook} target="_blank" rel="noopener noreferrer">เปิดแฟนเพจ ↗</a> : <p className="mt-3 text-sm text-slate-600">ยังไม่ได้ตั้งค่าลิงก์แฟนเพจ กรุณาลองใหม่ภายหลัง</p>}</section></main>;
}
