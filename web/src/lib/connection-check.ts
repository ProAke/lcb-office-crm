/** Read-only checks. Never return credentials or response bodies to the caller. */
export type ConnectionResult = { status: "unconfigured" | "success" | "failed"; message: string };
export async function probeLineConnection(token: string | undefined, request: typeof fetch = fetch): Promise<ConnectionResult> {
  if (!token?.trim()) return { status: "unconfigured", message: "ยังไม่ได้ตั้งค่า LINE token บนเซิร์ฟเวอร์" };
  try {
    const res = await request("https://api.line.me/v2/bot/info", { headers: { Authorization: `Bearer ${token.trim()}` }, cache: "no-store", signal: AbortSignal.timeout(8000) });
    return res.ok
      ? { status: "success", message: "LINE API ตอบรับ token แล้ว (ยังไม่ได้ทดสอบการส่งหรือ webhook)" }
      : { status: "failed", message: `LINE API ปฏิเสธคำขอ (HTTP ${res.status}) · ตรวจ Channel Access Token ของ Messaging API และสิทธิ์ช่องทาง` };
  } catch { return { status: "failed", message: "เชื่อมต่อ LINE ไม่สำเร็จ · ตรวจเครือข่ายขาออกจากเซิร์ฟเวอร์และสถานะ LINE API" }; }
}
export async function checkLineConnection(token: string | undefined, request: typeof fetch = fetch): Promise<string> {
  return (await probeLineConnection(token, request)).message;
}
export async function checkFacebookConnection(pageId: string | undefined, token: string | undefined, request: typeof fetch = fetch): Promise<string> {
  if (!token?.trim() || !pageId?.trim()) return "ยังไม่ได้ตั้งค่า Facebook Page ID และ token บนเซิร์ฟเวอร์";
  if (!/^\d+$/.test(pageId.trim())) return "Facebook Page ID ต้องเป็นตัวเลข";
  try {
    const res = await request(`https://graph.facebook.com/v21.0/${pageId.trim()}?fields=id`, { headers: { Authorization: `Bearer ${token.trim()}` }, cache: "no-store", signal: AbortSignal.timeout(8000) });
    if (!res.ok) return `Facebook API ปฏิเสธคำขอ (HTTP ${res.status}) · ตรวจ Page ID, Page Access Token, สิทธิ์เพจและอายุ token`;
    const data = await res.json();
    return data?.id === pageId.trim() ? "Facebook API ตอบรับ Page ID แล้ว (ยังไม่ได้ทดสอบการโพสต์)" : "Facebook ตอบกลับไม่ตรงกับ Page ID ที่ตั้งค่า";
  } catch { return "เชื่อมต่อ Facebook ไม่สำเร็จ · ตรวจเครือข่ายขาออกจากเซิร์ฟเวอร์และสถานะ Meta API"; }
}
