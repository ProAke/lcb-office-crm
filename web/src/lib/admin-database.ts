import fs from "node:fs";
import path from "node:path";
import { randomBytes } from "node:crypto";
import mysql from "mysql2";
import { probeDatabase } from "./database-check.ts";
import { LEGACY_COUNTS_QUERY, parseLegacyCounts, type LegacyCounts } from "./legacy-counts.ts";

export type DatabaseFields = { user: string; password: string; database: string };
export type DatabaseResult = { ok: boolean; message: string; issues?: string[]; counts?: LegacyCounts; saved?: boolean };

/** Only local TCP MySQL is allowed, avoiding arbitrary network targets from an admin form. */
export function localDatabaseUrl(input: DatabaseFields): string | null {
  if (!input || typeof input.user !== "string" || !/^[\w.-]{1,80}$/.test(input.user) || typeof input.database !== "string" || !/^[\w$-]{1,64}$/.test(input.database) || typeof input.password !== "string" || !input.password || Buffer.byteLength(input.password, "utf8") > 256) return null;
  const url = new URL("mysql://localhost:3306/");
  url.username = input.user; url.password = input.password.replace(/%/g, "%25"); url.pathname = `/${input.database}`;
  return url.href;
}

export function databaseIssues(error: unknown): string[] {
  const code = typeof error === "object" && error !== null && "code" in error ? error.code : undefined;
  if (code === "ER_ACCESS_DENIED_ERROR") return ["ตรวจชื่อผู้ใช้และรหัสผ่าน MySQL", "ตรวจสิทธิ์ให้บัญชีเชื่อมต่อจากเซิร์ฟเวอร์นี้"];
  if (code === "ER_BAD_DB_ERROR") return ["ตรวจชื่อฐานข้อมูลเดิมให้ตรงกับ MySQL"];
  if (code === "ER_NO_SUCH_TABLE" || code === "ER_BAD_FIELD_ERROR") return ["ตรวจชื่อฐานข้อมูลและ schema เดิม: tb_member, tb_booking และ tb_promotion รวมถึงคอลัมน์ status"];
  if (code === "ER_TABLEACCESS_DENIED_ERROR" || code === "ER_COLUMNACCESS_DENIED_ERROR" || code === "ER_DBACCESS_DENIED_ERROR") return ["ตรวจสิทธิ์ SELECT ของบัญชีต่อฐานและตารางเดิม"];
  if (code === "ECONNREFUSED" || code === "ENOENT") return ["ตรวจว่า MySQL ทำงานและรับการเชื่อมต่อที่ localhost:3306", "ตรวจ firewall หรือการตั้งค่าโฮสต์ หากฐานข้อมูลไม่ได้อยู่เครื่องเดียวกัน"];
  return ["ตรวจ MySQL และเครือข่ายระหว่างเว็บกับฐานข้อมูล", "ตรวจชื่อฐาน ผู้ใช้ รหัสผ่าน และสิทธิ์ SELECT โดยไม่ส่งรหัสผ่านในแชท"];
}

export function probeLegacyDatabase(url: string): Promise<LegacyCounts> {
  return new Promise((resolve, reject) => {
    const connection = mysql.createConnection(url);
    let finished = false;
    const finish = (error?: Error | null, counts?: LegacyCounts) => {
      if (finished) return;
      finished = true; clearTimeout(timer); connection.destroy();
      if (error || !counts) reject(error ?? new Error("invalid counts")); else resolve(counts);
    };
    const timer = setTimeout(() => finish(new Error("timeout")), 8000);
    connection.query(LEGACY_COUNTS_QUERY, (error, rows) => {
      if (error) return finish(error);
      try { finish(null, parseLegacyCounts(Array.isArray(rows) ? rows[0] : undefined)); }
      catch { finish(new Error("invalid counts")); }
    });
  });
}

/** Probe on both test and save; never replace an existing file or environment configuration. */
export async function configureAdminDatabase(input: DatabaseFields, save: boolean, options: { directory?: string; envUrl?: string; probe?: (url: string) => Promise<LegacyCounts>; probeConnection?: (url: string) => Promise<void> } = {}): Promise<DatabaseResult> {
  const url = localDatabaseUrl(input);
  if (!url) return {ok:false, message:"ข้อมูลไม่ถูกต้อง", issues:["ตรวจชื่อผู้ใช้ ชื่อฐานข้อมูล และรหัสผ่านให้ครบและอยู่ในรูปแบบที่รองรับ"]};
  const directory = options.directory ?? path.join(process.cwd(), "data", "private");
  const filename = path.join(directory, "database.json");
  const envUrl = options.envUrl ?? process.env.DATABASE_URL;
  if (envUrl || fs.existsSync(filename)) return {ok:false, message:"มีการตั้งค่าฐานข้อมูลอยู่แล้ว จึงไม่เขียนทับ", issues:[envUrl ? "DATABASE_URL ใน environment มีลำดับเหนือฟอร์มนี้ ใช้ปุ่มทดสอบค่าปัจจุบันด้านล่าง" : "มีไฟล์ตั้งค่าฐานข้อมูลอยู่แล้ว ใช้ปุ่มทดสอบค่าปัจจุบันด้านล่าง"]};
  try { await (options.probeConnection ?? probeDatabase)(url); }
  catch (error) { return {ok:false, message:"เชื่อมต่อ MySQL ไม่สำเร็จ", issues:databaseIssues(error)}; }
  let counts: LegacyCounts | undefined;
  let issues: string[] | undefined;
  try { counts = await (options.probe ?? probeLegacyDatabase)(url); }
  catch (error) { issues = ["เชื่อมต่อ MySQL ได้ แต่ยังตรวจยอด Office ไม่สำเร็จ", ...databaseIssues(error)]; }
  if (!save) return {ok:true, message:"MySQL ตอบ SELECT 1 สำเร็จ ยังไม่ได้บันทึกค่า; ไม่ยืนยัน schema หรือข้อมูลทุกหน้า", counts, issues};
  if (process.env.DATABASE_URL || fs.existsSync(filename)) return {ok:false, message:"มีการตั้งค่าฐานข้อมูลระหว่างทดสอบ จึงไม่เขียนทับ", issues:["ตรวจค่าปัจจุบันก่อนดำเนินการ"]};
  try {
    fs.mkdirSync(directory, {recursive:true, mode:0o700});
    const temporary = path.join(directory, `.database-${randomBytes(12).toString("hex")}.tmp`);
    try { fs.writeFileSync(temporary, JSON.stringify({url}), {flag:"wx", mode:0o600}); fs.linkSync(temporary, filename); }
    finally { try { fs.unlinkSync(temporary); } catch {} }
    return {ok:true, saved:true, message:"บันทึกการเชื่อมต่อหลัง MySQL ตอบ SELECT 1 สำเร็จ; ไม่ยืนยัน schema หรือข้อมูลทุกหน้า", counts, issues};
  } catch { return {ok:false, message:"บันทึกไม่สำเร็จ ไม่มีการเขียนทับค่าเดิม", issues:["ตรวจสิทธิ์เขียนโฟลเดอร์ส่วนตัวและพื้นที่ดิสก์", "ตรวจว่ามีการตั้งค่าฐานข้อมูลอยู่แล้วหรือไม่"]}; }
}
