'use client';
import {deleteNews} from './actions';
export default function DeleteNewsButton({id, title}:{id:string;title:string}) {
 return <form action={deleteNews} onSubmit={e=>{if(!window.confirm(`ลบข่าว “${title}” อย่างถาวร? การลบนี้ไม่สามารถย้อนกลับได้`)) e.preventDefault();}}><input type="hidden" name="id" value={id}/><button type="submit" className="text-red-700 underline">ลบ</button></form>;
}
