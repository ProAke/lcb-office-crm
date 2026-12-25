export default function PublicInfoLayout({ children }: { children: React.ReactNode }) {
  return <div className="bg-[#f6f7fc] px-4 py-8 text-[#23264d] sm:py-12"><main className="mx-auto max-w-4xl rounded-2xl border border-[#e9ebf6] bg-white p-6 shadow-sm sm:p-10">{children}</main></div>;
}
