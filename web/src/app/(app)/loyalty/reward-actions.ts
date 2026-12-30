"use server";

import { revalidatePath } from "next/cache";
import { getSession } from "@/lib/session";
import { getPool } from "@/lib/db";

function adminAllowed(session: Awaited<ReturnType<typeof getSession>>) {
  return session?.role === "admin" && !session.bootstrap;
}

export async function createRewardAction(form: FormData): Promise<void> {
  const session = await getSession();
  if (!adminAllowed(session)) return;
  const title = String(form.get("title") ?? "").trim();
  const description = String(form.get("description") ?? "").trim();
  const pointsCost = Number(String(form.get("pointsCost") ?? ""));
  if (!title || title.length > 120 || description.length > 500 || !Number.isSafeInteger(pointsCost) || pointsCost < 100 || pointsCost > 2500) return;
  try {
    await getPool().execute("INSERT INTO crm_loyalty_rewards (title,description,points_cost,active) VALUES (?,?,?,1)", [title, description, pointsCost]);
    revalidatePath("/loyalty");
    revalidatePath("/member");
  } catch { /* Fail closed: schema and database changes are operator-managed. */ }
}

export async function setRewardActiveAction(form: FormData): Promise<void> {
  const session = await getSession();
  if (!adminAllowed(session)) return;
  const id = Number(String(form.get("rewardId") ?? ""));
  const activeValue = String(form.get("active") ?? "");
  if (!Number.isSafeInteger(id) || id < 1 || (activeValue !== "0" && activeValue !== "1")) return;
  try {
    await getPool().execute("UPDATE crm_loyalty_rewards SET active=? WHERE id=?", [Number(activeValue), id]);
    revalidatePath("/loyalty");
    revalidatePath("/member");
  } catch { /* Keep the catalog unchanged when storage is unavailable. */ }
}
