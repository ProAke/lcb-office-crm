import fs from "node:fs";
import path from "node:path";
import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { probeDatabase } from "./database-check.ts";

const directory = path.join(process.cwd(), "data", "private");
const filename = path.join(directory, "database.json");
export type DatabaseInput = { user: string; password: string; database: string; code: string };

export function databaseUrl(): string | undefined {
  if (process.env.DATABASE_URL) return process.env.DATABASE_URL;
  try {
    const data = JSON.parse(fs.readFileSync(filename, "utf8"));
    return typeof data.url === "string" ? data.url : undefined;
  } catch { return undefined; }
}

/** The setup code is generated on the host, is random, expires, and is never sent back to the browser. */
function validCode(code: string) {
  try {
    const setup = JSON.parse(fs.readFileSync(path.join(directory, "setup.json"), "utf8"));
    if (setup.state !== "pending" || typeof setup.codeExpires !== "number" || setup.codeExpires <= Date.now() || !/^[a-f0-9]{64}$/.test(setup.codeHash)) return false;
    const actual = createHash("sha256").update(code).digest();
    return timingSafeEqual(Buffer.from(setup.codeHash, "hex"), actual);
  } catch { return false; }
}

export async function configureDatabase(input: DatabaseInput, probe: (url: string) => Promise<void> = probeDatabase): Promise<{ ok: boolean; message: string;  }> {
  // Only permit the local server: no user-controlled network target, URLs, or sockets.
  if (!input || typeof input.code !== "string" || input.code.length > 128 || typeof input.user !== "string" || !/^[\w.-]{1,80}$/.test(input.user) || typeof input.database !== "string" || !/^[\w$-]{1,64}$/.test(input.database) || typeof input.password !== "string" || !input.password || Buffer.byteLength(input.password, "utf8") > 256) return {ok: false, message: "ตรวจข้อมูลฐานข้อมูลและรหัสตั้งค่าอีกครั้ง"};
  if (!validCode(input.code)) return {ok: false, message: "รหัสตั้งค่าไม่ถูกต้อง หมดอายุ หรือใช้ไปแล้ว"};
  if (process.env.DATABASE_URL) return {ok: false, message: "เซิร์ฟเวอร์มี DATABASE_URL อยู่แล้ว กรุณาให้ผู้ดูแลตรวจการตั้งค่าเดิม"};
  const url = new URL("mysql://localhost:3306/");
  url.username = input.user; url.password = input.password.replace(/%/g, "%25"); url.pathname = `/${input.database}`;
  try {
    await probe(url.href);
    // Do not overwrite existing credentials; code must still be valid after the network call.
    if (!validCode(input.code)) return {ok: false, message: "รหัสตั้งค่าหมดอายุหรือใช้ไปแล้ว"};
    fs.mkdirSync(directory, { recursive: true, mode: 0o700 });
    const tmp = path.join(directory, `.database-${randomBytes(12).toString("hex")}.tmp`);
    try {
      fs.writeFileSync(tmp, JSON.stringify({url: url.href}), {flag: "wx", mode: 0o600});
      fs.linkSync(tmp, filename); // atomic create, never replace an existing configuration
    } finally { try { fs.unlinkSync(tmp); } catch {} }
    return {ok: true, message: "MySQL ตอบ SELECT 1 สำเร็จและบันทึกการตั้งค่าแล้ว ยังไม่ยืนยัน schema หรือข้อมูล CRM"};
  } catch (err) {
    if (typeof err === "object" && err !== null && "code" in err && err.code === "EEXIST") return {ok: false, message: "มีการตั้งค่าฐานข้อมูลแล้ว ไม่มีการเขียนทับ"};
    return {ok: false, message: "เชื่อมต่อไม่สำเร็จ ตรวจชื่อฐาน ผู้ใช้ รหัสผ่าน และเครือข่าย"};
  }
}
