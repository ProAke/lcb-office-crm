import { SHOP_PAGE_SIZE, shopPage } from './shop-utils.ts';
export function shopQuery(category:string, search:string, page:number) {
 const where=['`status` = ?'], params:(string|number)[]=['active'];
 if (category) {where.push('`category` = ?');params.push(category.slice(0,255));}
 if (search) {const q=`%${search.slice(0,100).replace(/[!%_]/g,'!$&')}%`;where.push("(`name` LIKE ? ESCAPE '!' OR `brand` LIKE ? ESCAPE '!' OR `category` LIKE ? ESCAPE '!')");params.push(q,q,q);}
 return {sql:`SELECT id,name,brand,category,price,image FROM tb_products WHERE ${where.join(' AND ')} ORDER BY id DESC LIMIT ? OFFSET ?`,params:[...params,SHOP_PAGE_SIZE+1,(shopPage(String(page))-1)*SHOP_PAGE_SIZE]};
}
export const CATEGORY_QUERY="SELECT category, MAX(NULLIF(image, '')) AS image FROM tb_products WHERE status = ? AND category IS NOT NULL AND category <> '' GROUP BY category ORDER BY category ASC LIMIT 100";
