import { NextResponse } from "next/server";
import { MEMBER_COOKIE, loginConfig } from "@/lib/line/member-login";
export async function POST() {
  const config = loginConfig();
  if (!config) return new NextResponse("ไม่พร้อมใช้งาน", { status: 503 });
  const response = NextResponse.redirect(new URL("/member", config.origin), 303);
  response.cookies.set(MEMBER_COOKIE, "", { httpOnly: true, sameSite: "lax", path: "/", maxAge: 0 });
  response.headers.set("Cache-Control", "no-store");
  return response;
}
