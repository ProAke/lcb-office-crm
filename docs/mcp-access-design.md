# แบบออกแบบการเชื่อมต่อ MCP สำหรับตรวจระบบ Office

## เป้าหมายและข้อจำกัด

ให้ผู้ดูแลอนุญาต client ที่รองรับ MCP อ่านสถานะระบบที่ระบุได้โดยไม่ต้องส่งรหัสผ่าน Office ให้ client ไม่ใช่การให้ client เข้าหน้าเว็บเป็น admin และไม่เปลี่ยนวิธีล็อกอินปัจจุบัน การเชื่อม Google Drive ของ Arena เป็น connector สำหรับ Drive เท่านั้น ไม่ได้พิสูจน์ว่า Arena ใน session นี้สามารถเชื่อม custom MCP server หรือส่งคำขอไปยัง Office ได้ สภาพแวดล้อมนี้จำกัด outbound และยังทดสอบไม่ได้; ต้องตรวจความสามารถ client/network ก่อนสร้างระบบหรือ deploy

**ห้ามเก็บรหัสใช้งานจริงหรือ bearer token ใน Google Drive หรือแชท** รหัสที่ใช้แทน password ยังคงเป็นความลับ ผู้ที่เข้าถึงไฟล์อาจนำไปใช้แทนเจ้าของได้ Drive อาจเก็บเอกสารคู่มือที่ไม่มี secret และลิงก์หน้าอนุญาตที่ไม่มี token เท่านั้น การเชื่อม MCP ไม่รับประกันความปลอดภัย

## แบบที่เสนอ

1. MCP server แยกจากหน้าเว็บและระบบ PHP, ปิดค่าเริ่มต้น และใช้ HTTPS; เริ่มด้วย staging แยกก่อน ไม่เปลี่ยนฐานข้อมูลเดิม
2. ใช้ OAuth 2.1 authorization code + PKCE ผ่าน authorization server ที่รองรับ standards และได้รับการทดสอบ: ผู้ดูแลยืนยันตัวตนด้วยบัญชีที่แข็งแรง/MFA แล้วอนุญาต client ที่ระบุพร้อมขอบเขตและวันหมดอายุ ห้ามข้ามสิทธิ์ด้วยรหัส static หรือ token ใน URL/log
3. ออก access token อายุสั้น audience จำกัดเฉพาะ MCP server; ตรวจ issuer, signature, expiry, audience, scopes ทุกครั้ง; กำหนด refresh token rotation/revocation หากจำเป็น และเก็บ credential ด้วยกลไก secure storage ของ client ไม่เขียนใน Drive/Git/chat. หาก client ไม่รองรับ OAuth ที่กำหนด ให้หยุด ไม่สร้างทางเลี่ยง
4. เริ่มเฉพาะเครื่องมืออ่านสถานะ เช่น เวอร์ชัน, health, สถานะ connection ที่ปกปิดความลับ และยอดรวมที่ได้รับอนุญาต ห้ามคืนข้อมูลลูกค้า, password hash, token หรือ logs ดิบ; ไม่ให้แก้ข้อมูล ส่งข้อความ หรือเรียก URL อิสระ. ใช้บัญชี DB เฉพาะที่ read-only และจำกัดตาราง
5. จำกัดเครือข่าย/IP เมื่อทำได้, rate limiting ที่ใช้ร่วมกันทุก process, audit log ที่ไม่เก็บ tokens/PII, การแจ้งเตือน, รายชื่อและปุ่มถอนสิทธิ์แต่ละ client, ปิดการเข้าถึงได้ทันที รวมถึงกำหนด owner และขั้นตอน incident/rotation
6. ทดสอบลายเซ็น, expiry, audience/scope ผิด, replay, revocation, cross-user authorization, tenant isolation, ไม่รั่ว token ใน log, พร้อมทดสอบกับข้อมูลจำลองและ penetration review ก่อนพิจารณา production

## ลำดับงานและเกณฑ์ผ่าน

- ยืนยันก่อนว่า Arena รองรับการเชื่อม custom MCP ผ่าน OAuth และเส้นทางเครือข่ายที่ได้รับอนุญาตจริง ไม่ใช่แค่การเชื่อม Drive; หากไม่ได้รองรับ แผนนี้ยังใช้งานใน Arena ไม่ได้
- จัดหา authorization server/identity provider ที่เชื่อถือได้และรองรับ MCP OAuth; สำรวจ deployment, session, สิทธิ์เดิม และแหล่ง audit ที่เก็บถาวร
- พัฒนา read-only tools ใน staging พร้อมปุ่มอนุญาต/ถอน, ทดสอบ security และ fail closed; ทดสอบว่าผู้ใช้เพิกถอนแล้วเข้าไม่ได้
- ค่อยขออนุมัติเปิด production และทดสอบ end-to-end โดยไม่แตะ webhook, DB schema หรือ PHP เดิม มี rollback และ monitoring

สถานะ: เอกสารออกแบบเท่านั้น ยังไม่มี MCP server, OAuth client, token, Drive file, การติดตั้งหรือทดสอบ production และยังไม่ได้แก้ปัญหาข้อจำกัด network ของ Arena
