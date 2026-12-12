/** Office PHP stores uploads/promotion/<generated filename>. Never resolve arbitrary paths. */
export function offerImage(value: unknown): string | null {
 if (typeof value !== 'string') return null;
 const image=value.trim();
 if (/^uploads\/promotion\/[A-Za-z0-9_-]+\.(?:jpe?g|png|gif|webp)$/i.test(image)) return `https://office.laemchabanginterautotire.com/${image}`;
 try { const url=new URL(image); if (url.protocol === 'https:' && !url.username && !url.password) return url.href; } catch { /* unavailable */ }
 return null;
}
