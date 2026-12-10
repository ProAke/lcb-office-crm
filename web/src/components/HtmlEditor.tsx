"use client";
import dynamic from 'next/dynamic';
import { useState } from 'react';
const ClassicHtmlEditor = dynamic(() => import('./editor/ClassicHtmlEditor'), {ssr:false, loading:() => <p role="status">กำลังโหลดตัวแก้ไข…</p>});

/** Source mode also works without loading CKEditor. Data stays in parent across mode switches. */
export default function HtmlEditor({value,onChange,name}: {value:string; onChange:(value:string)=>void; name?:string}) {
  const [visual,setVisual] = useState(true);
  return <div className="space-y-2">
    {name && <input type="hidden" name={name} value={value} />}
    <div className="flex gap-2 text-xs"><button type="button" aria-pressed={visual} onClick={()=>setVisual(true)} className="rounded border px-3 py-2">ตัวแก้ไขแบบมองเห็น</button><button type="button" aria-pressed={!visual} onClick={()=>setVisual(false)} className="rounded border px-3 py-2">แก้ HTML โดยตรง</button></div>
    {visual ? <ClassicHtmlEditor value={value} onChange={onChange}/> : <textarea aria-label="แก้ไข HTML โดยตรง" className="input font-mono" value={value} onChange={e=>onChange(e.target.value)} rows={14} />}
    <p className="text-xs text-muted">ตัวแก้ไขอาจปรับรูปแบบ HTML เดิมเมื่อแก้ไข ตรวจเนื้อหาก่อนบันทึก · รูปภาพแทรกด้วย URL ไม่ใช่อัปโหลด</p>
  </div>;
}
