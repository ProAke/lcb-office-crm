import { createHash, randomBytes, timingSafeEqual } from "node:crypto";

export const STATE_COOKIE = "lcb_line_login_state";
export const MEMBER_COOKIE = "lcb_line_member";
export const CALLBACK_PATH = "/api/member/line/callback";
export type LoginConfig = { channelId: string; channelSecret: string; origin: string; sessionSecret: string };

export type MemberLoginCheck = { name: string; state: "ready" | "missing" | "invalid" };
/** Check format only. Never expose credential values or imply LINE accepted them. */
export function memberLoginChecks(env: NodeJS.ProcessEnv = process.env): MemberLoginCheck[] {
  const channelId = env.LINE_LOGIN_CHANNEL_ID || "", channelSecret = env.LINE_LOGIN_CHANNEL_SECRET || "", sessionSecret = env.LINE_MEMBER_SESSION_SECRET || "", origin = env.LINE_LOGIN_ORIGIN || "";
  let validOrigin = false;
  try { const url = new URL(origin); validOrigin = url.origin === origin && !url.username && !url.password && (url.protocol === "https:" || (env.NODE_ENV !== "production" && url.protocol === "http:" && ["localhost", "127.0.0.1"].includes(url.hostname))); } catch { /* invalid or missing */ }
  return [
    {name:"LINE_LOGIN_CHANNEL_ID",state:!channelId?'missing':/^\d{5,32}$/.test(channelId)?'ready':'invalid'},
    {name:"LINE_LOGIN_CHANNEL_SECRET",state:!channelSecret?'missing':channelSecret.trim()===channelSecret?'ready':'invalid'},
    {name:"LINE_MEMBER_SESSION_SECRET",state:!sessionSecret?'missing':sessionSecret.length>=32 && sessionSecret.trim()===sessionSecret?'ready':'invalid'},
    {name:"LINE_LOGIN_ORIGIN",state:!origin?'missing':validOrigin?'ready':'invalid'},
  ];
}
export function loginConfig(env: NodeJS.ProcessEnv = process.env): LoginConfig | null {
  if (memberLoginChecks(env).some(check => check.state !== 'ready')) return null;
  return {channelId:env.LINE_LOGIN_CHANNEL_ID!, channelSecret:env.LINE_LOGIN_CHANNEL_SECRET!, origin:env.LINE_LOGIN_ORIGIN!, sessionSecret:env.LINE_MEMBER_SESSION_SECRET!};
}
export function randomValue() { return randomBytes(32).toString("base64url"); }
export function challenge(verifier: string) { return createHash("sha256").update(verifier).digest("base64url"); }
export function sameState(a: string, b: string) {
  const x = Buffer.from(a); const y = Buffer.from(b);
  return x.length === y.length && x.length > 0 && timingSafeEqual(x, y);
}
export function validClaims(claims: Record<string, unknown>, config: LoginConfig, nonce: string, now = Math.floor(Date.now() / 1000)) {
  return claims.iss === "https://access.line.me" && claims.aud === config.channelId && typeof claims.exp === "number" && claims.exp > now && claims.nonce === nonce && typeof claims.sub === "string" && /^U[0-9a-f]{32}$/.test(claims.sub);
}
export const MEMBER_BY_LINE_QUERY = "SELECT `id`, `name`, `lastname`, `points` FROM `tb_member` WHERE `line_user_id` = ? LIMIT 2";
