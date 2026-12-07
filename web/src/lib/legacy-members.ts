/** Office PHP dashboard/member/index.php: read-only member list, without schema changes. */
export const PAGE_SIZE = 50;
export type Member = { id: number; name: string | null; lastname: string | null; phone: string | null; points: number | string | null; registered: string | null };
export type MemberQuery = (sql: string, params: (string | number)[]) => Promise<Member[]>;

export async function listLegacyMembers(query: MemberQuery, search: string, page: number): Promise<{ members: Member[]; hasNext: boolean }> {
  const term = search.trim().slice(0, 100);
  const safePage = Number.isSafeInteger(page) && page >= 1 && page <= 10000 ? page : 1;
  // Escape wildcard characters so searching a phone/name is literal, not an arbitrary SQL pattern.
  const pattern = `%${term.replace(/[!%_]/g, "!$&")}%`;
  const where = term ? " WHERE (`name` LIKE ? ESCAPE '!' OR `lastname` LIKE ? ESCAPE '!' OR `phone` LIKE ? ESCAPE '!')" : "";
  const sql = "SELECT `id`, `name`, `lastname`, `phone`, `points`, DATE_FORMAT(`create_date`, '%Y-%m-%d') AS registered FROM `tb_member`" + where + " ORDER BY `id` DESC LIMIT ? OFFSET ?";
  const params = [...(term ? [pattern, pattern, pattern] : []), PAGE_SIZE + 1, (safePage - 1) * PAGE_SIZE];
  const rows = await query(sql, params);
  return {members: rows.slice(0, PAGE_SIZE), hasNext: rows.length > PAGE_SIZE};
}
