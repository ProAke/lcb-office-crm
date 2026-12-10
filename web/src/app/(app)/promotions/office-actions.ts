"use server";
import { getSession } from "@/lib/session";
import { getPool } from "@/lib/db";
import { cleanPromotionHtml, validExternalUrl } from "@/lib/promotion-content";
import { revalidatePath } from "next/cache";
import type { RowDataPacket, ResultSetHeader } from "mysql2";

export type FormState = { error?: string; success?: string };
async function authorized() { const user = await getSession(); return user?.role === 'admin' && !user.bootstrap; }
async function supportedStatusSchema() {
  const [rows] = await getPool().execute<RowDataPacket[]>("SELECT DATA_TYPE AS dataType, COLUMN_TYPE AS columnType FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'tb_promotion' AND COLUMN_NAME = 'status'");
  if (rows.length !== 1) return false;
  const dataType = String(rows[0].dataType).toLowerCase(), columnType = String(rows[0].columnType).toLowerCase();
  return dataType === 'enum' ? ['active','inactive','scheduled'].every(s => columnType.includes(`'${s}'`)) : ['varchar', 'char', 'text'].includes(dataType);
}
export async function saveOfficePromotion(_state: FormState, form: FormData): Promise<FormState> {
  if (!(await authorized())) return {error:'เฉพาะผู้ดูแลระบบเท่านั้น'};
  const idText = String(form.get('id') ?? ''); const id = idText ? Number(idText) : 0;
  const title = String(form.get('title') ?? '').trim(), html = String(form.get('content') ?? ''), status = String(form.get('status') ?? '');
  const image = String(form.get('image_url') ?? '').trim(), link = String(form.get('link_url') ?? '').trim(), date = String(form.get('post_date') ?? '').trim();
  if ((idText && (!Number.isSafeInteger(id) || id < 1)) || !title || title.length > 255 || html.length > 200000 || image.length > 255 || link.length > 255 || !validExternalUrl(image) || !validExternalUrl(link) || !['active','inactive','scheduled'].includes(status) || (date && !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(date))) return {error:'กรุณาตรวจชื่อ สถานะ วันที่ และลิงก์ HTTPS อีกครั้ง'};
  try {
    if (!(await supportedStatusSchema())) return {error:'สถานะโปรโมชั่นในฐานไม่ตรงกับรูปแบบที่รองรับ กรุณาให้ผู้ดูแลตรวจ schema ก่อนบันทึก'};
    const content = cleanPromotionHtml(html), postDate = date ? date.replace('T',' ') + ':00' : null;
    if (id) {
      const [result] = await getPool().execute<ResultSetHeader>('UPDATE `tb_promotion` SET `title`=?, `content`=?, `image_url`=COALESCE(?, `image_url`), `link_url`=?, `post_date`=?, `status`=? WHERE `id`=?', [title, content, image || null, link, postDate, status, id]);
      if (!result.affectedRows) return {error:'ไม่พบโปรโมชั่นที่ต้องการแก้ไข'};
    } else await getPool().execute('INSERT INTO `tb_promotion` (`title`,`content`,`image_url`,`link_url`,`post_date`,`status`) VALUES (?,?,?,?,?,?)', [title, content, image, link, postDate, status]);
    revalidatePath('/promotions'); revalidatePath('/offers');
    return {success:'บันทึกโปรโมชั่นแล้ว กรุณาตรวจรายการและหน้าลูกค้า'};
  } catch {return {error:'บันทึกไม่สำเร็จ ตรวจการเชื่อมต่อ สิทธิ์เขียน และ schema ของฐาน Office'};}
}
export async function deleteOfficePromotion(_state: FormState, form: FormData): Promise<FormState> {
  if (!(await authorized())) return {error:'เฉพาะผู้ดูแลระบบเท่านั้น'};
  const id = Number(form.get('id')); if (!Number.isSafeInteger(id) || id < 1) return {error:'รหัสโปรโมชั่นไม่ถูกต้อง'};
  try {
    const [result] = await getPool().execute<ResultSetHeader>('DELETE FROM `tb_promotion` WHERE `id` = ?', [id]);
    if (!result.affectedRows) return {error:'ไม่พบโปรโมชั่นที่ต้องการลบ'};
    revalidatePath('/promotions'); revalidatePath('/offers'); return {success:'ลบโปรโมชั่นแล้ว'};
  } catch { return {error:'ลบไม่สำเร็จ ตรวจสิทธิ์และการเชื่อมต่อฐานข้อมูล'}; }
}
