# ถึงกวิน: ตรวจ Office PHP จริงและเตรียมพัฒนา App ต่อ (PR #47)

## เป้าหมายและสถานะ
ตรวจ Office production เทียบซอร์ส PHP เดิมและบันทึกผลลง Drive โฟลเดอร์รายงาน เพื่อนำข้อมูลที่ยืนยันแล้วมาปรับ App โดยรักษา MySQL เดิม ไม่เปลี่ยน schema หรือข้อมูลจริงโดยพลการ PR นี้เพิ่มหน้ารายละเอียดสมาชิกแบบอ่านอย่างเดียวเท่านั้น ยังไม่ใช่ระบบ CRM/สะสมแต้ม/โปรโมชัน/บทความที่สมบูรณ์

ซอร์สอ้างอิง: https://github.com/ProAke/lcb-phpweb สาขา master commit `8a434c947eb00a21327788b6703cbb7ed4ae8fbd` ไม่ยืนยันว่าเป็น commit ที่ deploy จริง ตัวอย่างดึงซอร์สสำหรับทดสอบในเครื่องแยก: `git clone https://github.com/ProAke/lcb-phpweb.git` แล้ว `cd lcb-phpweb && git rev-parse HEAD` หรือดาวน์โหลด ZIP ของ master จาก GitHub โดยใช้บัญชีที่มีสิทธิ์ หากใช้ FTP/SFTP ให้ดึงสำเนาแบบอ่านอย่างเดียวจาก Office มาเปรียบเทียบ ไม่ส่งไฟล์ config, secret, ฐานลูกค้า หรือ backup มายัง Drive/chat/GitHub

## ความปลอดภัยและวิธีทดสอบ
- ก่อนเริ่ม จำกัดการเข้าถึง, HTTPS, สำรองไฟล์และฐานจริง และทดสอบกู้คืน; ระบุ PHP version/extensions, DB version, web root, deployed commit หรือเทียบ hash เฉพาะไฟล์โค้ดที่ไม่ใช่ config. อย่าพิมพ์ secret, session, PII หรือค่าการเชื่อมต่อในรายงาน
- ทดลองเขียน เพิ่ม ลบ อัปโหลด และทดสอบความปลอดภัยเฉพาะ staging/ฐานสำเนาที่ปิดข้อมูลส่วนบุคคลและไม่เชื่อม LINE จริง ห้ามรัน `install/`, migration, reset, fix หรือสคริปต์เขียนฐานบน production ห้ามเปลี่ยน schema หรือ webhook จริงเพื่อทดลอง
- Production ตรวจหน้าและ query metadata แบบ read-only ตามสิทธิ์ที่มี บันทึก screenshot ที่ปิดชื่อ เบอร์ ทะเบียน LINE ID/QR และข้อมูลส่วนบุคคลทั้งหมด ไม่ export ฐาน/ไฟล์ config ส่งมา
- ตรวจความต่าง code/schema และพฤติกรรมกับ source commit ข้างต้น; สรุปชื่อ table/column/type/index/constraint ที่จำเป็นและค่าที่อนุญาต โดยไม่แนบ record หรือ credentials ถ้าทดสอบไม่ได้ให้ระบุเหตุผล ไม่คาดเดา

## รายการตรวจละเอียด
### 1) โปรโมชั่น
- ดูหน้ารายการ/สร้าง/แก้ไข/ลบ สถานะ วันเวลา รูปภาพ ลิงก์ เนื้อหา HTML editor, preview, publish และการแสดงฝั่งลูกค้าบนมือถือ/เดสก์ท็อป ทดสอบ CRUD เฉพาะฐานสำเนา
- ไฟล์อ้างอิง `dashboard/promotion/{index,add,save,del}.php`, `template/_tp_promotion_form.html`, `home/promotion/`, `line/promotion/`. บันทึก field ที่ใช้งานจริง วิธีเก็บ HTML/ภาพ ความกว้างขนาด/ชนิดไฟล์และเส้นทางสิทธิ์อัปโหลด เวลา/timezone และ lifecycle สถานะ
- จุดขัดแย้งที่ต้องยืนยัน: `save.php` cast status เป็น integer แต่หน้า index/add มีค่า active/inactive/scheduled อย่าสรุปเองว่าค่าใดถูก ตรวจ schema และ workflow production ก่อน

