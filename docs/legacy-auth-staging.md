# ทดลองเชื่อมบัญชี PHP เดิม (เฉพาะเครื่องพัฒนาแบบ private)

นี่คือ adapter ทดลอง ไม่ใช่การเปิด production: `LEGACY_AUTH_DEV_ENABLED=true` มีผลเฉพาะเมื่อ `NODE_ENV` ไม่ใช่ `production`; production ยังคงปิดบัญชีจริงและใช้ bootstrap แบบเดิมเมื่อกำหนดไว้เท่านั้น ห้ามเปิด dev server บนอินเทอร์เน็ตหรือใช้ฐาน production ให้ทดสอบกับฐานสำเนาแยกที่ลบข้อมูลส่วนบุคคลและใช้บัญชีทดสอบเท่านั้น

Adapter ใช้ parameterized SELECT กับ `tb_admin_user` ตาม schema ที่ตรวจพบใน PHP และภาพ Structure ไม่เขียนข้อมูลและไม่เปลี่ยน schema ตรวจเฉพาะ `USERNAME` ที่ไม่ซ้ำ, `STATUS=1` และ `LEVEL=admin` (ระดับอื่นยังไม่เปิด) รองรับ PHP bcrypt `$2y$`, Argon2 และ MD5 เดิมเพื่อทดสอบความเข้ากันได้; การรองรับ MD5 ไม่ใช่มาตรการที่ปลอดภัยสำหรับ production ไม่มี automatic rehash หรือเปลี่ยนรหัสเดิม ผลลัพธ์ไม่ส่ง password hash กลับไป session

สำหรับฐานจำลองที่เข้าถึงได้จากเครื่องพัฒนา ตั้ง `DATABASE_URL` ผ่านช่องทางลับและ `LEGACY_AUTH_DEV_ENABLED=true` แล้วรัน development แบบ private ตรวจผลผ่านบัญชีทดสอบเท่านั้น อย่าเก็บ URL, token, รหัสผ่าน หรือ hash ใน Git/แชท ก่อนเปิด production ต้องพัฒนาและตรวจสอบ rate limiting แบบ shared, การป้องกัน brute-force, การ reset/อัปเกรดรหัสเก่าอย่างปลอดภัย, การยกเลิก session เมื่อเปลี่ยนรหัส/สิทธิ์, สิทธิ์ทุก route/action, DB TLS, backup/restore, การทดสอบ hash จริงและ Plesk ตลอดจน adapter CRM กับฐานเดิม; ห้ามเปิดบัญชี MD5 ที่รหัสผ่านอ่อนแอบนเว็บสาธารณะ

การมี adapter ไม่หมายความว่าเชื่อม MySQL production หรือ deploy แล้ว ระบบ CRM ยังเป็น JSON เดโมและไม่มีการทดสอบฐานจริงหรือ LINE จริง
