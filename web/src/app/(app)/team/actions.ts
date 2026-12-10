"use server";
import { getSession } from '@/lib/session';
import { getPool } from '@/lib/db';
import { revalidatePath } from 'next/cache';
import type { ResultSetHeader } from 'mysql2';

export type TeamState = { error?: string; success?: string };
export async function saveTeam(_state: TeamState, form: FormData): Promise<TeamState> {
 const session = await getSession();
 if (session?.role !== 'admin' || session.bootstrap) return {error:'เฉพาะผู้ดูแลระบบเท่านั้น'};
 const rawId=String(form.get('id') ?? ''), id=rawId ? Number(rawId) : 0;
 const name=String(form.get('full_name') ?? '').trim(), phone=String(form.get('phone') ?? '').trim(), email=String(form.get('email') ?? '').trim(), position=String(form.get('position') ?? '').trim(), active=String(form.get('active') ?? '');
 if ((rawId && (!Number.isSafeInteger(id) || id<1)) || !name || name.length>255 || phone.length>40 || email.length>255 || position.length>120 || !['0','1'].includes(active) || (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))) return {error:'กรุณาตรวจข้อมูลพนักงานอีกครั้ง'};
 try {
  if (id) { const [result]=await getPool().execute<ResultSetHeader>('UPDATE crm_team_profiles SET full_name=?,phone=?,email=?,position=?,active=? WHERE id=?',[name,phone,email,position,Number(active),id]); if (!result.affectedRows) return {error:'ไม่พบพนักงาน'}; }
  else await getPool().execute('INSERT INTO crm_team_profiles (full_name,phone,email,position,active) VALUES (?,?,?,?,?)',[name,phone,email,position,Number(active)]);
  revalidatePath('/team'); return {success:'บันทึกข้อมูลพนักงานแล้ว'};
 } catch {return {error:'บันทึกไม่สำเร็จ ตรวจการเชื่อมต่อ สิทธิ์ฐานข้อมูล และติดตั้งตาราง crm_team_profiles'};}
}
