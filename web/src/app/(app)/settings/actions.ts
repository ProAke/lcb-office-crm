"use server";
import { channelConfig } from "@/lib/channel-config";
import { databaseUrl } from "@/lib/setup-database";
import { probeLegacyDatabase, databaseIssues } from "@/lib/admin-database";
import { getSession } from "@/lib/session";
import { checkLineConnection, checkFacebookConnection } from "@/lib/connection-check";
export type CheckState = { message?: string };
export async function checkConnection(_state: CheckState, form: FormData): Promise<CheckState> {
  const user = await getSession();
  if (user?.role !== "admin") return { message: "เฉพาะผู้ดูแลระบบเท่านั้น" };
  const channel = form.get("channel");
  if (channel === "database") {
    const url = databaseUrl();
    if (!url) return { message: "ยังไม่ได้ตั้งค่าฐานข้อมูล · กรอกฟอร์ม MySQL ด้านบน" };
    try { const counts = await probeLegacyDatabase(url); return { message: `อ่านยอด Office สำเร็จ: สมาชิก ${counts.members} · คิวจอง ${counts.bookings} · โปรโมชั่น active ${counts.activePromotions} ณ เวลาทดสอบ รายการ CRM ยังเป็นเดโม` }; }
    catch (error) { return { message: `ทดสอบไม่สำเร็จ · สิ่งที่ต้องตรวจ: ${databaseIssues(error).join(" · ")}` }; }
  }
  if (channel === "line") return { message: await checkLineConnection(channelConfig("line").token) };
  if (channel === "facebook") return { message: await checkFacebookConnection(channelConfig("facebook").pageId, channelConfig("facebook").token) };
  return { message: "ช่องทางไม่ถูกต้อง" };
}
