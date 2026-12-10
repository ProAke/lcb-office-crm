import sanitizeHtml from "sanitize-html";

export function cleanPromotionHtml(html: string): string {
  return sanitizeHtml(html, {
    allowedTags: ['p','br','div','span','h1','h2','h3','h4','strong','b','em','i','u','s','ul','ol','li','blockquote','a','img','table','thead','tbody','tr','th','td','hr'],
    allowedAttributes: {a:['href','title'], img:['src','alt','title','width','height'], th:['colspan','rowspan'], td:['colspan','rowspan']},
    allowedSchemes: ['https', 'http', 'mailto'], allowedSchemesByTag: {img:['https']}, allowProtocolRelative:false,
    transformTags: {a: sanitizeHtml.simpleTransform('a', {rel:'noopener noreferrer', target:'_blank'})},
  });
}
export function validExternalUrl(value: string): boolean {
  if (!value) return true;
  try { const url = new URL(value); return url.protocol === 'https:' && !url.username && !url.password; } catch { return false; }
}
