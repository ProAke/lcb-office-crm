import { NextResponse } from "next/server";
import { configureDatabase } from "@/lib/setup-database";
export const dynamic = "force-dynamic";
const headers = { "Cache-Control": "no-store" };
export async function POST(request: Request) {
  try {
    const origin = request.headers.get("origin"), host = request.headers.get("host");
    const parsed = origin ? new URL(origin) : null;
    if (!parsed || parsed.host !== host || (process.env.NODE_ENV === "production" && parsed.protocol !== "https:")) return NextResponse.json({error:"คำขอไม่ถูกต้อง"}, {status:403, headers});
    if (!request.headers.get("content-type")?.toLowerCase().startsWith("application/json")) return NextResponse.json({error:"รูปแบบคำขอไม่ถูกต้อง"}, {status:415, headers});
    const length = Number(request.headers.get("content-length") ?? 0);
    if (!Number.isFinite(length) || length < 0 || length > 4096) return NextResponse.json({error:"ข้อมูลยาวเกินกำหนด"}, {status:413, headers});
    if (!request.body) return NextResponse.json({error:"ข้อมูลไม่ถูกต้อง"}, {status:400, headers});
    const reader = request.body.getReader();
    const chunks: Uint8Array[] = []; let total = 0;
    while (true) {
      const {done, value} = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > 4096) { await reader.cancel(); return NextResponse.json({error:"ข้อมูลยาวเกินกำหนด"}, {status:413, headers}); }
      chunks.push(value);
    }
    const body = JSON.parse(Buffer.concat(chunks).toString("utf8"));
    const result = await configureDatabase(body);
    return NextResponse.json(result, {status:result.ok ? 200 : 400, headers});
  } catch { return NextResponse.json({error:"ไม่สามารถดำเนินการได้ กรุณาตรวจสอบการตั้งค่าบนโฮสต์"}, {status:500, headers}); }
}
