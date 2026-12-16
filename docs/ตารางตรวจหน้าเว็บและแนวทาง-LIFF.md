# ตารางตรวจหน้าลูกค้า หลังบ้าน และแนวทาง LINE LIFF

ตรวจจาก source บน branch ของ PR #67 ไม่ใช่การตรวจ production หรือยืนยัน deployment/ข้อมูลจริง URL ภายในตารางใช้โดเมนเป้าหมาย https://app.laemchabanginterautotire.com; หน้าที่เพิ่มใน PR #67 จะใช้ได้หลัง merge, deploy และทดสอบเท่านั้น

## หน้าลูกค้า และ Endpoint URL ที่เสนอสำหรับลงทะเบียน LIFF

| หน้า | URL ปลายทาง HTTPS (endpoint ที่เสนอ) | สถานะใน source / งานค้าง | เหมาะเป็น LIFF endpoint |
|---|---|---|---|
| โปรโมชั่น | https://app.laemchabanginterautotire.com/offers | อ่าน Office; แชร์ได้ ยังไม่มี claim หรือคะแนนจริง | ได้หลังทดสอบ |
| รายละเอียดโปร | https://app.laemchabanginterautotire.com/offers/9 | ตัวอย่างรายการ ID 9 ต้องมีและ active จริง ไม่รับประกันข้อมูล | ใช้ URL เฉพาะรายการหลังยืนยัน |
| สินค้า/บริการ | https://app.laemchabanginterautotire.com/shop | มีรายการสินค้า; หน้าบริการลูกค้าและค้นหาตามรถยังไม่มี | ได้หลังทดสอบ |
| สมาชิก / สะสมคะแนน (Rich Menu ปัจจุบัน) | https://office.laemchabanginterautotire.com/tirepointplus/ | TirePoint+ ระบบเดิม; หน้าแสดงเข้าสู่ระบบ LINE แต่ยังไม่ได้ตรวจ flow หลัง login. ใช้ลิงก์เดิมจนกว่าการย้ายระบบใหม่จะผ่าน UAT | URL เดิม ไม่ใช่ LIFF URL |
| สมาชิกระบบใหม่ (เป้าหมายหลังย้าย) | https://app.laemchabanginterautotire.com/member | LINE Login และดูข้อมูลสมาชิกที่เชื่อมแล้ว; สมัคร/ผูกบัญชี/ประวัติคะแนน/แลกคะแนนยังไม่ครบ; โดเมนและการ deploy ต้องยืนยัน | ยังไม่เปลี่ยน Rich Menu มา URL นี้ |
| ข่าวสาร | https://app.laemchabanginterautotire.com/news | แสดงข่าว; ตรวจ DB และ HTML editor บนจริง | ได้หลังทดสอบ |
| รีวิวในเว็บ | https://app.laemchabanginterautotire.com/reviews | แยกหน้าใน PR #67 ต้องตั้ง Places API | ได้หลังทดสอบ; เมนูรีวิวใช้ Google โดยตรง |
| เขียนรีวิว Google | https://search.google.com/local/writereview?placeid=ChIJMXEB2gi5AjERV3I1v1oay7s | URL ที่เจ้าของให้มา | ใช้ URI Rich Menu โดยตรง ไม่ใช่ LIFF endpoint ของแอป |
| แฟนเพจ | https://m.facebook.com/Laemchabanginterautotire | URL ที่เจ้าของให้มา | ใช้ URI ตรง ไม่ใช่ LIFF endpoint ของแอป |
| ติดต่อเรา | https://app.laemchabanginterautotire.com/contactus | PR #67 มีแฟนเพจ; รอเบอร์ ที่อยู่ เวลาทำการ | ได้หลังทดสอบ |
| Privacy / Terms | https://app.laemchabanginterautotire.com/privacy และ https://app.laemchabanginterautotire.com/terms | เป็นร่าง ต้องอนุมัติ | ไม่ใช่เมนู LIFF หลัก |

URL https เหล่านี้เป็นเพียง **endpoint ที่เสนอ ไม่ใช่ URL LIFF ที่ LINE ออกให้** ปัจจุบันยังไม่มีหลักฐานลงทะเบียน LIFF app หรือ LIFF ID และยังไม่มี LIFF SDK ในหน้าเหล่านี้ อย่าสร้างหรือเดา LIFF ID: ผู้ดูแล LINE Developers ต้องสร้าง LIFF app ใน channel ที่ถูกต้อง ตั้ง endpoint แต่ละหน้าและขนาด/สิทธิ์ที่เหมาะสม แล้วนำ URL ที่ LINE ออกจริงมาบันทึก ทดสอบเปิดจาก LINE iOS/Android และ browser ตรวจ login, redirect, cookies และสิทธิ์บน staging ก่อนเปิด Rich Menu จริง การใช้เว็บใน LIFF ไม่ได้ทำให้ล็อกอินหรือผูกสมาชิกอัตโนมัติ

