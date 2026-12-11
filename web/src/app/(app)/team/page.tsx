import type { RowDataPacket } from 'mysql2';
import { getSession } from '@/lib/session';
import { getPool } from '@/lib/db';
import TeamForm, { type Profile } from './TeamForm';
import { listLegacyTeam, type TeamRow } from '@/lib/legacy-team';
import { loadTeamWithAutoSetup, TEAM_PROFILE_SELECT } from '@/lib/team-auto-setup';
export const dynamic='force-dynamic';
export const metadata={title:'พนักงานและทีมงาน'};
export default async function TeamPage() {
 const session=await getSession();
 if (session?.role !== 'admin' || session.bootstrap) return <p>เฉพาะผู้ดูแลระบบเท่านั้น</p>;
 let profiles:Profile[]=[]; let failure: 'create_denied' | 'unavailable' | null = null;
 let legacy: Awaited<ReturnType<typeof listLegacyTeam>> | null = null;
 try { legacy = await listLegacyTeam(async sql => { const [rows] = await getPool().execute<(RowDataPacket & TeamRow)[]>(sql); return rows; }); } catch { /* Report separately from new profiles. */ }
 try { const setup = await loadTeamWithAutoSetup(async () => { const [rows] = await getPool().execute<(RowDataPacket & Profile)[]>(TEAM_PROFILE_SELECT); return rows; }, async sql => { await getPool().query(sql); }); if (setup.ok) profiles=setup.rows; else failure=setup.reason; } catch { failure='unavailable'; }
 return <div className="mx-auto max-w-6xl space-y-5"><header><h1 className="text-xl font-semibold">พนักงานและทีมงาน</h1><p className="mt-1 text-sm text-muted">ข้อมูลพนักงานในฐาน Office แยกจากบัญชีเข้าสู่ระบบ</p></header>
 <p className="rounded-xl bg-amber-50 p-4 text-sm text-amber-900">ข้อมูลส่วนนี้ยังไม่เชื่อมบัญชีเข้าสู่ระบบหรือสิทธิ์ และยังไม่มีบันทึกเวลาเข้าออก การเปลี่ยนสถานะไม่ระงับบัญชี Office เดิม</p>
 {failure ? <p role="alert" className="card p-5 text-amber-800">{failure === 'create_denied' ? 'ระบบพยายามสร้างตารางทีมให้อัตโนมัติแล้ว แต่บัญชีฐานข้อมูลไม่มีสิทธิ์ CREATE กรุณาให้ผู้ดูแลติดตั้งตารางด้วย migration หรือเพิ่มสิทธิ์ชั่วคราว แล้วรีโหลดหน้านี้' : 'อ่านข้อมูลทีมไม่สำเร็จ กรุณาให้ผู้ดูแลตรวจการเชื่อมต่อ สิทธิ์ฐานข้อมูล และโครงสร้างตาราง crm_team_profiles แล้วรีโหลดหน้านี้'}</p> : <><section className="card space-y-4 p-5"><h2 className="font-semibold">เพิ่มพนักงาน</h2><TeamForm/></section><section className="card space-y-4 p-5"><h2 className="font-semibold">รายชื่อพนักงาน</h2>{!profiles.length && <p className="text-sm text-muted">ยังไม่มีข้อมูลพนักงาน</p>}{profiles.map(profile=><details key={profile.id} className="border-t pt-3"><summary className="cursor-pointer text-sm font-medium">{profile.full_name} · {Number(profile.active)===1?'ปฏิบัติงาน':'หยุดปฏิบัติงาน'}</summary><div className="mt-3"><TeamForm profile={profile}/></div></details>)}{profiles.length===100 && <p className="text-xs text-muted">แสดง 100 รายการล่าสุด</p>}</section></>}<section className="card space-y-3 p-5"><h2 className="font-semibold">บัญชี Office เดิม · อ่านอย่างเดียว</h2>{legacy === null ? <p className="text-sm text-amber-800">อ่านบัญชี Office ไม่สำเร็จ</p> : legacy.staff.length ? <>{legacy.staff.map(person => <p key={person.ID} className="text-sm">{person.FULLNAME || 'ไม่ระบุชื่อ'} · {person.LEVEL || 'ไม่ระบุสิทธิ์'} · {Number(person.STATUS)===1?'เปิดใช้งาน':'ไม่ได้เปิดใช้งาน'}</p>)}{legacy.hasMore && <p className="text-xs text-muted">แสดง 100 รายการแรก</p>}</> : <p className="text-sm text-muted">ไม่พบบัญชี Office</p>}</section></div>;
}
