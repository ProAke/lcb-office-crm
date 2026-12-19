"use server";
import { getSession } from "@/lib/session";
import { canUseAdminActions } from "@/lib/action-access";
import { configureAdminDatabase, type DatabaseResult } from "@/lib/admin-database";
import { revalidatePath } from "next/cache";
export async function configureDatabaseAction(_state: DatabaseResult | null, form: FormData): Promise<DatabaseResult> {
  const session = await getSession();
  if (!canUseAdminActions(session)) return {ok:false, message:"เฉพาะผู้ดูแลระบบเท่านั้น"};
  const user = form.get("user"), password = form.get("password"), database = form.get("database"), operation = form.get("operation");
  if (typeof user !== "string" || typeof password !== "string" || typeof database !== "string" || (operation !== "test" && operation !== "save")) return {ok:false, message:"ข้อมูลไม่ถูกต้อง"};
  const result = await configureAdminDatabase({user, password, database}, operation === "save");
  if (result.saved) { revalidatePath("/settings"); revalidatePath("/dashboard"); }
  return result;
}