## หน้าหลังบ้าน (ไม่เสนอให้ทำเป็น LIFF สาธารณะ)

URL ด้านล่างต่อท้ายโดเมนเดียวกัน ต้องยืนยันบัญชี/สิทธิ์ก่อนใช้งานจริง

| URL | สถานะและงานค้างหลัก |
|---|---|
| /login | มีระบบเข้าสู่ระบบ ต้องตรวจการตั้งค่าและบัญชีจริง |
| /dashboard | production แสดงยอด Office บางส่วน; รายได้/แชท/สต็อกจริงยังไม่มี |
| /statistics | PR #67 เพิ่มยอดสมาชิก คิวจอง โปร active จาก Office แบบอ่านอย่างเดียวสำหรับ admin ไม่ใช่ bootstrap; ยังไม่มีสถิติรายวัน ยอดขาย กราฟ และยังไม่ทดสอบฐานจริง |
| /calendar | ปฏิทินเผยแพร่ ไม่มี scheduler; ข้อมูลเดิมอาจเป็นเดโม |
| /team | เพิ่ม/แก้โปรไฟล์ได้ ยังไม่มีเชื่อมบัญชี สิทธิ์ ลงเวลา/ตำแหน่ง ลบ หรือเชื่อม MNG |
| /service | คิว/งานใช้ CRM store ต้นแบบ ไม่ยืนยัน Office จริง |
| /chat | หน้าทดลอง ยังไม่เชื่อมแชทและ AI จริง |
| /customers และ /customers/[id] | อ่านสมาชิก เพิ่มข้อมูลบางส่วน; ไม่ครบแก้ไข รถ ประวัติ/ledger คะแนน |
| /products | อ่าน Office; ยังไม่มี CRUD สินค้าและหมวด |
| /promotions, /promotions/new, /promotions/[id] | CRUD บางส่วน; ต้องตรวจ schema/สถานะจริง ไม่มีอัปโหลดภาพหรือ scheduler |
| /news-admin | เพิ่ม/แก้/ลบข่าวและ HTML editor; ตรวจ database/สิทธิ์/backup ก่อนใช้จริง |
| /publish | ส่งบางช่องทางได้เมื่อกำหนด token; ต้องยืนยันส่ง ไม่ได้เชื่อมเว็บและสถิติเดโม |
| /line-workspace | หน้าทางลัด/แผน ไม่ใช่ฟังก์ชันช่องทางจริง |
| /line-rich-menu | มีตัวจัดการ ต้องตั้งค่าลิงก์และทดสอบ LINE จริง |
| /settings | ตรวจการตั้งค่าบางส่วน ไม่ยืนยันทำงานครบ |
| /diagnostics | log ใน process เท่านั้น ไม่ถาวร ไม่ใช่ log รวม |
| /plan | หน้าแผน; เนื้อหาบางจุดอาจไม่อัปเดตตาม PR ล่าสุด |
| /setup | หน้าตั้งค่า ต้องตรวจความปลอดภัยและสถานะใน production |

## วิธีตรวจรับหลัง deploy

1. ผู้ดูแลยืนยัน deployed commit และ backup ก่อนเปลี่ยนแปลงฐาน เปิด URL สาธารณะโดยไม่เข้าสู่ระบบ ตรวจเมนู ลิงก์และมือถือ
2. ตรวจข่าว/สินค้า/โปร กับ schema และสิทธิ์ SELECT ของฐานจริง หากข่าวไม่มีตาราง ให้ admin ตรวจ migration และสิทธิ์ตามแนวทางเดิม ห้ามเดา schema
3. ตรวจ Facebook และ Google review เปิดสถานที่ถูกต้อง; Google review API ต้องตั้ง GOOGLE_PLACE_ID ให้ตรงสถานที่และ GOOGLE_PLACES_API_KEY แยกจากลิงก์เขียนรีวิว
4. ตรวจ /member ด้วยบัญชี LINE ทดสอบที่เชื่อมแล้ว และกรณีไม่เชื่อม/ID ซ้ำ ไม่ส่ง secret หรือข้อมูลส่วนตัวในรายงาน
5. ตรวจ /statistics ด้วย admin จริง, staff และ bootstrap ใน staging ยืนยันผู้ไม่มีสิทธิ์เข้าถึงไม่ได้ ตรวจยอดกับ SQL read-only และตรวจเมื่อฐานล้มเหลวว่าไม่แสดงเดโม
6. ลงทะเบียน LIFF ตาม endpoint ที่ยืนยัน ทดสอบบน LINE และทดสอบ URL LIFF ที่ LINE ออกให้ก่อนใส่ Rich Menu; รายงานผลจริงแยกจากผลใน source
