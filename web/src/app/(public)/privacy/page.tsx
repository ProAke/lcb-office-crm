import type { Metadata } from "next";
import PublicPageHero from "@/components/PublicPageHero";
import PublicInfoLayout from "@/components/PublicInfoLayout";
export const metadata: Metadata = { title: "นโยบายความเป็นส่วนตัว" };
export default function PrivacyPage() {
  return <><PublicPageHero eyebrow="PRIVACY & DATA" title="นโยบายความเป็นส่วนตัว" description="ข้อมูลสำหรับทำความเข้าใจการดูแลข้อมูลส่วนบุคคลที่เกี่ยวข้องกับการติดต่อและบริการของร้าน" image="people"/><PublicInfoLayout><article className="space-y-5 text-sm leading-7"><h2 className="text-xl font-semibold">รายละเอียดการคุ้มครองข้อมูล</h2>
    <p className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-amber-900"><strong>ร่างเพื่อรอผู้ประกอบการตรวจสอบ:</strong> ยังไม่ใช่นโยบายฉบับประกาศใช้ กรุณาให้เจ้าของร้านตรวจสอบข้อมูล ช่องทางติดต่อ และระยะเวลาเก็บรักษาก่อนนำ URL ไปใช้ยืนยันกับ LINE หรือ Facebook</p>
    <section><h2 className="font-semibold">ขอบเขต</h2><p>เอกสารนี้เป็นร่างสำหรับบริการของ Laem Chabang Inter Auto Tire รวมถึงการติดต่อร้านผ่านเว็บไซต์และช่องทางสื่อสารที่ร้านเปิดใช้งานจริง โดยต้องตรวจสอบรายละเอียดการประมวลผลแต่ละช่องทางก่อนประกาศใช้</p></section>
    <section><h2 className="font-semibold">ข้อมูลและวัตถุประสงค์</h2><p>ข้อมูลที่อาจเกี่ยวข้องกับการให้บริการ ได้แก่ ข้อมูลติดต่อ ข้อมูลรถและการนัดหมาย ประวัติบริการ และข้อมูลบัญชีหรือข้อความจากช่องทางที่ผู้ใช้เลือกติดต่อร้าน ร้านต้องระบุให้ครบว่ารวบรวมข้อมูลใด ใช้เพื่อให้บริการ จัดการนัดหมาย หรือวัตถุประสงค์อื่นใด และฐานทางกฎหมายที่ใช้จริง</p></section>
    <section><h2 className="font-semibold">ผู้ให้บริการและการเก็บรักษา</h2><p>ร้านต้องระบุผู้รับหรือผู้ประมวลผลข้อมูลที่เกี่ยวข้อง ระยะเวลาการเก็บ มาตรการรักษาความปลอดภัย และการส่งข้อมูลไปต่างประเทศตามการใช้งานจริง ก่อนนำประกาศนี้ไปใช้</p></section>
    <section><h2 className="font-semibold">สิทธิและการติดต่อ</h2><p>เจ้าของข้อมูลสามารถติดต่อร้านเพื่อสอบถามการใช้สิทธิที่เกี่ยวข้องกับข้อมูลส่วนบุคคลได้ ร้านต้องระบุชื่อผู้ควบคุมข้อมูลและช่องทางติดต่อที่ใช้งานได้จริง รวมถึงวิธีดำเนินการตามคำขอในฉบับประกาศใช้</p></section>
  </article></PublicInfoLayout></>;
}
