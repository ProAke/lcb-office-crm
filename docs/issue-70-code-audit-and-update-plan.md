# Issue #70 — ผลตรวจโค้ดและแผนอัปเดต (ก่อนเข้าระบบจริง)

วันที่จัดทำ: 2026-11-09 (UTC)
ขอบเขต: ตรวจ source code/เอกสารใน repository บน branch ปัจจุบันเท่านั้น ไม่ได้เข้าสู่หลังบ้าน production, ไม่ได้เชื่อมฐานจริง, ไม่ได้ส่งข้อความ LINE/Facebook, ไม่ได้ deploy หรือแก้ข้อมูลจริง

## สรุปเทียบ issue กับสิ่งที่ทำได้แล้ว

| งานใน Issue #70 | สถานะ | หลักฐาน/ผล | สิ่งที่ยังต้องทำ |
|---|---|---|---|
| ยืนยันผู้ดูแล ขอบเขต และสิทธิ์ กวิน | **ค้าง / blocked** | Issue #70 ยังไม่มี assignee; จาก GitHub repository API พบ collaborator ที่ยืนยันได้เพียงเจ้าของ repo; ยังไม่มี username ที่ยืนยันว่าเป็นกวิน | เจ้าของระบบยืนยัน GitHub handle, เพิ่ม collaborator/สิทธิ์ตามต้องการ และกำหนดผู้ดูแล backend |
| ใช้บัญชีอ่านอย่างเดียวตรวจ backend | **ยังไม่ได้ทำ** | ไม่มีการใช้ credentials หรือเปิดระบบ private ในงานนี้ | ผู้ดูแลต้องจัดบัญชีชั่วคราว least privilege ผ่านช่องทางลับและแจ้งขอบเขต/ช่วงเวลา; ห้ามส่ง secret ใน issue |
| ไล่ตรวจหน้าหลังบ้านทุกโมดูล | **ทำเฉพาะ static source review** | พบ route, server actions, API, guard, data store และเอกสาร; รายละเอียดในตารางด้านล่าง | ทดสอบ browser workflow จริงเมื่อได้สิทธิ์/บัญชี test และยืนยัน deployed SHA |
| เทียบ production PHP/source กับ Next.js | **ยังยืนยันไม่ได้** | เอกสาร source review อ้าง PHP repo commit `8a434c9…` แต่ไม่ยืนยันว่า production ใช้ commit นี้ | ผู้ดูแลยืนยัน SHA/version production; ตรวจแบบ read-only กับ staging/source ที่ตรงกัน |
| ตรวจ LINE/Facebook/Rich Menu โดยไม่เปลี่ยนสถานะ | **ตรวจ source เท่านั้น** | มีโค้ดเรียก API แต่ไม่ทดสอบบัญชีจริง; PR นี้ปิด bootstrap account ไม่ให้เรียก Rich Menu API | ทดสอบบัญชี test หลังอนุมัติ; ไม่ใช้ token จริงใน repo/chat |
| รายงาน issue และลำดับแก้ | **ทำใน PR นี้ (draft)** | มีผลตรวจและแผนอัปเดตในเอกสารนี้; เพิ่ม guards ให้ actions ที่พบว่าไม่มี auth | review และอนุมัติแผนโดยเจ้าของระบบก่อนแก้ production |
| ประชุมทีมและบันทึกมติ | **ยังไม่ได้จัด** | ไม่มีข้อมูลผู้เข้าร่วม/วันเวลา และไม่มีการส่งนัดประชุม | เจ้าของระบบระบุผู้เข้าร่วมและช่วงเวลาที่สะดวก; ใช้วาระเสนอในส่วนท้าย |
| แผนการอัปเดต | **ทำแผนร่างแล้ว** | ตารางลำดับงาน/ผู้รับผิดชอบ/การตรวจรับด้านล่าง | ประมาณการและผู้รับผิดชอบจริงต้องตกลงในที่ประชุม |
| แก้ข้อมูลจริง/deploy | **ไม่ได้ดำเนินการ** | ไม่มี DB write, migration, token, webhook, Rich Menu, DNS หรือ deploy | ต้องมีอนุมัติ, staging, backup/rollback และแผนทดสอบแยกก่อนเสมอ |

### หมายเหตุเรื่อง Issue #52

Issue #52 อ้างว่า capture 9 หน้าหลังบ้านเมื่อ **2026-12-09** และบอกว่า “เรียบร้อยแล้ว” แต่วันที่ดังกล่าวอยู่หลังวันที่จัดทำรายงานนี้คือ **2026-11-09** จึงไม่ใช้ข้อมูลดังกล่าวเป็นหลักฐานว่าได้ตรวจแล้วจนกว่าจะตรวจสอบวันที่/แหล่งที่มาและไฟล์ capture ใน Drive ให้ถูกต้อง Issue #52 ยังเปิดอยู่และไม่มี assignee

