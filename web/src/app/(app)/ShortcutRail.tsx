"use client";
import Link from "next/link";
import BrandLogo from "@/components/BrandLogo";
import { usePathname } from "next/navigation";
const links = [
  { href: "/dashboard", label: "ภาพรวม", color: "#ed5c9b", icon: "M3 12h4l3-7 4 14 3-7h4" },
  { href: "/calendar", label: "ปฏิทิน", color: "#6c5ce7", icon: "M4 6h16v14H4zM8 3v6m8-6v6M4 10h16" },
  { href: "/service", label: "บริการ", color: "#ff9a5a", icon: "M14.7 6.3a4.5 4.5 0 1 0-6.4 6.4L3 18l3 3 5.3-5.3" },
  { href: "/team", label: "ทีมงาน", color: "#22b995", icon: "M16 20v-1a4 4 0 0 0-8 0v1M12 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z" },
  { href: "/chat", label: "AI แชท", color: "#3ba7ff", icon: "M4 5h16v10H9l-5 4V5zM8 9h8M8 12h5" },
  { href: "/settings", label: "ตั้งค่า", color: "#8a8fb1", icon: "M12 3v2m0 14v2M3 12h2m14 0h2M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0z" },
];
export default function ShortcutRail() {
  const path = usePathname();
  return <nav aria-label="ทางลัดหลัก" className="sticky top-0 hidden h-screen w-[74px] shrink-0 flex-col items-center gap-2 border-r border-[#e9ebf6] bg-white py-4 lg:flex">
    <Link href="/dashboard" aria-label="Cockpit — ศูนย์บริหารงานบริการ" className="mb-3 grid h-[42px] w-[42px] place-items-center overflow-hidden rounded-xl bg-white shadow-md"><BrandLogo className="h-8 w-10 sm:h-8 sm:w-10 object-left" /></Link>
    {links.map(item => <Link key={item.href} href={item.href} aria-current={path === item.href ? "page" : undefined} style={{color: item.color}} className={`flex h-12 w-14 flex-col items-center justify-center gap-0.5 rounded-xl hover:bg-[#f3f4fb] ${path === item.href ? "bg-[#efedfd] font-semibold" : ""}`}><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5"><path d={item.icon} /></svg><span className="text-[10px]">{item.label}</span></Link>)}
  </nav>;
}
