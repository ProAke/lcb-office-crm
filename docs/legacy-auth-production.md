# เชื่อมล็อกอินบัญชีเดิม — ยังต้องทดสอบบนโฮสต์

แอปรองรับบัญชี `tb_admin_user` เฉพาะ `STATUS=1` และ `LEVEL=admin` เมื่อกำหนด `LEGACY_AUTH_ENABLED=true` ใน environment เซิร์ฟเวอร์ และกำหนด `AUTH_SECRET` แบบสุ่มอย่างน้อย 32 ตัวอักษร (สร้างด้วย `openssl rand -base64 48` บนโฮสต์ ห้ามส่งค่าผ่านแชท). ฐานอ่านจาก `DATABASE_URL` หรือไฟล์ setup `data/private/database.json` ตามลำดับ ใช้บัญชี DB สิทธิ์ SELECT จำกัด. ระบบไม่แก้ตารางหรือ rehash รหัสเดิม และไม่ใช้ email login นอกจาก username เดิม

รองรับ hash เดิม MD5, bcrypt และ Argon2 เพื่อความเข้ากันได้ MD5 และรหัสผ่านเดาง่ายมีความเสี่ยงสูง ให้เปลี่ยนรหัสบัญชีเดิมเป็นรหัสแข็งแรงผ่านระบบเดิมโดยเร็ว ป้องกัน public access ด้วย VPN/IP allowlist และ trusted reverse proxy rate limit สำหรับ `/api/auth/login` และ `/api/setup*` ก่อนเปิด ระบบจำกัดรวม 30 ครั้งต่อนาทีต่อ process เท่านั้น ไม่ใช่ rate limit แบบ shared, per-user หรือป้องกัน distributed brute force และสามารถถูกใช้ทำให้บริการติดขัดได้

Session จะตรวจสถานะ ระดับและ fingerprint ของรหัสผ่านในฐานทุกครั้ง (DB ล่มจะไม่ให้เข้า) JWT ถูกเซ็นด้วย `AUTH_SECRET`, หมดอายุ 8 ชั่วโมง, logout ลบ cookie แต่ session ที่ถูกขโมยไม่ถูกเพิกถอนทันทีจากการ logout เพียงอย่างเดียว เปลี่ยนรหัส ระงับบัญชี เปลี่ยน LEVEL หรือหมุน AUTH_SECRET เพื่อเพิกถอน. การจำกัดผู้ใช้ระดับ admin ยังไม่ใช่การตรวจสิทธิ์ครบทั้งระบบ

การล็อกอินสำเร็จ **ไม่หมายความว่า CRM เชื่อมฐาน**: ข้อมูลหน้าหลักและ CRUD ยังใช้ JSON เดโม การตั้งค่า LINE แยกต่างหาก ยังไม่มีการทดสอบจริงกับ DB, Plesk, hash จริง, proxy และสิทธิ์บัญชี ก่อนใช้จริงต้องทดสอบกับสำเนาแยก และยืนยัน backup/rollback ไม่ลบ PHP เดิม
