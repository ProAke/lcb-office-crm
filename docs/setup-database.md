# ตั้งค่าทดสอบการเชื่อมต่อฐานเดิมจากหน้า Setup

เฉพาะ staging/private ผ่าน HTTPS และ VPN/IP allowlist โดยผู้ดูแลเท่านั้น: เริ่มต้น setup ตาม `first-time-setup.md` จาก `web` รัน `node scripts/init-setup.cjs` (ช่อง npm ของ Plesk ใช้ `exec -- node scripts/init-setup.cjs`); รหัสปรากฏครั้งเดียว หมดอายุ 15 นาที ห้ามส่งรหัสหรือภาพรหัสในแชท. เปิด `/setup` กรอกรหัสตั้งค่า ชื่อฐาน ผู้ใช้ และรหัสผ่านฐานในแบบฟอร์มฐานข้อมูล **ก่อน** บันทึกบัญชีชั่วคราว เพราะขั้นบัญชีปิดรหัส setup. ต้องใช้บัญชี MySQL สิทธิ์ SELECT จำกัดและฐานสำเนาสำหรับทดสอบ ไม่ใช้บัญชีที่แก้ schema/ข้อมูลได้

รองรับ MySQL `localhost:3306` บนเครื่องเดียวกันเท่านั้น ไม่รองรับ remote/TLS ผ่านแบบฟอร์ม; ระบบอ่าน COUNT จาก `tb_member`, `tb_booking`, `tb_promotion` เฉพาะ status active แล้วแสดงตัวเลขเทียบกับ phpMyAdmin ค่าเปลี่ยนได้ถ้ามีการใช้งานระบบเดิม ผลผ่านยืนยันเพียงว่าบัญชีอ่านจำนวนตารางเหล่านี้ได้ ไม่ยืนยันการอ่านข้อมูล CRM, login, LINE หรือความพร้อม production

หลังผ่าน ระบบบันทึก URL ใน `web/data/private/database.json` สิทธิ์ไฟล์ 0600 (plaintext accessible to OS user running app) แฟ้ม `data/private` ถูก ignore จาก Git. ต้องตรวจว่า Document Root เป็น `web/public`, ไม่ serve `/data`, ไม่เปิดเผยไฟล์ใน backup, terminal หรือ log และใช้ persistent volume ที่จำกัดสิทธิ์; ดูเอกสาร first-time setup. ตั้ง environment `DATABASE_URL` อยู่แล้วจะไม่ให้แบบฟอร์มเขียนทับ และไฟล์ที่มีอยู่จะไม่ถูก overwrite การเปลี่ยนหรือลบค่าต้องให้ผู้ดูแลหยุดแอปและจัดการเฉพาะไฟล์ database.json อย่างระมัดระวัง; ไม่ลบข้อมูล MySQL หรือไฟล์ setup.json

ตัวตรวจ MySQL ใน settings ใช้ค่า env ก่อน แล้ว fallback ไปไฟล์นี้ ส่วน CRM repo และ auth จริงยังไม่ได้ใช้ค่าจากไฟล์นี้ หน้า setup ไม่ใช่ installer production, ไม่มี rate limit กระจายหลาย process และยังไม่ได้ทดสอบ Plesk/MySQL จริง ห้ามเปิด setup บนอินเทอร์เน็ตสาธารณะ
