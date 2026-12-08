import { databaseIssues, probeLegacyDatabase } from "./admin-database.ts";
import type { LegacyCounts } from "./legacy-counts.ts";

export type DatabaseCheckState = { status: "unconfigured" | "success" | "failed"; message: string };
export async function checkConfiguredDatabase(url: string | undefined, probe: (url: string) => Promise<LegacyCounts> = probeLegacyDatabase): Promise<DatabaseCheckState> {
  if (!url) return { status:"unconfigured", message:"ยังไม่ได้ตั้งค่าฐานข้อมูล · กรอกฟอร์ม MySQL ด้านบน" };
  try {
    const counts = await probe(url);
    return { status:"success", message:`อ่านยอด Office สำเร็จ: สมาชิก ${counts.members} · คิวจอง ${counts.bookings} · โปรโมชั่น active ${counts.activePromotions} ณ เวลาทดสอบ การตรวจนี้ไม่ยืนยันว่า CRM ทั้งระบบใช้ข้อมูลจริง` };
  } catch (error) {
    return { status:"failed", message:`ทดสอบไม่สำเร็จ · สิ่งที่ต้องตรวจ: ${databaseIssues(error).join(" · ")}` };
  }
}
