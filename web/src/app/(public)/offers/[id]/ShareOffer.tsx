"use client";
import { useState } from 'react';
export default function ShareOffer({url,title}:{url:string;title:string}) {
 const [message,setMessage]=useState('');
 async function share() { try {if (navigator.share) {await navigator.share({title,url});return;} await navigator.clipboard.writeText(url); setMessage('คัดลอกลิงก์แล้ว');} catch {setMessage('ไม่สามารถแชร์ได้ กรุณาคัดลอกลิงก์จากแถบที่อยู่');} }
 return <div className="mt-5 flex flex-wrap items-center gap-3 text-sm"><span className="font-semibold text-slate-600">แชร์โปรโมชั่น</span><button type="button" onClick={share} className="rounded-lg border border-slate-300 bg-white px-4 py-2">แชร์ / คัดลอกลิงก์</button><a href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`} target="_blank" rel="noopener noreferrer" className="rounded-lg bg-[#1877f2] px-4 py-2 font-semibold text-white">Facebook</a><a href={`https://social-plugins.line.me/lineit/share?url=${encodeURIComponent(url)}`} target="_blank" rel="noopener noreferrer" className="rounded-lg bg-[#06a94d] px-4 py-2 font-semibold text-white">LINE</a><span role="status" className="text-xs text-slate-600">{message}</span></div>;
}
