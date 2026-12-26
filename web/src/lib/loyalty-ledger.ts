import { createHash } from "node:crypto";
import type { PoolConnection, ResultSetHeader, RowDataPacket } from "mysql2/promise";

export const LOYALTY_RULES = { earnMin: 100, earnMax: 5000, balanceMax: 5000, redeemMin: 100, redeemMax: 2500 } as const;
export const LOYALTY_SOURCES = ["service", "online_order", "other", "manual"] as const;
export type LoyaltySource = (typeof LOYALTY_SOURCES)[number];
export type LoyaltyEntryType = "earn" | "redeem";

export type LoyaltyCommand = {
  memberId: number;
  type: LoyaltyEntryType;
  source: LoyaltySource;
  reference: string;
  points: number;
  note: string;
  actorId: number;
};

export type LoyaltyCommandError = "invalid" | "duplicate" | "insufficient" | "not_found";

export function validateLoyaltyCommand(input: LoyaltyCommand): LoyaltyCommandError | null {
  if (!Number.isSafeInteger(input.memberId) || input.memberId < 1 || !Number.isSafeInteger(input.actorId) || input.actorId < 0) return "invalid";
  if (input.type !== "earn" && input.type !== "redeem") return "invalid";
  if (!(LOYALTY_SOURCES as readonly string[]).includes(input.source)) return "invalid";
  const min = input.type === "earn" ? LOYALTY_RULES.earnMin : LOYALTY_RULES.redeemMin;
  const max = input.type === "earn" ? LOYALTY_RULES.earnMax : LOYALTY_RULES.redeemMax;
  if (!Number.isSafeInteger(input.points) || input.points < min || input.points > max) return "invalid";
  if (typeof input.reference !== "string" || input.reference.trim().length < 2 || input.reference.trim().length > 160 || /[\u0000-\u001f\u007f]/.test(input.reference)) return "invalid";
  if (typeof input.note !== "string" || input.note.length > 500) return "invalid";
  return null;
}

export function loyaltyIdempotencyKey(memberId: number, source: string, reference: string, type: string) {
  return createHash("sha256").update(`lcb-loyalty-v1:${memberId}:${source}:${reference.trim()}:${type}`).digest("hex");
}

function isDuplicate(error: unknown) {
  return !!error && typeof error === "object" && "code" in error && (error as { code?: string }).code === "ER_DUP_ENTRY";
}

/** Write one auditable ledger event. Caller must provide a transaction-capable InnoDB connection. */
export async function recordLoyaltyPoints(connection: PoolConnection, input: LoyaltyCommand): Promise<{ ok: true; balance: number } | { ok: false; error: LoyaltyCommandError }> {
  const invalid = validateLoyaltyCommand(input);
  if (invalid) return { ok: false, error: invalid };
  const memberId = input.memberId;
  try {
    const [members] = await connection.execute<(RowDataPacket & { id: number })[]>("SELECT `id` FROM `tb_member` WHERE `id` = ? LIMIT 1 FOR UPDATE", [memberId]);
    if (members.length !== 1) return { ok: false, error: "not_found" };
    const [balances] = await connection.execute<(RowDataPacket & { balance: string | number })[]>("SELECT COALESCE(SUM(`points_delta`), 0) AS `balance` FROM `crm_loyalty_points_ledger` WHERE `member_id` = ?", [memberId]);
    const balance = Number(balances[0]?.balance ?? 0);
    if (!Number.isSafeInteger(balance) || balance < 0) return { ok: false, error: "invalid" };
    const delta = input.type === "earn" ? input.points : -input.points;
    const nextBalance = balance + delta;
    if (!Number.isSafeInteger(nextBalance)) return { ok: false, error: "invalid" };
    if (nextBalance < 0) return { ok: false, error: "insufficient" };
    if (input.type === "earn" && nextBalance > LOYALTY_RULES.balanceMax) return { ok: false, error: "invalid" };
    const idempotency = loyaltyIdempotencyKey(memberId, input.source, input.reference, input.type);
    await connection.execute<ResultSetHeader>(
      "INSERT INTO `crm_loyalty_points_ledger` (`member_id`,`entry_type`,`source`,`source_reference`,`points_delta`,`note`,`actor_id`,`idempotency_key`) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
      [memberId, input.type, input.source, input.reference.trim(), delta, input.note.trim(), input.actorId, idempotency],
    );
    return { ok: true, balance: balance + delta };
  } catch (error) {
    if (isDuplicate(error)) return { ok: false, error: "duplicate" };
    throw error;
  }
}

/** Append an exact compensating entry; never edits or deletes a posted transaction. */
export async function reverseLoyaltyEntry(connection: PoolConnection, memberId: number, entryId: number, actorId: number, reason: string): Promise<{ ok: true; balance: number } | { ok: false; error: LoyaltyCommandError }> {
  if (!Number.isSafeInteger(memberId) || memberId < 1 || !Number.isSafeInteger(entryId) || entryId < 1 || !Number.isSafeInteger(actorId) || actorId < 1 || !reason.trim() || reason.length > 500) return { ok: false, error: "invalid" };
  try {
    const [members] = await connection.execute<(RowDataPacket & { id: number })[]>("SELECT `id` FROM `tb_member` WHERE `id` = ? LIMIT 1 FOR UPDATE", [memberId]);
    if (members.length !== 1) return { ok: false, error: "not_found" };
    const [entries] = await connection.execute<(RowDataPacket & { id: number; points_delta: string | number; source: string })[]>("SELECT `id`,`points_delta`,`source` FROM `crm_loyalty_points_ledger` WHERE `id` = ? AND `member_id` = ? AND `entry_type` IN ('earn','redeem','opening') LIMIT 1 FOR UPDATE", [entryId, memberId]);
    const entry = entries[0];
    if (!entry) return { ok: false, error: "not_found" };
    const [balances] = await connection.execute<(RowDataPacket & { balance: string | number })[]>("SELECT COALESCE(SUM(`points_delta`), 0) AS `balance` FROM `crm_loyalty_points_ledger` WHERE `member_id` = ?", [memberId]);
    const balance = Number(balances[0]?.balance ?? 0), delta = -Number(entry.points_delta), nextBalance = balance + delta;
    if (!Number.isSafeInteger(balance) || !Number.isSafeInteger(delta) || !Number.isSafeInteger(nextBalance)) return { ok: false, error: "invalid" };
    if (nextBalance < 0) return { ok: false, error: "insufficient" };
    const key = createHash("sha256").update(`lcb-loyalty-reversal-v1:${memberId}:${entryId}`).digest("hex");
    await connection.execute<ResultSetHeader>(
      "INSERT INTO `crm_loyalty_points_ledger` (`member_id`,`entry_type`,`source`,`source_reference`,`points_delta`,`note`,`actor_id`,`reversal_of`,`idempotency_key`) VALUES (?, 'reversal', ?, ?, ?, ?, ?, ?, ?)",
      [memberId, entry.source, `reversal:${entryId}`, delta, reason.trim(), actorId, entryId, key],
    );
    return { ok: true, balance: balance + delta };
  } catch (error) {
    if (isDuplicate(error)) return { ok: false, error: "duplicate" };
    throw error;
  }
}
