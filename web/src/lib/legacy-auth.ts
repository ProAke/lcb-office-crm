import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import bcrypt from "bcryptjs";
import { verify as verifyArgon2 } from "@node-rs/argon2";

/** Legacy MD5 remains weak; restrict access and replace weak passwords before public use. */
export type LegacyRow = { ID: number; USERNAME: string; PASSWORD: string; FULLNAME: string | null; STATUS: number; LEVEL: string | null };
export type LegacyUser = { id: number; name: string; email: string; role: "admin"; legacyFingerprint: string };
export const LEGACY_ACCOUNT_QUERY = "SELECT `ID`, `USERNAME`, `PASSWORD`, `FULLNAME`, `STATUS`, `LEVEL` FROM `tb_admin_user` WHERE `USERNAME` = ? LIMIT 2";

export async function verifyLegacyPassword(password: string, hash: string): Promise<boolean> {
  if (!password || Buffer.byteLength(password, "utf8") > 72 || typeof hash !== "string") return false;
  try {
    if (/^[a-f0-9]{32}$/i.test(hash)) {
      const actual = createHash("md5").update(password, "utf8").digest();
      return timingSafeEqual(actual, Buffer.from(hash, "hex"));
    }
    if (/^\$2[aby]\$\d{2}\$[./A-Za-z0-9]{53}$/.test(hash)) {
      const cost = Number(hash.slice(4, 6));
      if (cost < 4 || cost > 14) return false;
      return await bcrypt.compare(password, hash.replace(/^\$2y\$/, "$2b$"));
    }
    if (/^\$argon2(?:id|i|d)\$/.test(hash) && hash.length <= 512) return await verifyArgon2(hash, password);
  } catch { /* invalid hash: fail closed */ }
  return false;
}

export async function authenticateLegacy(
  username: string, password: string,
  lookup: (sql: string, values: string[]) => Promise<LegacyRow[]>,
  secret = "development-only",
): Promise<LegacyUser | null> {
  if (!username || username.length > 100 || !password || Buffer.byteLength(password, "utf8") > 72) return null;
  const rows = await lookup(LEGACY_ACCOUNT_QUERY, [username]);
  // A duplicate username is ambiguous; never pick an arbitrary account.
  if (rows.length !== 1) return null;
  const user = rows[0];
  if (!Number.isSafeInteger(user.ID) || user.ID < 1 || Number(user.STATUS) !== 1 || user.LEVEL !== "admin") return null;
  if (!(await verifyLegacyPassword(password, user.PASSWORD))) return null;
  return { id: user.ID, name: user.FULLNAME || user.USERNAME, email: user.USERNAME, role: "admin", legacyFingerprint: legacyFingerprint(user, secret) };
}

export function legacyFingerprint(user: LegacyRow, secret: string): string {
  return createHmac("sha256", secret).update(JSON.stringify([user.ID, user.USERNAME, user.PASSWORD, user.STATUS, user.LEVEL])).digest("hex");
}
