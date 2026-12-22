import { NextResponse } from "next/server";
import { channelConfig } from "@/lib/channel-config";
import { getSession } from "@/lib/session";

export const dynamic = "force-dynamic";
const ID = /^richmenu-[a-zA-Z0-9]+$/;
const DATA_API = "https://api-data.line.me/v2/bot";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getSession();
  if (!user) return NextResponse.json({ error: "กรุณาเข้าสู่ระบบ" }, { status: 401, headers: { "Cache-Control": "no-store" } });
  if (user.bootstrap) return NextResponse.json({ error: "บัญชีตั้งค่าเริ่มต้นไม่สามารถเชื่อมต่อช่องทางจริงได้" }, { status: 403, headers: { "Cache-Control": "no-store" } });

  const { id } = await params;
  if (!ID.test(id)) return NextResponse.json({ error: "รหัสเมนูไม่ถูกต้อง" }, { status: 400, headers: { "Cache-Control": "no-store" } });
  const token = channelConfig("line").token?.trim();
  if (!token) return NextResponse.json({ error: "ยังไม่ได้ตั้งค่า LINE_CHANNEL_ACCESS_TOKEN บนเซิร์ฟเวอร์" }, { status: 503, headers: { "Cache-Control": "no-store" } });

  try {
    const response = await fetch(`${DATA_API}/richmenu/${id}/content`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
      signal: AbortSignal.timeout(15000),
    });
    if (!response.ok) return NextResponse.json({ error: "โหลดภาพจาก LINE ไม่สำเร็จ ตรวจสอบ token และสถานะเมนู" }, { status: 502, headers: { "Cache-Control": "no-store" } });
    const contentType = response.headers.get("content-type")?.split(";")[0].trim().toLowerCase();
    if (contentType !== "image/jpeg" && contentType !== "image/png") return NextResponse.json({ error: "LINE ส่งรูปแบบภาพที่ไม่รองรับ" }, { status: 502, headers: { "Cache-Control": "no-store" } });
    const image = await response.arrayBuffer();
    if (image.byteLength === 0 || image.byteLength > 1024 * 1024) return NextResponse.json({ error: "ขนาดภาพจาก LINE ไม่ถูกต้อง" }, { status: 502, headers: { "Cache-Control": "no-store" } });
    return new NextResponse(image, { headers: { "Content-Type": contentType, "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" } });
  } catch {
    return NextResponse.json({ error: "เชื่อมต่อ LINE เพื่อโหลดภาพไม่สำเร็จ" }, { status: 502, headers: { "Cache-Control": "no-store" } });
  }
}
