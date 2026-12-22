/** Public links only: never accept credentials or non-HTTPS URLs. */
function secureUrl(value: string | undefined): string | null {
 if (!value || value !== value.trim()) return null;
 try {
  const url = new URL(value);
  if (url.protocol !== 'https:' || url.username || url.password) return null;
  return url.href;
 } catch { return null; }
}
export function publicNavigation(env: NodeJS.ProcessEnv = process.env) {
 return {
  review: 'https://search.google.com/local/writereview?placeid=ChIJMXEB2gi5AjERV3I1v1oay7s',
  maps: 'https://www.google.com/maps/search/?api=1&query=Laem%20Chabang%20Inter%20Auto%20Tire&query_place_id=ChIJMXEB2gi5AjERV3I1v1oay7s',
  facebook: 'https://m.facebook.com/Laemchabanginterautotire',
  contact: secureUrl(env.PUBLIC_CONTACT_URL),
 };
}