### 2) บทความ/คู่มือและ HTML editor
- แยกว่า Office มีบทความจริงในเมนู/ตารางใด หรือเป็นคู่มือ `tb_manual`; ตรวจรายการ ลำดับ/หัวข้อย่อย เพิ่ม แก้ preview เผยแพร่ และสิทธิ์ เฉพาะ staging เมื่อมีการเขียน
- ซอร์ส `dashboard/manual/{index,add,save,docs,upload,del}.php`, `template/_tp_manual_form.html`, `home/manual/`; ฟอร์ม manual และ promotion อ้าง CKEditor 5 classic 40.0.0 ผ่าน CDN; มี TinyMCE ใน dist แต่ยังไม่สรุปว่าใช้งานจริง
- ตรวจ toolbar, image upload, link, ตาราง, copy/paste, ภาษาไทย, mobile, rendering และ sanitization HTML ทั้งขาเข้า/แสดงผล; ทดสอบ XSS ใน staging เท่านั้น และตรวจสิทธิ์/CSRF/ชนิดไฟล์/ขนาด/ที่เก็บ รวมถึงความเข้ากันได้และ license/editor ก่อนเลือกใช้ใน App

### 3) สมาชิก รายละเอียดลูกค้า รถ และการจอง
- `dashboard/member/{index,detail}.php`, `tirepointplus/{profile,save_profile,save_car}.php`: สำรวจ field จริง, การค้นหา/แก้ข้อมูล, รถ, appointment history, การเชื่อม LINE; ตรวจว่า member_id และ LINE ID เชื่อมกันถูกต้อง มี ID ซ้ำ/ว่างอย่างไรโดยรายงานเฉพาะยอด aggregate
- PR #47 ใช้ SELECT แบบระบุคอลัมน์จาก `tb_member`, `tb_car` และ `tb_booking` โดยจับคู่ booking ด้วย LINE ID ตาม source อาจไม่ครบ ตรวจ metadata/permissions, เปรียบเทียบจำนวน/รายการด้วย test records ที่ไม่เปิดเผยข้อมูล ใน admin จริง หลีกเลี่ยงการพิมพ์ข้อมูลลูกค้าในรายงาน ตรวจ missing table/column, no LINE, no cars, และ 100 รายการสูงสุด รวมถึง non-admin/bootstrap ต้องเข้าไม่ได้
- ทบทวนข้อกำหนด PDPA สิทธิ์การเข้าถึงข้อมูลเชิงลึก, consent, masking และ audit ก่อนเปิดสิทธิ์ทีมงานหรือแก้ข้อมูลจริง

### 4) คะแนนและ QR
- `dashboard/member/detail.php` มีการเพิ่ม/ลด `tb_member.points` โดยตรง; `tirepointplus/index.php` แสดงยอดและสร้าง QR จาก MEMBER ID ผ่านบริการภายนอกใน source อย่าถือว่าเป็น transaction ledger หรือระบบแลกแต้มปลอดภัย ตรวจระบบจริงว่ามี ledger, กติกาสะสม/หมดอายุ/แลก, การ rollback และประวัติหรือไม่
- รายงาน flow ตั้งแต่ซื้อ/สแกน/เพิ่ม/ลด/แลก/ยกเลิกและ role ผู้อนุมัติ อัตราแต้ม การป้องกันคะแนนติดลบ/ซ้ำ/concurrency รวมถึง privacy/ความเสี่ยง QR ปลอม แล้วเสนอวิธีทดสอบบนฐานสำเนา App ยังไม่มีการเพิ่ม/ลดแต้ม หรือ QR แลกแต้ม

## ผลที่ขอใน Drive report
1. สรุปหน้าและ workflow จริงที่ตรวจ พร้อมผลผ่าน/ไม่ผ่าน/ไม่สามารถตรวจ และภาพที่ลบข้อมูลส่วนบุคคล
2. ตำแหน่งไฟล์/commit ที่ deploy เทียบ GitHub; PHP version/extensions และ schema metadata แบบไม่มี secrets หรือแถวข้อมูล
3. ตาราง mapping ฟิลด์และ status ของโปรโมชั่น/บทความ/สมาชิก/รถ/จอง/แต้ม, กฎสิทธิ์ และข้อแตกต่าง source กับ production
4. ปัญหาและลำดับความสำคัญ ขอบเขตที่ต้องปรับ App พร้อม acceptance criteria, test cases, dependencies และวิธี rollback
5. รายงานผล deploy PR #47: version/commit ที่ติดตั้ง, ทดสอบสมาชิกแบบอ่านอย่างเดียวและ permission, ผลข้อผิดพลาดที่ปกปิดข้อมูลอ่อนไหว; หากมีปัญหา rollback release ก่อนหน้าโดยไม่แก้ schema/ข้อมูล

PR #47 ต้อง review/merge ก่อน deploy; lint/build และ 56 tests ผ่านในเครื่อง แต่ไม่ได้ทดสอบฐาน production, PHP จริง หรือ LINE จริง. อย่านำผลทดสอบในเครื่องไปยืนยันว่าระบบ production พร้อมใช้งาน
