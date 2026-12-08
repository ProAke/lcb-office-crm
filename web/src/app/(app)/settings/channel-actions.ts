"use server";
import { getSession } from "@/lib/session";
import { saveChannelConfig, channelConfig } from "@/lib/channel-config";
import { revalidatePath } from "next/cache";
export type ChannelState = { message?: string; success?: boolean };

export async function saveChannel(_state: ChannelState, form: FormData): Promise<ChannelState> {
  const user = await getSession();
  if (user?.role !== "admin") return {message:"เฉพาะผู้ดูแลระบบเท่านั้น"};
  const channel = form.get("channel"), token = form.get("token"), secret = form.get("secret"), pageId = form.get("pageId");
  if ((channel !== "line" && channel !== "facebook") || typeof token !== "string" || (secret !== null && typeof secret !== "string") || (pageId !== null && typeof pageId !== "string")) return {message:"ข้อมูลไม่ถูกต้อง"};
  try { saveChannelConfig(channel, {token, secret: secret ?? undefined, pageId: pageId ?? undefined}); revalidatePath("/settings"); return {success:true, message:"บันทึกแล้ว กดทดสอบการเชื่อมต่อเพื่อตรวจค่า"}; }
  catch { return {message:"บันทึกไม่สำเร็จ ตรวจข้อมูลและสิทธิ์เขียนไฟล์บนเซิร์ฟเวอร์"}; }
}

const LINE_API = "https://api.line.me/v2/bot";

function webhookEndpoint(form: FormData): string {
  const raw = form.get("endpoint");
  if (typeof raw === "string" && raw.trim()) return raw.trim();
  const base = (process.env.APP_BASE_URL || "https://app.laemchabanginterautotire.com").replace(/\/+$/, "");
  return `${base}/api/webhooks/line`;
}

/** ตั้ง Webhook URL ของ LINE ให้ชี้มาแอปนี้ แล้วยิงทดสอบจากฝั่ง LINE เอง (ใช้ token/secret ที่บันทึกไว้) */
export async function connectLineWebhook(_state: ChannelState, form: FormData): Promise<ChannelState> {
  const user = await getSession();
  if (user?.role !== "admin") return {message:"เฉพาะผู้ดูแลระบบเท่านั้น"};
  const cfg = channelConfig("line");
  const token = cfg.token?.trim();
  if (!token) return {message:"ยังไม่มี Channel Access Token · บันทึกค่า LINE ก่อน"};
  if (!cfg.secret?.trim()) return {message:"ยังไม่มี Channel Secret · webhook จะตอบ 401 ทุกครั้ง · บันทึก secret ก่อน"};
  const endpoint = webhookEndpoint(form);
  if (!endpoint.startsWith("https://")) return {message:"Webhook URL ต้องเป็น https"};
  const headers = {Authorization: `Bearer ${token}`, "Content-Type": "application/json"};
  try {
    const put = await fetch(`${LINE_API}/channel/webhook/endpoint`, {method:"PUT", headers, body: JSON.stringify({endpoint})});
    if (!put.ok) return {message:`ตั้ง webhook ไม่สำเร็จ (LINE ตอบ ${put.status}) · ตรวจว่า token ไม่ถูกเพิกถอนและเป็นช่อง Messaging API ที่ถูกต้อง`};
    const test = await fetch(`${LINE_API}/channel/webhook/test`, {method:"POST", headers, body: JSON.stringify({endpoint})});
    const result: {success?: boolean; reason?: string; detail?: string; statusCode?: number} = await test.json().catch(() => ({}));
    revalidatePath("/settings");
    if (test.ok && result.success === true) return {success:true, message:`ตั้ง webhook สำเร็จและทดสอบผ่าน · ${endpoint}`};
    const detail = [result.reason, result.detail, typeof result.statusCode === "number" ? `HTTP ${result.statusCode}` : ""].filter(Boolean).join(" · ");
    return {message:`ตั้ง webhook แล้ว แต่ทดสอบไม่ผ่าน: ${detail || `LINE ตอบ ${test.status}`}`};
  } catch { return {message:"เรียก LINE API ไม่สำเร็จ · ตรวจการเชื่อมต่ออินเทอร์เน็ตของเซิร์ฟเวอร์"}; }
}
