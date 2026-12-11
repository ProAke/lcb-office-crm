/** Non-destructive, additive initialization. Only a missing table triggers DDL. */
export const TEAM_PROFILE_SELECT = 'SELECT id,full_name,phone,email,position,active FROM crm_team_profiles ORDER BY id DESC LIMIT 100';
export const TEAM_PROFILE_CREATE = `CREATE TABLE IF NOT EXISTS \`crm_team_profiles\` (
  \`id\` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  \`full_name\` VARCHAR(255) NOT NULL,
  \`phone\` VARCHAR(40) NOT NULL DEFAULT '',
  \`email\` VARCHAR(255) NOT NULL DEFAULT '',
  \`position\` VARCHAR(120) NOT NULL DEFAULT '',
  \`active\` TINYINT(1) NOT NULL DEFAULT 1,
  \`created_at\` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  \`updated_at\` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (\`id\`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`;
export type TeamSetupResult<T> = { ok: true; rows: T[] } | { ok: false; reason: 'create_denied' | 'unavailable' };
const code = (error: unknown): string => typeof error === 'object' && error !== null && 'code' in error && typeof error.code === 'string' ? error.code : '';
/** Caller must enforce authorization; callbacks use the configured Office DB only. */
export async function loadTeamWithAutoSetup<T>(read: () => Promise<T[]>, create: (sql: string) => Promise<void>): Promise<TeamSetupResult<T>> {
  try { return {ok:true, rows:await read()}; }
  catch (error) {
    if (code(error) !== 'ER_NO_SUCH_TABLE') return {ok:false, reason:'unavailable'};
  }
  try { await create(TEAM_PROFILE_CREATE); }
  catch (error) { return {ok:false, reason:code(error) === 'ER_TABLEACCESS_DENIED_ERROR' || code(error) === 'ER_DBACCESS_DENIED_ERROR' || code(error) === 'ER_SPECIFIC_ACCESS_DENIED_ERROR' ? 'create_denied' : 'unavailable'}; }
  try { return {ok:true, rows:await read()}; }
  catch { return {ok:false, reason:'unavailable'}; }
}
