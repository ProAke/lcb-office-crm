# LINE Login สำหรับสมาชิกเดิม (ยังไม่ตรวจ production)

หน้า `/member` ใช้ LINE Login แยกจาก Messaging API และบัญชีพนักงาน ตรวจ ID token กับ LINE, state, nonce และ PKCE แล้วอ่าน `tb_member` ด้วย `line_user_id` แบบ read-only ตาม PHP เดิม `tirepointplus/callback.php` (commit 8a434c947eb00a21327788b6703cbb7ed4ae8fbd) ไม่สร้างสมาชิก ไม่จับคู่ด้วยชื่อหรือโทรศัพท์ และไม่เปลี่ยน schema; ไม่พบหรือพบมากกว่าหนึ่งรายการจะไม่เปิดข้อมูล สมาชิกดูเฉพาะชื่อและคะแนนที่เชื่อมแล้ว ไม่รองรับการเชื่อมบัญชีใหม่ QR การแก้ข้อมูล หรือการล็อกอินแอดมิน

## ตั้งค่าโดยผู้ดูแลเซิร์ฟเวอร์

ตั้ง environment ผ่านช่องทาง secret ที่ปลอดภัย ห้ามส่งค่าลับในแชทหรือ Git:
- `LINE_LOGIN_CHANNEL_ID` และ `LINE_LOGIN_CHANNEL_SECRET` ของ LINE Login channel (ไม่ใช่ Messaging API token/secret)
- `LINE_MEMBER_SESSION_SECRET`: สุ่มค่าลับเฉพาะระบบนี้อย่างน้อย 32 ตัวอักษร ต้องไม่ใช้ค่าตัวอย่างและต้องคงค่าเดียวกันทุก process; เปลี่ยนค่าจะยกเลิก session เดิม
- `LINE_LOGIN_ORIGIN`: origin HTTPS จริง ไม่มี path หรือ slash ท้าย เช่น `https://app.laemchabanginterautotire.com`
- MySQL เดิมที่ตั้งไว้กับแอป: บัญชี SELECT ต้องอ่าน `tb_member.id,name,lastname,points,line_user_id` ได้

ลงทะเบียน callback ใน LINE Developers เป็น `https://app.laemchabanginterautotire.com/api/member/line/callback` ให้ตรง origin ที่ตั้ง ไม่เปลี่ยน callback ของ PHP เดิมโดยไม่ตรวจผลกระทบ หรือใช้ LINE Login channel ทดสอบที่อยู่ provider เดียวกันตามข้อกำหนด LINE. Privacy/terms ต้องเป็นฉบับตรวจอนุมัติแล้ว ไม่ใช่หน้าร่าง

ก่อนเปิดจริง ตรวจ schema จริงแบบ read-only และสำรองระบบเดิม ตรวจความซ้ำของ `line_user_id` แบบ aggregate โดยไม่เผย PII ทดสอบด้วยบัญชีทดสอบที่เชื่อมแล้ว บัญชีที่ยังไม่เชื่อม และกรณีข้อมูลซ้ำ รวมถึง state/nonce ผิด, ยกเลิก, session หมดอายุ และ logout. ตรวจว่าพนักงานยังต้องล็อกอินแยก ทั้งหมดต้องทดสอบบน HTTPS และจำกัดการเข้าถึงก่อนตรวจผ่าน ตั้ง rate limiting ที่ reverse proxy, ใช้ log แบบไม่เก็บ code/token/PII. คุกกี้สมาชิกมีอายุ 15 นาที logout ลบคุกกี้ใน browser แต่ JWT ที่ถูกขโมยไม่สามารถ revoke รายตัวก่อนหมดอายุได้. อย่าอ้างว่าการตรวจ unit tests เท่ากับทดสอบ LINE หรือ schema จริง

Rollback: ปิดการตั้งค่า LINE Login และกลับ release เดิม โดยไม่เปลี่ยนฐานข้อมูลหรือ LINE webhook; ตรวจว่าหน้าหลังบ้าน/ระบบ PHP เดิมยังใช้งานได้. ไม่มีการเปลี่ยน webhook และไม่มีการส่งข้อความ LINE
