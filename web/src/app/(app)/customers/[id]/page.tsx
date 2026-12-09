import Link from "next/link";
import { notFound } from "next/navigation";
import { getSession } from "@/lib/session";
import { getPool } from "@/lib/db";
import { memberDetail } from "@/lib/legacy-member-detail";
import type { RowDataPacket } from "mysql2";

export const dynamic = "force-dynamic";
const text = (v: unknown) => v == null || v === "" ? "—" : String(v);
export default async function CustomerDetail({ params }: {params: Promise<{id: string}>}) {
  const session = await getSession();
  if (session?.role !== "admin" || session.bootstrap) notFound();
  const {id} = await params;
  if (!/^[1-9]\d{0,14}$/.test(id) || !Number.isSafeInteger(Number(id))) notFound();
  let result;
  try { result = await memberDetail(async (sql, values) => {
    const [rows] = await getPool().execute<RowDataPacket[]>(sql, values);
    return rows;
  }, Number(id)); } catch { return <div role="alert" className="rounded-xl bg-red-50 p-4 text-sm text-red-800">อ่านข้อมูลสมาชิกไม่สำเร็จ กรุณาตรวจการเชื่อมต่อและโครงสร้างฐานเดิม <Link className="underline" href="/customers">กลับหน้าสมาชิก</Link></div>; }
  if (!result) notFound();
  const {member, cars, bookings, bookingError, bookingAmbiguous} = result;
  return <div className="mx-auto max-w-5xl space-y-5">
    <Link href="/customers" className="text-sm text-brand-700">← กลับหน้าสมาชิก</Link>
    <header><h1 className="text-xl font-semibold">รายละเอียดสมาชิก #{text(member.id)}</h1><p className="mt-1 text-sm text-muted">ข้อมูล Office เดิม · อ่านอย่างเดียว · เฉพาะผู้ดูแล</p></header>
    <section className="card p-5"><h2 className="font-semibold">ข้อมูลลูกค้าและคะแนนปัจจุบัน</h2><dl className="mt-4 grid gap-4 text-sm sm:grid-cols-2">{[["ชื่อ–นามสกุล", [member.name, member.lastname].filter(Boolean).join(" ")], ["โทรศัพท์", member.phone], ["ที่อยู่", member.address], ["อาชีพ", member.job], ["คะแนน", member.points], ["บัญชี LINE", member.line_user_id ? "มีข้อมูลผูก LINE" : "ไม่มีข้อมูลผูก LINE"]].map(([label,value]) => <div key={String(label)}><dt className="text-muted">{text(label)}</dt><dd className="mt-1 whitespace-pre-wrap break-words">{text(value)}</dd></div>)}</dl><p className="mt-4 text-xs text-muted">แสดงยอดคะแนนเท่านั้น ยังไม่มีประวัติการเปลี่ยนคะแนนหรือการแลกแต้ม</p></section>
    <section className="card p-5"><h2 className="font-semibold">รถของสมาชิก</h2>{cars === null ? <p className="mt-3 text-sm text-red-700">อ่านข้อมูลรถไม่สำเร็จ โปรดตรวจตาราง tb_car</p> : cars.length === 0 ? <p className="mt-3 text-sm text-muted">ไม่พบข้อมูลรถ</p> : <ul className="mt-3 divide-y divide-line text-sm">{cars.map(car => <li key={text(car.id)} className="py-3">{text(car.license_plate)} · {text(car.brand)} · {text(car.model)} · {text(car.year)}</li>)}</ul>}<p className="mt-2 text-xs text-muted">แสดงไม่เกิน 100 รายการล่าสุด</p></section>
    <section className="card p-5"><h2 className="font-semibold">ประวัตินัดหมาย</h2>{bookingAmbiguous ? <p className="mt-3 text-sm text-amber-700">ไม่แสดงประวัติ เพราะ LINE ID เชื่อมกับสมาชิกหลายรายหรือยืนยันไม่ได้ กรุณาตรวจข้อมูลกับผู้ดูแล</p> : bookingError ? <p className="mt-3 text-sm text-red-700">อ่านประวัติไม่สำเร็จ โปรดตรวจตาราง tb_booking</p> : bookings === null ? <p className="mt-3 text-sm text-muted">ไม่มี LINE ID สำหรับค้นหาประวัติ</p> : bookings.length === 0 ? <p className="mt-3 text-sm text-muted">ไม่พบประวัตินัดหมายที่ตรงกับ LINE ID</p> : <ul className="mt-3 divide-y divide-line text-sm">{bookings.map((item,index) => <li key={index} className="py-3">{text(item.appointment_date)} {text(item.appointment_time)} · {text(item.car_plate)} · {text(item.service_type)} · {text(item.status)}</li>)}</ul>}<p className="mt-2 text-xs text-muted">จับคู่ด้วย LINE ID ตาม Office เดิม อาจไม่ครอบคลุมทุกนัดหมาย · แสดงไม่เกิน 100 รายการล่าสุด</p></section>
  </div>;
}
