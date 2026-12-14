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
 const placeId = env.GOOGLE_PLACE_ID;
 return {
  review: placeId && /^[A-Za-z0-9_-]{1,200}$/.test(placeId) ? `https://search.google.com/local/writereview?placeid=${encodeURIComponent(placeId)}` : null,
  facebook: secureUrl(env.PUBLIC_FACEBOOK_PAGE_URL, true),
  contact: secureUrl(env.PUBLIC_CONTACT_URL),
 };
}
