/** Validate untrusted identifiers and authorize every delete on the server. */
export function canDeleteNews(user: {role?: string; bootstrap?: boolean} | null, rawId: FormDataEntryValue | null): number | null {
 if (!user || user.role !== 'admin' || user.bootstrap || typeof rawId !== 'string' || !/^[1-9]\d*$/.test(rawId)) return null;
 const id = Number(rawId);
 return Number.isSafeInteger(id) ? id : null;
}
