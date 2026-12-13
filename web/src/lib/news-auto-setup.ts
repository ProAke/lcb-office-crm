/** Only an authenticated, non-bootstrap administrator may invoke setup. */
export const NEWS_ADMIN_SELECT = "SELECT id,title,content,DATE_FORMAT(event_date,'%Y-%m-%d') AS event_date,published FROM crm_news ORDER BY id DESC LIMIT 100";
// Keep this schema aligned with migrations/002_news.sql. Never alter an existing table.
export const NEWS_CREATE = `CREATE TABLE IF NOT EXISTS crm_news (
 id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
 title VARCHAR(255) NOT NULL,
 content TEXT NOT NULL,
 event_date DATE NULL,
 published TINYINT(1) NOT NULL DEFAULT 0,
 created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
 INDEX idx_published_date (published, event_date, id)
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`;
export type NewsFailure = 'create_denied' | 'read_denied' | 'schema' | 'connection' | 'unavailable';
export type NewsResult<T> = {ok:true;rows:T[]} | {ok:false;reason:NewsFailure};
const code = (error:unknown) => typeof error === 'object' && error !== null && 'code' in error && typeof error.code === 'string' ? error.code : '';
function classify(error:unknown): NewsFailure {
 const c=code(error);
 if (['ER_TABLEACCESS_DENIED_ERROR','ER_DBACCESS_DENIED_ERROR','ER_SPECIFIC_ACCESS_DENIED_ERROR'].includes(c)) return 'read_denied';
 if (['ER_BAD_FIELD_ERROR','ER_PARSE_ERROR','ER_BAD_TABLE_ERROR'].includes(c)) return 'schema';
 if (['ECONNREFUSED','ECONNRESET','ETIMEDOUT','ENOTFOUND','ER_ACCESS_DENIED_ERROR','PROTOCOL_CONNECTION_LOST'].includes(c)) return 'connection';
 return 'unavailable';
}
export async function loadNewsWithAutoSetup<T>(read:()=>Promise<T[]>, create:(sql:string)=>Promise<void>):Promise<NewsResult<T>> {
 try {return {ok:true,rows:await read()};}
 catch(error) {if(code(error)!=='ER_NO_SUCH_TABLE') return {ok:false,reason:classify(error)};}
 try {await create(NEWS_CREATE);}
 catch(error) {const reason=classify(error); return {ok:false,reason:reason==='read_denied'?'create_denied':reason};}
 try {return {ok:true,rows:await read()};}
 catch(error) {return {ok:false,reason:classify(error)};}
}