Issue #68 เรื่อง TirePoint+ ยังเปิดอยู่เช่นกัน; การตรวจใน PR นี้ไม่ทดแทนการตรวจ point history, QR, redemption หรือยืนยัน schema/flow จริง

## ตารางตรวจ source code หลังบ้าน

| ส่วน/route | สิ่งที่ยืนยันจาก source | ความเสี่ยง/สถานะ | งานที่ทำหรือเสนอใน PR |
|---|---|---|---|
| Layout/middleware | `/ (app)` layout ตรวจ session จริง; middleware route matcher ตรวจเพียงว่ามี cookie | middleware ไม่ใช่ role authorization; actions/API ต้องตรวจ session ซ้ำเอง | เพิ่ม helper กลาง `action-access.ts`; ไม่พึ่ง middleware เป็น guard |
| ลูกค้า/สมาชิก `customers/actions.ts` | create/update เดิมเรียก JSON CRM store โดยไม่มี `getSession()` | Server Action อาจถูกเรียกโดยตรงแม้ UI/route ถูกป้องกัน | เพิ่ม guard admin ที่มี session และปฏิเสธ bootstrap |
| ศูนย์บริการ `service/actions.ts` | create/advance/cancel booking และ advance job เดิมไม่มี auth | เปลี่ยนสถานะงานผ่าน Server Action โดยตรงได้ | เพิ่ม guard admin/staff ไม่ใช่ bootstrap ทุก action |
| แชท `chat/actions.ts` | reply, AI answer/toggle, mark read, simulate inbound เดิมไม่มี auth | เปลี่ยน inbox/ส่งเนื้อหาหรือเปิด auto-reply ได้โดยตรง | เพิ่ม guard admin/staff ไม่ใช่ bootstrap ทุก action |
| สินค้า/โปรโมชั่น demo actions | เช็ค admin และปิดใน production แต่ไม่แยก bootstrap | บัญชีตั้งค่าเริ่มต้นอาจแตะ demo store ใน non-production | ใช้ admin guard กลางที่ปฏิเสธ bootstrap; ยังคงปิด production demo writes |
| Publishing / HTML draft | ตรวจ role admin แต่ไม่ปฏิเสธ bootstrap | bootstrap อาจสั่งเผยแพร่/ใช้ API ภายนอก/AI หากตั้งค่าไว้ | บังคับ admin ที่ไม่ใช่ bootstrap |
| Settings database/channel | ตรวจ admin แต่ก่อนหน้านี้ไม่ปฏิเสธ bootstrap | บัญชีตั้งค่าเริ่มต้นอาจเปลี่ยน connection/token | บังคับ admin ที่ไม่ใช่ bootstrap; initial setup ยังใช้ one-time setup flow |
| LINE Rich Menu API | ตรวจ session; write ต้อง admin แต่ bootstrap admin อาจเรียก external API ได้ | บัญชีชั่วคราวอาจอ่าน/เปลี่ยนเมนูจริง | ปฏิเสธ bootstrap ทั้ง read/write และใช้ admin guard สำหรับ write |
| Team/news actions | ตรวจ admin และปฏิเสธ bootstrap อยู่แล้ว | ตารางทีม/ข่าวมีการ auto-create เมื่อเปิดหน้า admin; เป็น schema side effect | คงเดิม; ต้องตรวจ migration/DB permission ก่อนเปิดกับ production |
| โปรโมชั่น Office actions | ตรวจ admin และ bootstrap; เขียน/ลบ `tb_promotion` โดยตรง | การแก้/ลบเปลี่ยนข้อมูลจริงเมื่อ config ฐานจริงพร้อม | ไม่แก้ใน PR นี้; ทดสอบ staging/backup และอนุมัติแยกก่อนใช้ |
| `/service`, chat, CRM store | `crm/repo.ts` ใช้ JSON file/in-memory store; write error ถูกกลืน | ไม่เหมาะเป็น multi-process/production source of truth | ยังไม่เปลี่ยน storage; ต้องออกแบบ adapter/schema ตามหลักฐาน DB และอนุมัติ |
| `/statistics`, dashboard, `/customers`, `/products`, `/promotions` | มีบาง query read-only ต่อ Office | ผลขึ้นกับ DB URL/schema/permission จริงที่ยังไม่ได้ตรวจ | ไม่อ่าน production DB ในงานนี้; staging/read-only audit ต่อไป |
| LINE webhook / cron | webhook มี signature check; event store ใช้ CRM store; cron production ปฏิเสธ insights จริง | ยังไม่ยืนยัน event idempotency/retention/scheduler | ไม่เปลี่ยน webhook/scheduler; ต้องทดสอบ test account และออกแบบ replay protection |
| `/team` | โปรไฟล์ทีมแยกจาก account; auto-setup ตาราง | ไม่มี role integration, attendance/GPS; auto-create schema | ไม่เปลี่ยน schema; ต้องยืนยันความต้องการ/การอนุมัติก่อน |
| `/privacy`, `/terms` | เนื้อหาระบุว่าเป็น draft | ยังไม่ใช่นโยบายที่อนุมัติ | เจ้าของธุรกิจ/ผู้รับผิดชอบ PDPA ตรวจและอนุมัติก่อนเผยแพร่ |

