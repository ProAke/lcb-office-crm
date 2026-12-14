import { cleanPromotionHtml } from './promotion-content.ts';

// An explicit marker keeps old plain text (including literal angle brackets) as text.
export const NEWS_HTML_MARKER = '<!--lcb-news-html-v1-->';
const escapeText = (value: string) => value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
export function newsEditorContent(value: string): string {
 return value.startsWith(NEWS_HTML_MARKER) ? cleanPromotionHtml(value.slice(NEWS_HTML_MARKER.length)) : `<p>${escapeText(value).replace(/\r\n|\r|\n/g, '<br>')}</p>`;
}
export function newsPublicHtml(value: string): string {
 return newsEditorContent(value);
}
export function encodeNewsHtml(value: string): string | null {
 if (!value.trim() || value.length > 30000) return null;
 const safe = cleanPromotionHtml(value).trim();
 // Do not accept editor output containing only markup or unsafe content.
 const text = safe.replace(/<[^>]*>/g, '').replace(/&nbsp;|&#160;|\s/g, '');
 if (!text && !/<img\s[^>]*src="https:\/\//i.test(safe)) return null;
 const stored = NEWS_HTML_MARKER + safe;
 return Buffer.byteLength(stored, 'utf8') <= 65535 ? stored : null;
}
