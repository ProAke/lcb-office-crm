"use server";
import { channelConfig } from "@/lib/channel-config";
import { databaseUrl } from "@/lib/setup-database";
import { checkDatabaseConnection } from "@/lib/database-check";
import { getSession } from "@/lib/session";
import { checkLineConnection, checkFacebookConnection } from "@/lib/connection-check";
export type CheckState = { message?: string };
export async function checkConnection(_state: CheckState, form: FormData): Promise<CheckState> {
  const user = await getSession();
  if (user?.role !== "admin") return { message: "เฉพาะผู้ดูแลระบบเท่านั้น" };
  const channel = form.get("channel");
  if (channel === "database") return { message: await checkDatabaseConnection(databaseUrl()) };
  if (channel === "line") return { message: await checkLineConnection(channelConfig("line").token) };
  if (channel === "facebook") return { message: await checkFacebookConnection(channelConfig("facebook").pageId, channelConfig("facebook").token) };
  return { message: "ช่องทางไม่ถูกต้อง" };
}
