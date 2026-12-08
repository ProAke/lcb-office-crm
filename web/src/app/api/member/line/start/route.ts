import { NextResponse } from "next/server";
import { SignJWT } from "jose";
import { CALLBACK_PATH, STATE_COOKIE, challenge, loginConfig, randomValue } from "@/lib/line/member-login";

export const dynamic = "force-dynamic";
export async function GET() {
  const config = loginConfig();
  if (!config) return new NextResponse("LINE Login ยังไม่ได้ตั้งค่า", { status: 503, headers: { "Cache-Control": "no-store" } });
  const state = randomValue(), nonce = randomValue(), verifier = randomValue();
  const transaction = await new SignJWT({ state, nonce, verifier }).setProtectedHeader({ alg: "HS256" }).setIssuedAt().setExpirationTime("5m").sign(new TextEncoder().encode(config.sessionSecret));
  const url = new URL("https://access.line.me/oauth2/v2.1/authorize");
  url.search = new URLSearchParams({ response_type: "code", client_id: config.channelId, redirect_uri: config.origin + CALLBACK_PATH, state, scope: "openid profile", nonce, code_challenge: challenge(verifier), code_challenge_method: "S256" }).toString();
  const response = NextResponse.redirect(url);
  response.cookies.set(STATE_COOKIE, transaction, { httpOnly: true, secure: config.origin.startsWith("https:"), sameSite: "lax", path: "/api/member/line", maxAge: 300 });
  response.headers.set("Cache-Control", "no-store");
  return response;
}
