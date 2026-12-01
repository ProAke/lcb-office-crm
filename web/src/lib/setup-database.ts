import fs from "node:fs";
import path from "node:path";
import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import mysql from "mysql2";

const directory = path.join(process.cwd(), "data", "private");
const filename = path.join(directory, "database.json");
const query = "SELECT (SELECT COUNT(*) FROM tb_member) AS members, (SELECT COUNT(*) FROM tb_booking) AS bookings, (SELECT COUNT(*) FROM tb_promotion WHERE status = 'active') AS active_promotions";
export type DatabaseInput = { user: string; password: string; database: string; code: string };
export type Counts = { members: number; bookings: number; active_promotions: number };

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

function testCounts(url: string): Promise<Counts> {
  return new Promise((resolve, reject) => {
    const conn = mysql.createConnection(url);
    let done = false;
    const finish = (err?: Error | null, counts?: Counts) => {
      if (done) return;
      done = true; clearTimeout(timer); conn.destroy();
      if (err || !counts) reject(err ?? new Error("invalid result")); else resolve(counts);
    };
    const timer = setTimeout(() => finish(new Error("timeout")), 8000);
    conn.query(query, (err, rows) => {
      if (err) return finish(err);
      const row = Array.isArray(rows) ? rows[0] as Record<string, unknown> | undefined : undefined;
      if (!row || !["members", "bookings", "active_promotions"].every(k => typeof row[k] === "number" && Number.isSafeInteger(row[k]) && (row[k] as number) >= 0)) return finish(new Error("invalid result"));
      finish(null, { members: row.members as number, bookings: row.bookings as number, active_promotions: row.active_promotions as number });
    });
  });
}

export async function configureDatabase(input: DatabaseInput, probe: (url: string) => Promise<Counts> = testCounts): Promise<{ ok: boolean; message: string; counts?: Counts }> {
  // Only permit the local server: no user-controlled network target, URLs, or sockets.
  if (!input || typeof input.code !== "string" || input.code.length > 128 || typeof input.user !== "string" || !/^[\w.-]{1,80}$/.test(input.user) || typeof input.database !== "string" || !/^[\w$-]{1,64}$/.test(input.database) || typeof input.password !== "string" || !input.password || Buffer.byteLength(input.password, "utf8") > 256) return {ok: false, message: "ตรวจข้อมูลฐานข้อมูลและรหัสตั้งค่าอีกครั้ง"};
  if (!validCode(input.code)) return {ok: false, message: "รหัสตั้งค่าไม่ถูกต้อง หมดอายุ หรือใช้ไปแล้ว"};
  if (process.env.DATABASE_URL) return {ok: false, message: "เซิร์ฟเวอร์มี DATABASE_URL อยู่แล้ว กรุณาให้ผู้ดูแลตรวจการตั้งค่าเดิม"};
  const url = new URL("mysql://localhost:3306/");
  url.username = input.user; url.password = input.password; url.pathname = `/${input.database}`;
  try {
    const counts = await probe(url.href);
    // Do not overwrite existing credentials; code must still be valid after the network call.
    if (!validCode(input.code)) return {ok: false, message: "รหัสตั้งค่าหมดอายุหรือใช้ไปแล้ว"};
    fs.mkdirSync(directory, { recursive: true, mode: 0o700 });
    const tmp = path.join(directory, `.database-${randomBytes(12).toString("hex")}.tmp`);
    try {
      fs.writeFileSync(tmp, JSON.stringify({url: url.href}), {flag: "wx", mode: 0o600});
      fs.linkSync(tmp, filename); // atomic create, never replace an existing configuration
    } finally { try { fs.unlinkSync(tmp); } catch {} }
    return {ok: true, message: "เชื่อมต่อและอ่านจำนวนสำเร็จ บันทึกการตั้งค่าแล้ว", counts};
  } catch (err) {
    if (typeof err === "object" && err !== null && "code" in err && err.code === "EEXIST") return {ok: false, message: "มีการตั้งค่าฐานข้อมูลแล้ว ไม่มีการเขียนทับ"};
    return {ok: false, message: "เชื่อมต่อหรืออ่านข้อมูลไม่สำเร็จ ตรวจชื่อฐาน ผู้ใช้ รหัสผ่าน และสิทธิ์อ่านตาราง"};
  }
}
