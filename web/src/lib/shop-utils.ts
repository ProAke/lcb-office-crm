export const SHOP_PAGE_SIZE=24;
export function shopPage(value: unknown): number { const n=typeof value==='string' && /^\d+$/.test(value) ? Number(value) : 1; return Number.isSafeInteger(n) && n>=1 && n<=10000 ? n : 1; }
export function productImage(value: unknown): string | null {
 if (typeof value!=='string') return null;
 const image=value.trim();
 if (/^uploads\/product\/[A-Za-z0-9_-]+\.(?:jpe?g|png|gif|webp)$/i.test(image)) return `https://office.laemchabanginterautotire.com/${image}`;
 try {const url=new URL(image); return url.protocol==='https:' && !url.username && !url.password ? url.href : null;} catch {return null;}
}
