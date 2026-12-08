import { createHash, randomBytes, timingSafeEqual } from "node:crypto";

export const STATE_COOKIE = "lcb_line_login_state";
export const MEMBER_COOKIE = "lcb_line_member";
export const CALLBACK_PATH = "/api/member/line/callback";
export type LoginConfig = { channelId: string; channelSecret: string; origin: string; sessionSecret: string };

export function loginConfig(env: NodeJS.ProcessEnv = process.env): LoginConfig | null {
  const channelId = env.LINE_LOGIN_CHANNEL_ID || "";
  const channelSecret = env.LINE_LOGIN_CHANNEL_SECRET || "";
  const sessionSecret = env.LINE_MEMBER_SESSION_SECRET || "";
  const origin = env.LINE_LOGIN_ORIGIN || "";
  try {
    const url = new URL(origin);
    if (!/^\d{5,32}$/.test(channelId) || !channelSecret || sessionSecret.length < 32 || url.origin !== origin || url.username || url.password || (url.protocol !== "https:" && !(env.NODE_ENV !== "production" && url.protocol === "http:" && ["localhost", "127.0.0.1"].includes(url.hostname)))) return null;
    return { channelId, channelSecret, origin, sessionSecret };
  } catch { return null; }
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
