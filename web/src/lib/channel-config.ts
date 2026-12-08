import fs from "node:fs";
import path from "node:path";
import { randomBytes } from "node:crypto";

export type Channel = "line" | "facebook";
type Values = { token: string; secret?: string; pageId?: string };
const dir = path.join(process.cwd(), "data", "private");
function read(channel: Channel): Partial<Values> {
  try { const parsed = JSON.parse(fs.readFileSync(path.join(dir, `channel-${channel}.json`), "utf8")); return parsed && typeof parsed === "object" ? parsed : {}; } catch { return {}; }
}
export function channelConfig(channel: Channel): Partial<Values> {
  const stored = read(channel);
  return channel === "line" ? {token: process.env.LINE_CHANNEL_ACCESS_TOKEN || stored.token, secret: process.env.LINE_CHANNEL_SECRET || stored.secret} : {token: process.env.FB_PAGE_ACCESS_TOKEN || stored.token, pageId: process.env.FB_PAGE_ID || stored.pageId};
}
/**
 * บันทึกค่าช่องทาง — ช่องที่เว้นว่างจะคงค่าเดิมที่เก็บไว้ (ไม่ล้างทิ้ง)
 * เพื่อให้แก้เฉพาะ secret หรือเฉพาะ token ได้โดยไม่ต้องกรอกซ้ำทั้งคู่
 */
export function saveChannelConfig(channel: Channel, input: {token?: string; secret?: string; pageId?: string}): void {
  const stored = read(channel);
  const token = (input.token?.trim() || stored.token || "").trim();
  const secret = channel === "line" ? (input.secret?.trim() || stored.secret || "").trim() : "";
  const pageId = channel === "facebook" ? (input.pageId?.trim() || stored.pageId || "").trim() : "";
  if (!token || token.length > 2048 || /[\r\n]/.test(token)) throw new Error("invalid configuration");
  if (secret.length > 512 || /[\r\n]/.test(secret)) throw new Error("invalid configuration");
  if (channel === "facebook" && !/^\d{1,32}$/.test(pageId)) throw new Error("invalid configuration");
  const values = channel === "line" ? {token, secret} : {token, pageId};
  fs.mkdirSync(dir, {recursive:true, mode:0o700});
  const tmp = path.join(dir, `.channel-${randomBytes(12).toString("hex")}.tmp`);
  try { fs.writeFileSync(tmp, JSON.stringify(values), {flag:"wx", mode:0o600}); fs.renameSync(tmp, path.join(dir, `channel-${channel}.json`)); }
  finally { try { fs.unlinkSync(tmp); } catch {} }
}
/** สถานะย่อสำหรับแสดงผล (ไม่เปิดเผยค่า) */
export function channelStatus(channel: Channel): {hasToken: boolean; hasSecret: boolean} {
  const values = channelConfig(channel);
  return {hasToken: Boolean(values.token && values.token.trim()), hasSecret: Boolean(values.secret && values.secret.trim())};
}
