"use client";
import { useMemo, useState } from 'react';
import TeamForm, { type Profile } from './TeamForm';

export default function TeamDirectory({profiles}:{profiles:Profile[]}) {
 const [query,setQuery]=useState('');
 const [filter,setFilter]=useState<'all'|'active'|'inactive'>('all');
 const [editing,setEditing]=useState<number | null>(null);
 const [adding,setAdding]=useState(false);
 const filtered=useMemo(()=>profiles.filter(person=>{
  const matches=[person.full_name,person.position,person.phone,person.email].some(value=>(value || '').toLocaleLowerCase().includes(query.trim().toLocaleLowerCase()));
  return matches && (filter==='all' || (Number(person.active)===1)===(filter==='active'));
 }),[profiles,query,filter]);
 const active=profiles.filter(p=>Number(p.active)===1).length;
 return <div className="space-y-6">
  <div className="grid gap-3 sm:grid-cols-3">{[['พนักงานในรายการ',profiles.length],['ปฏิบัติงาน',active],['หยุดปฏิบัติงาน',profiles.length-active]].map(([label,value])=><div key={label} className="rounded-2xl border border-[#e7e9f1] bg-white px-5 py-4"><p className="text-xs text-slate-500">{label}</p><p className="mt-1 text-2xl font-semibold text-[#25294b]">{value}</p></div>)}</div>
  <div className="flex flex-wrap items-end gap-3"><label className="min-w-[200px] flex-1 text-sm text-slate-600">ค้นหาพนักงาน<input value={query} onChange={e=>setQuery(e.target.value)} className="input mt-1" placeholder="ชื่อ ตำแหน่ง โทรศัพท์ หรืออีเมล" /></label><label className="text-sm text-slate-600">สถานะ<select value={filter} onChange={e=>setFilter(e.target.value as typeof filter)} className="input mt-1"><option value="all">ทั้งหมด</option><option value="active">ปฏิบัติงาน</option><option value="inactive">หยุดปฏิบัติงาน</option></select></label><button type="button" onClick={()=>setAdding(!adding)} className="btn-primary">{adding?'ปิดฟอร์ม':'＋ เพิ่มพนักงาน'}</button></div>
  {adding && <section className="card space-y-4 p-5"><h2 className="font-semibold">เพิ่มพนักงาน</h2><TeamForm/></section>}
  <div className="flex items-center justify-between"><h2 className="font-semibold text-[#25294b]">รายชื่อทีมงาน</h2><span className="text-xs text-slate-500">แสดง {filtered.length} รายการ</span></div>
  {profiles.length===100 && <p className="rounded-lg bg-amber-50 p-3 text-xs text-amber-900">หน้านี้โหลด 100 รายการล่าสุดเท่านั้น การค้นหาและตัวเลขสรุปนับเฉพาะรายการที่โหลด</p>}
  {filtered.length ? <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{filtered.map(person=><article key={person.id} className="rounded-2xl border border-[#e7e9f1] bg-white p-5 shadow-sm"><div className="flex justify-end"><span className={`rounded-full px-2.5 py-1 text-xs font-medium ${Number(person.active)===1?'bg-emerald-50 text-emerald-700':'bg-slate-100 text-slate-600'}`}>{Number(person.active)===1?'ปฏิบัติงาน':'หยุดปฏิบัติงาน'}</span></div><div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#eeeaff] text-xl font-bold text-[#6c5ce7]">{(person.full_name || '?').trim().slice(0,1)}</div><h3 className="mt-3 text-center font-semibold text-[#25294b]">{person.full_name}</h3><p className="mt-1 text-center text-sm text-slate-500">{person.position || 'ยังไม่ระบุตำแหน่ง'}</p><div className="mt-4 space-y-1 border-t border-slate-100 pt-3 text-sm text-slate-600"><p className="break-all">โทรศัพท์: {person.phone || '—'}</p><p className="break-all">อีเมล: {person.email || '—'}</p></div><button type="button" onClick={()=>setEditing(editing===person.id?null:person.id)} className="mt-4 w-full rounded-lg border border-[#e4e2f6] px-3 py-2 text-sm font-medium text-[#6253c7]">{editing===person.id?'ปิดการแก้ไข':'แก้ไขข้อมูล'}</button>{editing===person.id && <div className="mt-4 border-t pt-4"><TeamForm profile={person}/></div>}</article>)}</div> : <p className="rounded-2xl border border-dashed border-slate-200 bg-white p-10 text-center text-sm text-slate-500">{profiles.length?'ไม่พบพนักงานที่ตรงกับการค้นหา':'ยังไม่มีข้อมูลพนักงาน'}</p>}
 </div>;
}
