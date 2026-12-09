/** Connection probes are snapshots, not a claim that all CRM functions are operational. */
export function requiredConnectionsPass(database: {status: string}, line: {status: string}): boolean {
  return database.status === "success" && line.status === "success";
}
export function safeDatabaseDetails(value: string | undefined): {host: string; database: string; user: string} | null {
  if (!value) return null;
  try {
    const url = new URL(value);
    if (url.protocol !== "mysql:") return null;
    return {host: url.hostname + (url.port ? `:${url.port}` : ""), database: decodeURIComponent(url.pathname.slice(1)), user: decodeURIComponent(url.username)};
  } catch { return null; }
}
