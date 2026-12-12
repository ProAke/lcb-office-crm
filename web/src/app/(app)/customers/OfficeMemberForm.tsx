"use client";
import { useActionState } from 'react';
import Link from 'next/link';
import { createOfficeMember } from './office-actions';
export default function OfficeMemberForm() {
 const [state,action,pending]=useActionState(createOfficeMember,{});
 return <details className="card"><summary className="cursor-pointer p-4 text-sm font-semibold text-brand-700">＋ เพิ่มสมาชิกใหม่</summary><form action={action} className="grid gap-3 border-t border-line p-4 sm:grid-cols-2"><label className="text-sm">ชื่อ *<input name="name" className="input mt-1" maxLength={100} required/></label><label className="text-sm">นามสกุล<input name="lastname" className="input mt-1" maxLength={100}/></label><label className="text-sm">เบอร์โทรศัพท์ *<input name="phone" type="tel" className="input mt-1" maxLength={20} required/></label><label className="text-sm">ที่อยู่<input name="address" className="input mt-1" maxLength={1000}/></label><p className="text-xs text-muted sm:col-span-2">สมาชิกใหม่ได้รับ 100 คะแนน บัญชี LINE ไม่ได้เชื่อมโดยการกรอกเบอร์โทร</p>{state.error && <p role="alert" className="text-sm text-red-700 sm:col-span-2">{state.error}</p>}{state.success && <p role="status" className="text-sm text-green-700 sm:col-span-2">{state.success} {state.id && <Link className="underline" href={`/customers/${state.id}`}>ดูข้อมูลสมาชิก</Link>}</p>}<div className="sm:col-span-2"><button className="btn-primary sm:w-auto sm:px-8" disabled={pending}>{pending?'กำลังบันทึก…':'บันทึกสมาชิก'}</button></div></form></details>;
}
