/** Public links only: never accept credentials or non-HTTPS URLs. */
function secureUrl(value: string | undefined, facebookOnly = false): string | null {
 if (!value || value !== value.trim()) return null;
 try {
  const url = new URL(value);
  if (url.protocol !== 'https:' || url.username || url.password) return null;
  if (facebookOnly && !['facebook.com','www.facebook.com','m.facebook.com','fb.com','www.fb.com'].includes(url.hostname.toLowerCase())) return null;
  return url.href;
 } catch { return null; }
}
export function publicNavigation(env: NodeJS.ProcessEnv = process.env) {
 return {
  review: 'https://search.google.com/local/writereview?placeid=ChIJMXEB2gi5AjERV3I1v1oay7s',
  facebook: secureUrl(env.PUBLIC_FACEBOOK_PAGE_URL, true),
  contact: secureUrl(env.PUBLIC_CONTACT_URL),
 };
}
