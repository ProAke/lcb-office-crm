/** Read-only projections from the Office PHP repository; deployed schema must be verified. */
export type CatalogQuery = (sql: string, params: (string | number)[]) => Promise<Record<string, unknown>[]>;
export const PAGE_SIZE = 50;
export function safePage(value: unknown): number {
  const n = typeof value === 'string' && /^\d+$/.test(value) ? Number(value) : 1;
  return Number.isSafeInteger(n) && n >= 1 && n <= 10000 ? n : 1;
}
export async function listOfficeProducts(query: CatalogQuery, brand: string, category: string, page: number) {
  const conditions: string[] = [], params: (string | number)[] = [];
  if (brand) { conditions.push('`brand` = ?'); params.push(brand.slice(0, 255)); }
  if (category) { conditions.push('`category` = ?'); params.push(category.slice(0, 255)); }
  const sql = 'SELECT `id`, `name`, `brand`, `category`, `price` FROM `tb_products`' + (conditions.length ? ' WHERE ' + conditions.join(' AND ') : '') + ' ORDER BY `id` DESC LIMIT ? OFFSET ?';
  params.push(PAGE_SIZE + 1, (safePage(String(page)) - 1) * PAGE_SIZE);
  const [products, brands, categories] = await Promise.all([
    query(sql, params), query('SELECT `id`, `name` FROM `tb_brand` ORDER BY `name` ASC LIMIT 1000', []),
    query('SELECT `id`, `name` FROM `tb_product_category` ORDER BY `name` ASC LIMIT 1000', []),
  ]);
  return {products: products.slice(0, PAGE_SIZE), hasNext: products.length > PAGE_SIZE, brands, categories};
}
export async function listOfficePromotions(query: CatalogQuery, page: number) {
  const rows = await query('SELECT `id`, `title`, `status`, DATE_FORMAT(`create_date`, \'%Y-%m-%d %H:%i:%s\') AS `created` FROM `tb_promotion` ORDER BY `post_date` DESC, `id` DESC LIMIT ? OFFSET ?', [PAGE_SIZE + 1, (safePage(String(page)) - 1) * PAGE_SIZE]);
  return {promotions: rows.slice(0, PAGE_SIZE), hasNext: rows.length > PAGE_SIZE};
}
