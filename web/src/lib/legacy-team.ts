/** Metadata columns confirmed from the old admin table; no passwords or member information. */
export const LEGACY_TEAM_QUERY = "SELECT `ID`, `FULLNAME`, `STATUS`, `LEVEL` FROM `tb_admin_user` ORDER BY `ID` ASC LIMIT 101";
export type TeamRow = { ID: number; FULLNAME: string | null; STATUS: number | null; LEVEL: string | null };
export async function listLegacyTeam(query: (sql: string) => Promise<TeamRow[]>) {
  const rows = await query(LEGACY_TEAM_QUERY);
  return { staff: rows.slice(0, 100), hasMore: rows.length > 100 };
}
