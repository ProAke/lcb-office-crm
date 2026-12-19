"use server";

import { getSession } from "@/lib/session";
import { canUseAdminActions } from "@/lib/action-access";
import { generateHtmlDraft } from "@/lib/ai/html-draft";

export async function draftHtmlAction(instructions: string): Promise<{html?: string; error?: string}> {
  const user = await getSession();
  if (!canUseAdminActions(user)) return { error: "เฉพาะผู้ดูแลระบบเท่านั้น" };
  if (typeof instructions !== "string" || !instructions.trim() || instructions.length > 4000) return { error: "กรุณากรอกรายละเอียดไม่เกิน 4,000 ตัวอักษร" };
  const key = process.env.OPENAI_API_KEY;
  if (!key) return { error: "ยังไม่ได้ตั้งค่า AI บนเซิร์ฟเวอร์ กรุณาให้ผู้ดูแลตั้งค่า OPENAI_API_KEY ผ่านช่องทางปลอดภัย" };
  try {
    return { html: await generateHtmlDraft(instructions.trim(), key, process.env.OPENAI_MODEL || "gpt-4o-mini") };
  } catch {
    return { error: "สร้างร่างไม่สำเร็จ กรุณาตรวจการเชื่อมต่อและการตั้งค่า AI กับผู้ดูแล แล้วลองใหม่" };
  }
}
