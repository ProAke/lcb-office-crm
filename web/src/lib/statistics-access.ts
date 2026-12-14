/** Aggregate statistics are available only to fully authenticated administrators. */
export function canViewStatistics(user: { role?: string; bootstrap?: boolean } | null): boolean {
 return !!user && user.role === 'admin' && user.bootstrap !== true;
}
