"use server";
import { channelConfig } from "@/lib/channel-config";
import { databaseUrl } from "@/lib/setup-database";
import { checkConfiguredDatabase } from "@/lib/settings-check-result";
import { getSession } from "@/lib/session";
import { checkLineConnection, checkFacebookConnection } from "@/lib/connection-check";
export type CheckState = { message?: string; status?: "unconfigured" | "success" | "failed" };
export async function checkConnection(_state: CheckState, form: FormData): Promise<CheckState> {
  try {
    const user = await getSession();
    if (user?.role !== "admin") return { status:"failed", message: "เฉพาะผู้ดูแลระบบที่เข้าสู่ระบบแล้วเท่านั้น หาก session หมดอายุให้เข้าสู่ระบบใหม่" };
    const channel = form.get("channel");
    if (channel === "database") return await checkConfiguredDatabase(databaseUrl());
    if (channel === "line") return { message: await checkLineConnection(channelConfig("line").token) };
    if (channel === "facebook") { const config = channelConfig("facebook"); return { message: await checkFacebookConnection(config.pageId, config.token) }; }
    return { status:"failed", message: "ช่องทางไม่ถูกต้อง" };
  } catch {
    // Never send raw exceptions, credentials or stack traces back to the browser.
    return { status:"failed", message:"ไม่สามารถทดสอบได้ชั่วคราว ลองใหม่อีกครั้ง หากยังมีปัญหาให้ผู้ดูแลตรวจ log เซิร์ฟเวอร์โดยปกปิดข้อมูลลับ" };
  }
}
