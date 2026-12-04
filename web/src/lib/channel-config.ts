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
export function saveChannelConfig(channel: Channel, input: {token: string; secret?: string; pageId?: string}): void {
  const token = input.token.trim();
  const secret = input.secret?.trim() || "";
  const pageId = input.pageId?.trim() || "";
  if (!token || token.length > 2048 || /[\r\n]/.test(token) || secret.length > 512 || /[\r\n]/.test(secret) || (channel === "facebook" && !/^\d{1,32}$/.test(pageId))) throw new Error("invalid configuration");
  const values = channel === "line" ? {token, secret} : {token, pageId};
  fs.mkdirSync(dir, {recursive:true, mode:0o700});
  const tmp = path.join(dir, `.channel-${randomBytes(12).toString("hex")}.tmp`);
  try { fs.writeFileSync(tmp, JSON.stringify(values), {flag:"wx", mode:0o600}); fs.renameSync(tmp, path.join(dir, `channel-${channel}.json`)); }
  finally { try { fs.unlinkSync(tmp); } catch {} }
}
