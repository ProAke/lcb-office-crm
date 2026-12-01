import bcrypt from "bcryptjs";
import type { SessionUser } from "./session";
import { bootstrapConfig } from "./bootstrap";
import { fileSetupConfig } from "./file-setup";
import { authenticateLegacy, type LegacyRow } from "./legacy-auth";
import { getPool } from "./db";
import type { RowDataPacket } from "mysql2";

/** Legacy login is opt-in; production requires an explicit strong session secret. */

type UserRecord = SessionUser & { passwordHash: string; active: boolean };

// admin / admin  (ตามที่แจ้งมา) — hash นี้เป็น bcrypt cost 10
const MOCK_USERS: UserRecord[] = [
  {
    id: 1,
    name: "Administrator",
    email: "admin",
    role: "admin",
    active: true,
    passwordHash:
      "$2b$10$cVFL0NMwaQwtaW.SUFgQG.y.HWOsclHsQD3PnRv0BqV6ONLZeYsK6",
  },
];

async function findUserByEmail(email: string): Promise<UserRecord | null> {
  const key = email.trim().toLowerCase();
  return (
    MOCK_USERS.find(
      (u) => u.email.toLowerCase() === key || u.name.toLowerCase() === key,
    ) ?? null
  );
}

export type LoginResult =
  | { ok: true; user: SessionUser }
  | { ok: false; message: string };

export async function login(
  email: string,
  password: string,
): Promise<LoginResult> {
  if ((process.env.NODE_ENV === "production" && process.env.LEGACY_AUTH_ENABLED === "true") || (process.env.NODE_ENV !== "production" && process.env.LEGACY_AUTH_DEV_ENABLED === "true")) {
    const secret = process.env.AUTH_SECRET;
    if (process.env.NODE_ENV === "production" && (!secret || secret.length < 32 || ["change-me-to-a-random-32-byte-string", "dev-only-secret-please-change-in-production-32"].includes(secret))) throw new Error("AUTH_SECRET missing");
    const user = await authenticateLegacy(email.trim(), password, async (sql, values) => {
      const [rows] = await getPool().execute<(RowDataPacket & LegacyRow)[]>(sql, values);
      return rows;
    }, secret);
    return user ? { ok: true, user } : { ok: false, message: "อีเมลหรือรหัสผ่านไม่ถูกต้อง" };
  }
  if (process.env.NODE_ENV === "production") {
    const fileConfig = fileSetupConfig();
    const config = fileConfig ?? bootstrapConfig();
    if (!config) return { ok: false, message: "ยังไม่ได้ตั้งค่าระบบยืนยันตัวตนจริง ไม่สามารถเข้าสู่ระบบ production ได้" };
    // bcrypt truncates input at 72 bytes: reject long inputs and weak passwords.
    const size = Buffer.byteLength(password, "utf8");
    if (email.trim().toLowerCase() !== "admin" || size < 16 || size > 72 || !(await bcrypt.compare(password, config.hash))) {
      return { ok: false, message: "อีเมลหรือรหัสผ่านไม่ถูกต้อง" };
    }
    return { ok: true, user: { id: -1, name: "ผู้ดูแลชั่วคราว", email: "admin", role: "admin", bootstrap: true, ...(fileConfig ? { fileSetup: true } : {}) } };
  }
  if (!email || !password) {
    return { ok: false, message: "กรุณากรอกอีเมลและรหัสผ่าน" };
  }

  const user = await findUserByEmail(email);
  // ข้อความ error แบบเดียวกันทั้งกรณีไม่มีผู้ใช้/รหัสผิด (กัน enumeration)
  if (!user) {
    return { ok: false, message: "อีเมลหรือรหัสผ่านไม่ถูกต้อง" };
  }
  if (!user.active) {
    return { ok: false, message: "บัญชีนี้ถูกระงับการใช้งาน" };
  }

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) {
    return { ok: false, message: "อีเมลหรือรหัสผ่านไม่ถูกต้อง" };
  }

  // ตัดฟิลด์ที่ไม่ควรอยู่ใน session ออก
  const sessionUser: SessionUser = {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  };
  return { ok: true, user: sessionUser };
}
