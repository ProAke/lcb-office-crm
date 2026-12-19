"use server";
import { getSession } from "@/lib/session";
import { canUseAdminActions } from "@/lib/action-access";
import { saveChannelConfig } from "@/lib/channel-config";
import { revalidatePath } from "next/cache";
export type ChannelState = { message?: string; success?: boolean };
export async function saveChannel(_state: ChannelState, form: FormData): Promise<ChannelState> {
  const user = await getSession();
  if (!canUseAdminActions(user)) return {message:"เฉพาะผู้ดูแลระบบเท่านั้น"};
  const channel = form.get("channel"), token = form.get("token"), secret = form.get("secret"), pageId = form.get("pageId");
  if ((channel !== "line" && channel !== "facebook") || typeof token !== "string" || (secret !== null && typeof secret !== "string") || (pageId !== null && typeof pageId !== "string")) return {message:"ข้อมูลไม่ถูกต้อง"};
  try { saveChannelConfig(channel, {token, secret: secret ?? undefined, pageId: pageId ?? undefined}); revalidatePath("/settings"); return {success:true, message:"บันทึกแล้ว กดทดสอบการเชื่อมต่อเพื่อตรวจค่า"}; }
  catch { return {message:"บันทึกไม่สำเร็จ ตรวจข้อมูลและสิทธิ์เขียนไฟล์บนเซิร์ฟเวอร์"}; }
}
