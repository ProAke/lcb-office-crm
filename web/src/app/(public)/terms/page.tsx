import type { Metadata } from "next";
import PublicPageHero from "@/components/PublicPageHero";
import PublicInfoLayout from "@/components/PublicInfoLayout";
export const metadata: Metadata = { title: "เงื่อนไขการใช้บริการ" };
export default function TermsPage() {
  return <><PublicPageHero eyebrow="SERVICE TERMS" title="เงื่อนไขการใช้บริการ" description="ขอบเขตการใช้ข้อมูลสินค้า บริการ และช่องทางออนไลน์ของร้าน" image="workshop"/><PublicInfoLayout><article className="space-y-5 text-sm leading-7"><h2 className="text-xl font-semibold">รายละเอียดการใช้บริการ</h2>
    <p className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-amber-900"><strong>ร่างเพื่อรอผู้ประกอบการตรวจสอบ:</strong> ยังไม่ใช่เงื่อนไขฉบับประกาศใช้ กรุณาให้เจ้าของร้านตรวจสอบก่อนนำ URL ไปใช้ยืนยันกับ LINE หรือ Facebook</p>
    <section><h2 className="font-semibold">การใช้บริการ</h2><p>บริการของ Laem Chabang Inter Auto Tire อาจรวมถึงการติดต่อสอบถาม ข้อมูลสินค้าและการนัดหมายผ่านช่องทางที่ร้านเปิดให้บริการ ผู้ใช้ควรให้ข้อมูลที่ถูกต้องและใช้บริการโดยไม่ละเมิดสิทธิของผู้อื่นหรือกฎหมาย</p></section>
    <section><h2 className="font-semibold">การนัดหมายและสินค้า</h2><p>รายละเอียด ราคา ความพร้อมของสินค้า และการนัดหมายให้ยืนยันกับร้านตามเงื่อนไขที่ร้านแจ้ง ร้านต้องระบุวิธีจอง ยกเลิก คืนสินค้า และนโยบายที่ใช้จริงในฉบับประกาศใช้</p></section>
    <section><h2 className="font-semibold">บัญชีและช่องทางภายนอก</h2><p>ผู้ใช้ควรป้องกันบัญชีและแจ้งร้านหากพบการใช้งานที่ผิดปกติ การใช้ LINE หรือ Facebook อาจอยู่ภายใต้เงื่อนไขของผู้ให้บริการแต่ละรายด้วย</p></section>
    <section><h2 className="font-semibold">การติดต่อและการเปลี่ยนแปลง</h2><p>ร้านต้องระบุชื่อผู้ประกอบการ ช่องทางติดต่อ วันเริ่มใช้ และวิธีแจ้งการเปลี่ยนแปลงให้ชัดเจนก่อนประกาศใช้เงื่อนไขฉบับสมบูรณ์</p></section>
  </article></PublicInfoLayout></>;
}