## แผนอัปเดตเพื่อประชุมและอนุมัติ

| ลำดับ | งาน/ผลลัพธ์ | ผู้รับผิดชอบเสนอ | Dependency | วิธีตรวจรับ | สภาพแวดล้อม | Rollback |
|---:|---|---|---|---|---|---|
| 0 | ยืนยัน กวิน, ผู้อนุมัติ, scope, production/staging, deployed SHA | เจ้าของระบบ + กวิน | ยืนยันบัญชีและสิทธิ์ | รายชื่อ/ขอบเขต/เวลาอนุมัติใน issue | ก่อนเข้าระบบ | ยังไม่มีการเปลี่ยนแปลง |
| 1 | Review/merge PR นี้สำหรับ action authorization | Reviewer ที่เจ้าของแต่งตั้ง | ผ่าน tests/build | Anonymous/viewer/bootstrap denied; authorized role allowed; review code diff | CI/staging | revert PR; ไม่มี DB migration |
| 2 | สำรวจ backend แบบ read-only ทีละโมดูล พร้อมหลักฐาน sanitized | กวิน | บัญชี temp + scope + staging/RO | ตาราง URL/ผลที่คาดหวัง/ผลจริง/ความเสี่ยง; ไม่มีข้อมูล PII/secrets | staging ก่อน; production read-only เมื่ออนุมัติ | ไม่ต้อง rollback หากไม่เขียนข้อมูล |
| 3 | ตรวจ schema/lineage และจับคู่กับ PHP production source | กวิน + DBA/ผู้ดูแล host | deployed SHA และ metadata access | schema inventory ไม่มี row-level data; mappings ได้รับ review | metadata/read-only DB | ไม่เปลี่ยน schema |
| 4 | วาง adapter/transaction, permission, audit/idempotency ตาม module | Engineering + DBA | ผลตรวจข้อ 2–3 และอนุมัติ design | tests กับ sanitized copy, concurrency/authorization, backup restore | isolated staging | revert release; restore เฉพาะตามแผน DBA |
| 5 | TirePoint+ migration: account linking, point ledger, QR/redeem | กวิน + เจ้าของธุรกิจ + DBA | Issue #68, policy คะแนน, schema ที่ยืนยัน | UAT flow, replay/duplicate prevention, reconciled balances | test LINE + staging | คง TirePoint+ เดิม; ไม่สลับ Rich Menu |
| 6 | UAT, backup/restore, approval, deploy, post-deploy checks | Owner + operator + QA | ทุก blocker ผ่านและมี maintenance window | sign-off checklist; health/access/error checks; data comparison | production หลังอนุมัติ | rollback release/config; data restore ตาม DBA plan |

**ประมาณการเวลา:** ยังไม่ประเมินจนกว่าจะได้สิทธิ์ ขอบเขต deployed source และ schema ที่ตรงกัน; ให้ทีมประเมินในที่ประชุมแทนการเดา

## วาระประชุมเสนอ (ยังไม่ได้นัด)

1. ยืนยันเจ้าของระบบ, ผู้ดูแล, กวินและบัญชี GitHub; ตกลง least privilege และวิธีส่ง credentials ที่ปลอดภัย
2. ยืนยัน scope ของหน้า/ระบบ, production vs staging, deployed SHA และวันเวลาที่อนุญาตตรวจ
3. review ตารางปัญหา/ความเสี่ยง และจัด priority; ตัดสินใจเรื่อง data layer, auth/roles, TirePoint+, Rich Menu, LINE/CRM
4. กำหนด owner, dependency, estimate, acceptance criteria, staging, backup/rollback และผู้อนุมัติ deploy
5. บันทึกมติ, ผู้รับผิดชอบ, due date และรายการที่ยังไม่ตัดสินใจใน issue

ผู้เข้าร่วม/วันเวลา/ผู้จดบันทึก: รอเจ้าของระบบระบุ

## การทดสอบใน PR

- เพิ่ม unit/static-guard tests สำหรับ policy แยก operational/admin และตรวจทุก mutation action ใน service/chat/customer รวมถึง bootstrap denial
- `npm ci --no-audit --no-fund`, lint, build/type-check และ `node --test tests/*.test.mjs` ผ่านใน workspace (92 tests); ไม่มีการอ้างว่า production หรือ provider ทดสอบแล้ว
- เพิ่ม guard โดยไม่แตะฐานข้อมูล, credentials หรือ config ของระบบจริง
