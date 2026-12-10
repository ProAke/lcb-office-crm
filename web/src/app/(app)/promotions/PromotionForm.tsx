"use client";
import { useActionState, useState } from 'react';
import HtmlEditor from '@/components/HtmlEditor';
import { saveOfficePromotion, deleteOfficePromotion } from './office-actions';
export type PromotionValues = { id?: number; title?: string; content?: string; image_url?: string; link_url?: string; post_date?: string; status?: string };
export default function PromotionForm({ initial = {} }: { initial?: PromotionValues }) {
  const [state, action, pending] = useActionState(saveOfficePromotion, {});
  const [content, setContent] = useState(initial.content ?? "");
  return <form action={action} className="card space-y-3 p-5"><input type="hidden" name="id" value={initial.id ?? ''}/>
    <label className="block text-sm">ชื่อโปรโมชั่น<input name="title" className="input mt-1" required maxLength={255} defaultValue={initial.title} /></label>
    <div className="space-y-2"><p className="text-sm">รายละเอียดโปรโมชั่น</p><HtmlEditor name="content" value={content} onChange={setContent} /></div>
    <p className="text-xs text-amber-800">ระบบจะลบ HTML ที่ไม่ปลอดภัย เช่น script, iframe และรูปแบบ CSS ก่อนบันทึก ลิงก์ YouTube ใช้เป็นลิงก์ปกติ</p>
    <label className="block text-sm">URL ภาพปก HTTPS<input name="image_url" type="url" className="input mt-1" maxLength={255} defaultValue={initial.image_url?.startsWith('https://') ? initial.image_url : ''} /></label>
    {initial.image_url && !initial.image_url.startsWith('https://') && <p className="text-xs text-amber-800">ภาพเดิมเป็นพาธจาก Office PHP หากเว้นว่างระบบจะเก็บพาธภาพเดิมไว้</p>}
    <label className="block text-sm">ลิงก์เพิ่มเติม HTTPS<input name="link_url" type="url" className="input mt-1" maxLength={255} defaultValue={initial.link_url} /></label>
    <div className="grid gap-3 sm:grid-cols-2"><label className="text-sm">วันที่เผยแพร่<input name="post_date" type="datetime-local" className="input mt-1" defaultValue={initial.post_date} /></label><label className="text-sm">สถานะ<select name="status" className="input mt-1" defaultValue={['active','inactive','scheduled'].includes(initial.status ?? '') ? initial.status : 'inactive'}><option value="inactive">ปิด</option><option value="active">เปิด</option><option value="scheduled">กำหนดเวลา (ยังไม่มี scheduler)</option></select></label></div>
    {state.error && <p role="alert" className="text-sm text-red-700">{state.error}</p>}{state.success && <p role="status" className="text-sm text-green-700">{state.success}</p>}<button disabled={pending} className="btn-primary">{pending ? 'กำลังบันทึก…' : 'บันทึกโปรโมชั่น'}</button>
  </form>;
}
export function DeletePromotion({id}: {id:number}) {
  const [state, action, pending] = useActionState(deleteOfficePromotion, {});
  return <form action={action} onSubmit={e=>{if (!window.confirm('ลบโปรโมชั่นนี้ใช่หรือไม่?')) e.preventDefault();}}><input type="hidden" name="id" value={id}/><button disabled={pending} className="text-sm text-red-700">{pending ? 'กำลังลบ…' : 'ลบ'}</button>{state.error && <p role="alert" className="text-xs text-red-700">{state.error}</p>}</form>;
}
