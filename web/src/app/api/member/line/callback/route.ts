import { NextResponse, type NextRequest } from "next/server";
import { jwtVerify, SignJWT } from "jose";
import type { RowDataPacket } from "mysql2";
import { getPool } from "@/lib/db";
import { CALLBACK_PATH, MEMBER_BY_LINE_QUERY, MEMBER_COOKIE, STATE_COOKIE, loginConfig, sameState, validClaims } from "@/lib/line/member-login";

export const dynamic = "force-dynamic";
function finish(origin: string, result: string) {
  const response = NextResponse.redirect(new URL(`/member?result=${result}`, origin), 303);
  response.cookies.set(STATE_COOKIE, "", { httpOnly: true, sameSite: "lax", path: "/api/member/line", maxAge: 0 });
  response.headers.set("Cache-Control", "no-store"); response.headers.set("Referrer-Policy", "no-referrer");
  return response;
}
export async function GET(request: NextRequest) {
  const config = loginConfig();
  if (!config) return new NextResponse("LINE Login ยังไม่ได้ตั้งค่า", { status: 503, headers: { "Cache-Control": "no-store" } });
  try {
    const code = request.nextUrl.searchParams.get("code"), state = request.nextUrl.searchParams.get("state"), cookie = request.cookies.get(STATE_COOKIE)?.value;
    if (!code || !state || !cookie || code.length > 4096 || state.length > 256) return finish(config.origin, "failed");
    const key = new TextEncoder().encode(config.sessionSecret);
    const { payload } = await jwtVerify(cookie, key, { algorithms: ["HS256"] });
    if (typeof payload.state !== "string" || typeof payload.nonce !== "string" || typeof payload.verifier !== "string" || !sameState(state, payload.state)) return finish(config.origin, "failed");
    const token = await fetch("https://api.line.me/oauth2/v2.1/token", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ grant_type: "authorization_code", code, redirect_uri: config.origin + CALLBACK_PATH, client_id: config.channelId, client_secret: config.channelSecret, code_verifier: payload.verifier }), cache: "no-store", signal: AbortSignal.timeout(10000) });
    if (!token.ok) return finish(config.origin, "failed");
    const tokenBody = await token.json();
    if (typeof tokenBody.id_token !== "string" || tokenBody.id_token.length > 16384) return finish(config.origin, "failed");
    const verified = await fetch("https://api.line.me/oauth2/v2.1/verify", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ id_token: tokenBody.id_token, client_id: config.channelId }), cache: "no-store", signal: AbortSignal.timeout(10000) });
    if (!verified.ok) return finish(config.origin, "failed");
    const claims = await verified.json();
    if (!validClaims(claims, config, payload.nonce)) return finish(config.origin, "failed");
    const [rows] = await getPool().execute<RowDataPacket[]>(MEMBER_BY_LINE_QUERY, [claims.sub]);
    if (rows.length !== 1 || !Number.isSafeInteger(Number(rows[0].id)) || Number(rows[0].id) <= 0) return finish(config.origin, rows.length === 0 ? "unlinked" : "failed");
    const memberSession = await new SignJWT({ lineSub: claims.sub }).setProtectedHeader({ alg: "HS256" }).setSubject(String(rows[0].id)).setIssuedAt().setExpirationTime("15m").sign(key);
    const response = finish(config.origin, "ok");
    response.cookies.set(MEMBER_COOKIE, memberSession, { httpOnly: true, secure: config.origin.startsWith("https:"), sameSite: "lax", path: "/", maxAge: 900 });
    return response;
  } catch { return finish(config.origin, "failed"); }
}
