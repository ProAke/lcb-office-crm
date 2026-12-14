'use client';
import {useState} from 'react';
import HtmlEditor from '@/components/HtmlEditor';
export default function NewsEditor({initial}:{initial:string}) {
 const [content,setContent]=useState(initial);
 return <div className="space-y-2"><p className="text-sm">รายละเอียด</p><HtmlEditor name="content" value={content} onChange={setContent}/><p className="text-xs text-amber-800">ระบบลบ HTML ที่ไม่ปลอดภัย เช่น script, iframe และ CSS ก่อนบันทึก รูปภาพใช้ URL HTTPS ไม่ใช่อัปโหลด กรุณาตรวจผลหลังบันทึก</p></div>;
}
