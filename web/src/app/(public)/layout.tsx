import Link from "next/link";
export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-screen bg-[#f6f7fc] px-4 py-10 text-[#23264d]"><main className="mx-auto max-w-3xl rounded-2xl border border-[#e9ebf6] bg-white p-6 shadow-sm sm:p-10"><p className="text-sm font-semibold text-[#6c5ce7]">LCB OFFICE · Laem Chabang Inter Auto Tire</p>{children}<footer className="mt-10 flex gap-5 border-t border-[#e9ebf6] pt-5 text-sm text-[#6c5ce7]"><Link href="/privacy">นโยบายความเป็นส่วนตัว</Link><Link href="/terms">เงื่อนไขการใช้บริการ</Link></footer></main></div>;
}
