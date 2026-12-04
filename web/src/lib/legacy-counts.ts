import mysql from "mysql2";

export type LegacyCounts = { members: number; bookings: number; activePromotions: number };
export const LEGACY_COUNTS_QUERY = "SELECT (SELECT COUNT(*) FROM tb_member) AS members, (SELECT COUNT(*) FROM tb_booking) AS bookings, (SELECT COUNT(*) FROM tb_promotion WHERE status = 'active') AS active_promotions";

export function parseLegacyCounts(value: unknown): LegacyCounts {
  if (!value || typeof value !== "object") throw new Error("invalid result");
  const row = value as Record<string, unknown>;
  function count(key: string): number {
    const raw = row[key];
    if ((typeof raw !== "number" && !(typeof raw === "string" && /^\d+$/.test(raw))) || !Number.isSafeInteger(Number(raw)) || Number(raw) < 0) throw new Error("invalid count");
    return Number(raw);
  }
  return { members: count("members"), bookings: count("bookings"), activePromotions: count("active_promotions") };
}

/** One read-only, time-limited probe. Never return credentials or raw DB errors. */
export async function getLegacyCounts(url: string | undefined): Promise<LegacyCounts | null> {
  if (!url) return null;
  try {
    return await new Promise<LegacyCounts>((resolve, reject) => {
      const connection = mysql.createConnection(url);
      let finished = false;
      const finish = (err?: Error | null, result?: LegacyCounts) => {
        if (finished) return;
        finished = true; clearTimeout(timer); connection.destroy();
        if (err || !result) reject(err ?? new Error("invalid result")); else resolve(result);
      };
      const timer = setTimeout(() => finish(new Error("timeout")), 8000);
      connection.query(LEGACY_COUNTS_QUERY, (error, rows) => {
        if (error) return finish(error);
        try { finish(null, parseLegacyCounts(Array.isArray(rows) ? rows[0] : undefined)); }
        catch { finish(new Error("invalid result")); }
      });
    });
  } catch { return null; }
}
