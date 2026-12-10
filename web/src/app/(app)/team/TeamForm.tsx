"use client";
import { useActionState } from 'react';
import { saveTeam } from './actions';
export type Profile = { id:number; full_name:string; phone:string; email:string; position:string; active:number };
export default function TeamForm({profile}:{profile?:Profile}) {
 const [state, action, pending]=useActionState(saveTeam, {});
 return <form action={action} className="space-y-3"><input type="hidden" name="id" value={profile?.id ?? ''}/><div className="grid gap-3 sm:grid-cols-2">
 {([['full_name','ชื่อและนามสกุล',255],['position','ตำแหน่ง',120],['phone','โทรศัพท์',40],['email','อีเมล',255]] as const).map(([key,label,max])=><label key={key} className="text-sm">{label}<input className="input mt-1" name={key} maxLength={max} required={key==='full_name'} defaultValue={profile?.[key] ?? ''} type={key==='email'?'email':'text'}/></label>)}
 <label className="text-sm">สถานะ<select className="input mt-1" name="active" defaultValue={String(profile?.active ?? 1)}><option value="1">ปฏิบัติงาน</option><option value="0">หยุดปฏิบัติงาน</option></select></label></div>
 {state.error && <p role="alert" className="text-sm text-red-700">{state.error}</p>}{state.success && <p role="status" className="text-sm text-green-700">{state.success}</p>}<button className="btn-primary" disabled={pending}>{pending?'กำลังบันทึก…':'บันทึกข้อมูล'}</button></form>;
}
