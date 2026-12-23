"use client";

import Link from "next/link";
import { useState } from "react";

const pages = [
  ["แดชบอร์ด ภาพรวม", "/dashboard"], ["สถิติ", "/statistics"], ["ปฏิทิน เผยแพร่ โปรโมชั่น ข่าวสาร", "/calendar"],
  ["ทีมงาน พนักงาน", "/team"], ["ศูนย์บริการ จอง งาน", "/service"],
  ["ลูกค้า CRM", "/customers"], ["สินค้า บริการ", "/products"], ["คำขอซื้อออนไลน์ คำสั่งซื้อ", "/shop-orders"],
  ["โปรโมชั่น", "/promotions"], ["แชท AI", "/chat"],
  ["LINE Rich Menu", "/line-rich-menu"], ["การตั้งค่า การเชื่อมต่อ", "/settings"],
];

export default function WorkspaceSearch() {
  const [query, setQuery] = useState("");
  const matches = query.trim() ? pages.filter(([label]) => label.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase())) : [];
  return <div className="relative w-full max-w-xs">
    <label className="sr-only" htmlFor="workspace-search">ค้นหาเมนูระบบ</label>
    <input id="workspace-search" value={query} onChange={event => setQuery(event.target.value)} autoComplete="off" placeholder="ค้นหาเมนูในระบบ…" className="w-full rounded-xl border border-[#e9ebf6] bg-[#f6f7fc] px-3 py-2 text-xs text-[#23264d] outline-none focus:border-[#8e7cf3] focus:ring-2 focus:ring-[#efedfd]" />
    {query.trim() && <div className="absolute top-full z-30 mt-1 w-full rounded-xl border border-[#e9ebf6] bg-white p-1 shadow-lg">{matches.length ? matches.map(([label, href]) => <Link key={href} href={href} onClick={() => setQuery("")} className="block rounded-lg px-3 py-2 text-xs text-[#454a75] hover:bg-[#efedfd] hover:text-[#6c5ce7]">{label}</Link>) : <p className="px-3 py-2 text-xs text-[#737a9e]">ไม่พบเมนู</p>}<p className="border-t border-[#e9ebf6] px-3 py-2 text-[10px] text-[#737a9e]">ค้นหาเฉพาะเมนู ไม่ใช่ข้อมูลลูกค้า</p></div>}
  </div>;
}
