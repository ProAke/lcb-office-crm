import { NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { saveChannelConfig, channelConfig } from "@/lib/channel-config";

export const dynamic = "force-dynamic";

const LINE_API = "https://api.line.me/v2/bot";
const DEFAULT_ENDPOINT = "https://app.laemchabanginterautotire.com/api/webhooks/line";

function sameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  const host = request.headers.get("host");
  try {
    if (!origin || !host) return false;
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

async function lineFetch(token: string, path: string, method = "GET", body?: unknown) {
  const response = await fetch(`${LINE_API}${path}`, {
    method,
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
    cache: "no-store",
  });
  const text = await response.text();
  let parsed: unknown = null;
  try { parsed = JSON.parse(text); } catch { parsed = text.slice(0, 200); }
  return { ok: response.ok, status: response.status, data: parsed };
}

/**
 * ตั้งค่า/ทดสอบช่องทางผ่าน route handler แทน server action
 * เหตุผล: บนโฮสต์ Passenger server action ล่มทุกครั้ง (error boundary) แต่ route handler ทำงานปกติ
 */
export async function POST(request: Request) {
  if (!sameOrigin(request)) return NextResponse.json({ error: "คำขอไม่ถูกต้อง" }, { status: 403 });
  const user = await getSession();
  if (user?.role !== "admin") return NextResponse.json({ error: "เฉพาะผู้ดูแลระบบเท่านั้น" }, { status: 403 });

  let body: Record<string, unknown>;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "ข้อมูลไม่ถูกต้อง" }, { status: 400 }); }

  const action = typeof body.action === "string" ? body.action : "save";

  if (action === "save") {
    const channel = body.channel;
    if (channel !== "line" && channel !== "facebook") return NextResponse.json({ error: "ช่องทางไม่ถูกต้อง" }, { status: 400 });
    const token = typeof body.token === "string" ? body.token : "";
    const secret = typeof body.secret === "string" ? body.secret : undefined;
    const pageId = typeof body.pageId === "string" ? body.pageId : undefined;
    if (!token.trim() && !secret?.trim() && !pageId?.trim()) return NextResponse.json({ error: "กรอกค่าอย่างน้อยหนึ่งช่อง" }, { status: 400 });
    try {
      saveChannelConfig(channel, { token, secret, pageId });
      return NextResponse.json({ ok: true, message: "บันทึกแล้ว · กดทดสอบค่าที่บันทึกไว้" });
    } catch {
      return NextResponse.json({ error: "บันทึกไม่สำเร็จ · ตรวจรูปแบบค่าและสิทธิ์เขียนไฟล์บนเซิร์ฟเวอร์" }, { status: 500 });
    }
  }

  if (action === "test") {
    const channel = body.channel;
    if (channel === "line") {
      const token = channelConfig("line").token?.trim();
      if (!token) return NextResponse.json({ error: "ยังไม่มี Channel Access Token" }, { status: 400 });
      const result = await lineFetch(token, "/info");
      if (!result.ok) return NextResponse.json({ error: `token ใช้ไม่ได้ (LINE ตอบ ${result.status})` }, { status: 400 });
      const info = result.data as { displayName?: string; basicId?: string };
      return NextResponse.json({ ok: true, message: `token ใช้ได้ · ${info.displayName ?? "-"} (${info.basicId ?? "-"})` });
    }
    if (channel === "facebook") {
      const cfg = channelConfig("facebook");
      if (!cfg.token?.trim() || !cfg.pageId?.trim()) return NextResponse.json({ error: "ยังตั้งค่า Facebook ไม่ครบ" }, { status: 400 });
      const result = await fetch(`https://graph.facebook.com/v20.0/${cfg.pageId}?fields=name&access_token=${encodeURIComponent(cfg.token)}`, { cache: "no-store" });
      const data = (await result.json().catch(() => ({}))) as { name?: string; error?: { message?: string } };
      if (!result.ok) return NextResponse.json({ error: `ทดสอบไม่สำเร็จ · ${data.error?.message ?? `Facebook ตอบ ${result.status}`}` }, { status: 400 });
      return NextResponse.json({ ok: true, message: `เชื่อมต่อได้ · เพจ ${data.name ?? cfg.pageId}` });
    }
    return NextResponse.json({ error: "ช่องทางไม่ถูกต้อง" }, { status: 400 });
  }

  if (action === "webhook") {
    const cfg = channelConfig("line");
    const token = cfg.token?.trim();
    if (!token) return NextResponse.json({ error: "ยังไม่มี Channel Access Token · บันทึกค่าก่อน" }, { status: 400 });
    if (!cfg.secret?.trim()) return NextResponse.json({ error: "ยังไม่มี Channel Secret · webhook จะตอบ 401 ทุกครั้ง" }, { status: 400 });
    const base = (process.env.APP_BASE_URL || "").replace(/\/+$/, "");
    const raw = typeof body.endpoint === "string" && body.endpoint.trim() ? body.endpoint.trim() : `${base || "https://app.laemchabanginterautotire.com"}/api/webhooks/line`;
    const endpoint = raw.startsWith("https://") ? raw : DEFAULT_ENDPOINT;
    const put = await lineFetch(token, "/channel/webhook/endpoint", "PUT", { endpoint });
    if (!put.ok) return NextResponse.json({ error: `ตั้ง webhook ไม่สำเร็จ (LINE ตอบ ${put.status})` }, { status: 400 });
    const test = await lineFetch(token, "/channel/webhook/test", "POST", { endpoint });
    const result = test.data as { success?: boolean; reason?: string; detail?: string; statusCode?: number };
    if (result?.success === true) return NextResponse.json({ ok: true, message: `ตั้ง webhook สำเร็จและทดสอบผ่าน · ${endpoint}` });
    const detail = [result?.reason, result?.detail, typeof result?.statusCode === "number" ? `HTTP ${result.statusCode}` : ""].filter(Boolean).join(" · ");
    return NextResponse.json({ error: `ตั้ง webhook แล้ว แต่ทดสอบไม่ผ่าน: ${detail || `LINE ตอบ ${test.status}`}` }, { status: 400 });
  }

  return NextResponse.json({ error: "คำสั่งไม่ถูกต้อง" }, { status: 400 });
}
