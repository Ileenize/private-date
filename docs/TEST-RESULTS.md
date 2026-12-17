# ผลการตรวจสอบก่อนส่งมอบ

วันที่ส่งมอบ: 17 ธันวาคม 2026

สภาพแวดล้อม: Node.js 24, Linux, headless Chromium ผ่าน Playwright

| การตรวจ                                      | ผล                                                                |
| -------------------------------------------- | ----------------------------------------------------------------- |
| ESLint                                       | ผ่าน ไม่มี error                                                     |
| Unit / API tests (`npm test`)                | ผ่าน 7 tests (มีหลาย assertions ต่อ test)                            |
| Browser E2E (`npm run test:e2e`)             | ผ่าน 10 tests: desktop 5 + mobile 320px 5                          |
| Production build (`npm run build`)           | ผ่าน                                                               |
| Production smoke (`npm run test:production`) | ผ่าน: CSP, responsive, บันทึกจริง, summary, manual clipboard fallback |
| Production dependencies audit                | ไม่พบช่องโหว่ที่ registry รายงาน ณ เวลาตรวจ                            |

## สิ่งที่ตรวจจริง

- รูปแบบวันที่จริง / วันย้อนหลัง / เกิน 1 ปี / เวลาวันนี้ที่ผ่านแล้ว / Bangkok ข้ามวัน / leap day
- trim, ความยาวข้อความ, ภาษาไทย, emoji, UTF-8 URL roundtrip, payload เสีย/ขนาดเกิน
- ปฏิทินแปลง Asia/Bangkok เป็น UTC, escape และ fold ตามจำนวน UTF-8 bytes
- สร้างนัดผ่าน API, อ่านด้วย token, ไม่เปิดให้ list/แก้ทับ, invalid input, origin ที่ไม่อนุญาต
- ปิดและเปิดฐานข้อมูลไฟล์ใหม่แล้วข้อมูลเดิมยังอยู่
- ฟอร์มแจ้งเตือนและ focus, modal scroll lock และไม่ปิดด้วย Escape
- ปุ่มปฏิเสธหนี 2 ครั้ง จางครั้งที่ 3 ไม่หลุดกรอบและไม่ทับปุ่มตกลง, keyboard focus และ reduced motion
- การยืนยันในโหมด server, เปิดลิงก์ซ้ำและอีกหน้า, copy link, ดาวน์โหลด ICS
- backend error ไม่แสดงผลสำเร็จลวงและยังเก็บฟอร์มไว้แก้ไข
- โหมด URL เปิดสรุปภาษาไทย/emoji ซ้ำ, ข้อความ HTML แสดงเป็นข้อความไม่กลายเป็น DOM
- production bundle เปิดจริงพร้อม CSP และไม่มี browser errors ในเส้นทางที่ตรวจ
- ไม่มี horizontal overflow ที่ความกว้าง 320, 390, 768, 1440, 1920px
- ตรวจภาพหน้า desktop, mobile, modal และ summary ด้วยตา

## สิ่งที่ยังไม่ได้ยืนยันบนอุปกรณ์จริง

Safari/iOS จริง, LINE In-App Browser, การนำเข้า ICS ในทุกแอป, Web Share บนอุปกรณ์จริง, FCP ภายใน 1.5 วินาทีบน 4G และ 60fps บนมือถือทุกระดับ ไม่อ้างว่าผ่านหัวข้อเหล่านี้จาก Chromium emulation เพียงอย่างเดียว

การทดสอบใช้ข้อมูลตัวอย่างและฐานข้อมูลชั่วคราว ZIP ไม่มีฐานข้อมูลนัดหมายหรือข้อมูลทดสอบที่บันทึกค้างไว้
