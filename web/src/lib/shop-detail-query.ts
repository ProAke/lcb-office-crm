export type ShopProductIdentity = { id: number; brand: string; category: string };

export function parseShopProductId(value: unknown): number | null {
  if (typeof value !== "string" || !/^\d{1,12}$/.test(value)) return null;
  const id = Number(value);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}

export function shopProductDetailQuery(id: number) {
  return {
    sql: "SELECT id,name,brand,category,price,image FROM tb_products WHERE status = ? AND id = ? LIMIT 1",
    params: ["active", id] as (string | number)[],
  };
}

export function shopRelatedProductsQuery(product: ShopProductIdentity) {
  const conditions = ["status = ?", "id <> ?"];
  const params: (string | number)[] = ["active", product.id];
  if (product.category) {
    conditions.push("category = ?");
    params.push(product.category);
  } else if (product.brand) {
    conditions.push("brand = ?");
    params.push(product.brand);
  } else {
    return null;
  }
  return {
    sql: `SELECT id,name,brand,category,price,image FROM tb_products WHERE ${conditions.join(" AND ")} ORDER BY id DESC LIMIT 4`,
    params,
  };
}
