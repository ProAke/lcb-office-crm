"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

type Item = { href: string; label: string; badge?: string; icon: string };

const NAV: { section: string; items: Item[] }[] = [
  {
    section: "Cockpit",
    items: [
      {
        href: "/dashboard",
        label: "แดชบอร์ดกลาง",
        icon: "M3 12h4l3-7 4 14 3-7h4",
      },
      { href: "/statistics", label: "สถิติ", icon: "M4 20h16M6 17v-5m5 5V7m5 10V4" },
      { href: "/calendar", label: "ปฏิทินเผยแพร่", icon: "M4 6h16v14H4zM8 3v6m8-6v6M4 10h16" },
      { href: "/team", label: "พนักงานและทีมงาน", icon: "M16 20v-1a4 4 0 0 0-8 0v1M12 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z" },
      {
        href: "/service",
        label: "ศูนย์บริการ (จอง/งาน)",
        icon: "M14.7 6.3a4.5 4.5 0 1 0-6.4 6.4L3 18l3 3 5.3-5.3a4.5 4.5 0 0 0 6.4-6.4l-2.8 2.8-2.1-2.1 2.9-3.7z",
      },
      {
        href: "/chat",
        label: "AI ตอบแชท",
        badge: "AI",
        icon: "M4 5h16v10H9l-5 4V5zM8 9h8M8 12h5",
      },
    ],
  },
  {
    section: "CRM & การขาย",
    items: [
      {
        href: "/customers",
        label: "ลูกค้า (CRM)",
        icon: "M16 19v-1a4 4 0 0 0-8 0v1M12 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z",
      },
      { href: "/loyalty", label: "สะสมคะแนนสมาชิก", badge: "Ledger", icon: "M12 3v18m9-9H3m14.5-6.5a6 6 0 0 0-11 2M6.5 17.5a6 6 0 0 0 11-2" },
      { href: "/shop-orders", label: "คำขอซื้อออนไลน์", icon: "M3 4h2l2 12h11l2-8H6M9 20h.01M17 20h.01" },
      {
        href: "/products",
        label: "สินค้า & บริการ",
        icon: "M4 8l8-4 8 4v8l-8 4-8-4V8zM4 8l8 4m0 0l8-4m-8 4v8",
      },
      { href: "/news-admin", label: "ข่าวสารและกิจกรรม", icon: "M4 4h16v16H4zM7 8h10M7 12h10M7 16h6" },
      {
        href: "/promotions",
        label: "โปรโมชันรายเดือน",
        badge: "รายเดือน",
        icon: "M12 4l1.8 4.6L18 10.4l-4.2 1.8L12 17l-1.8-4.8L6 10.4l4.2-1.8L12 4zM19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9L19 15z",
      },
    ],
  },
  {
    section: "ช่องทางเผยแพร่",
    items: [
      { href: "/line-workspace", label: "บริการลูกค้าผ่าน LINE", icon: "M4 5h16v10H9l-5 4V5zM8 9h8M8 12h5" },
      {
        href: "/publish",
        label: "เผยแพร่ทุกช่องทาง",
        badge: "Hub",
        icon: "M12 3v10m0 0l-3.5-3.5M12 13l3.5-3.5M4 15v4h16v-4M7 19l5 2 5-2",
      },
      {
        href: "/line-rich-menu",
        label: "LINE Rich Menu",
        badge: "API",
        icon: "M4 5h16v10H8l-4 4V5z",
      },
    ],
  },
  {
    section: "ระบบ",
    items: [
      { href: "/settings", label: "ศูนย์การเชื่อมต่อ", icon: "M12 3v2m0 14v2M3 12h2m14 0h2M5.6 5.6l1.4 1.4m10 10 1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0z" },
    ],
  },
];

export default function SidebarNav() {
  const pathname = usePathname();

  return (
    <nav className="space-y-5">
      {NAV.map((group) => (
        <div key={group.section}>
          <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500">
            {group.section}
          </p>
          <ul className="space-y-1">
            {group.items.map((item) => {
              const active =
                pathname === item.href || pathname.startsWith(item.href + "/");
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={[
                      "group flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm transition",
                      active
                        ? "bg-[#efedfd] font-semibold text-[#6c5ce7]"
                        : "text-[#454a75] hover:bg-[#f3f4fb] hover:text-[#6c5ce7]",
                    ].join(" ")}
                  >
                    <svg
                      viewBox="0 0 24 24"
                      className="h-4 w-4 shrink-0 text-[#8e7cf3]"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d={item.icon} />
                    </svg>
                    <span className="truncate">{item.label}</span>
                    {item.badge ? (
                      <span className="ml-auto rounded bg-[#efedfd] px-1.5 py-0.5 text-[10px] font-semibold text-[#6c5ce7]">
                        {item.badge}
                      </span>
                    ) : null}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}
