# การออกแบบระบบ

## เส้นทางการทำงาน

1. Browser เปิด React app; `App` ตรวจ `?r=` หรือ `?id=` ถ้าไม่มีจะแสดงฟอร์ม
2. `InviteForm` เรียก shared validation แล้วเปิด `ConfirmModal`
3. `DeclineButton` เก็บจำนวนครั้งใน React state พื้นที่หนีแยกจากปุ่มตกลง
4. ผู้ใช้กดตกลง: `inviteService` ตรวจข้อมูลซ้ำ ณ เวลาบันทึก
5. โหมด server POST → validation → INSERT ลง SQLite → ส่ง token และ summary กลับ
6. โหมด URL encode UTF-8 payload โดยไม่เรียก API
7. `history.replaceState` อัปเดต URL; `SummaryCard` แสดง summary ที่ยืนยันแล้ว
8. เปิดซ้ำ / ส่งลิงก์ให้อีก browser จะอ่าน summary โดยไม่อนุญาตการแก้ทับ

## ฐานข้อมูล 1 ตาราง

| คอลัมน์            | ชนิด              | ความหมาย                                    |
| ---------------- | ---------------- | ------------------------------------------- |
| token_hash       | TEXT PRIMARY KEY | SHA-256 ของ token สุ่ม 32 bytes ใช้ค้นหานัด      |
| nickname         | TEXT NOT NULL    | ชื่อเล่น 1–30 Unicode code points หลัง trim     |
| date             | TEXT NOT NULL    | YYYY-MM-DD ตาม Asia/Bangkok                 |
| time             | TEXT NOT NULL    | HH:mm ตาม Asia/Bangkok                      |
| wish             | TEXT NOT NULL    | ข้อความ 1–300 Unicode code points หลัง trim   |
| decline_attempts | INTEGER          | 0–3 ตรวจทั้ง application และ CHECK constraint |
| confirmed_at     | TEXT NOT NULL    | เวลา UTC ISO-8601 ที่ server สร้าง             |

ไม่มี users, roles, sessions, joins หรือ ORM ที่เกินความจำเป็น `schema.sql` ตั้ง `user_version=1` และสร้างตารางแบบ idempotent; หากเพิ่ม schema ในอนาคตควรเพิ่ม migration ตามเวอร์ชัน ไม่เปลี่ยน CREATE TABLE โดยหวังให้ตารางเดิมเปลี่ยนอัตโนมัติ

## API

| Method / path           | Request                   | Response                           |
| ----------------------- | ------------------------- | ---------------------------------- |
| GET /api/health         | —                         | 200 `{status: "ok"}`               |
| POST /api/invites       | `{n,d,t,w,a}`             | 201 `{token,invite:{n,d,t,w,a,c}}` |
| GET /api/invites/:token | token แบบ Base64URL 43 ตัว | 200 `{invite:{n,d,t,w,a,c}}`       |

ข้อผิดพลาด JSON `{message,errors?}`: 400 ข้อมูลไม่ถูกต้อง, 403 origin ไม่ตรง, 404 ไม่พบนัด/route, 413 body เกิน 8kb, 415 ไม่ใช่ JSON, 429 เกิน rate limit, 500 ระบบบันทึกผิดพลาด

POST จำกัด 30 ครั้ง / 15 นาที / IP; API รวมจำกัด 120 ครั้ง / นาที / IP เป็น in-memory limiter สำหรับ instance เดียว ปิด/เปิด server ใหม่แล้วตัวนับเริ่มใหม่

## การรักษาความปลอดภัย

React escape ข้อความ ไม่ใช้ dangerouslySetInnerHTML; validate ทั้งสองฝั่ง; prepared SQL; ไม่มี public list/update; token สุ่ม 256 บิต; GET ไม่ใช้ sequential ID; no-store สำหรับ API; no-referrer; noindex/nofollow; Helmet / CSP ใน production server; body limits; origin check และ rate limits

Frontend ที่เสิร์ฟด้วย Vite dev server จะไม่ได้รับ Helmet headers ของ backend ต้องใช้ `npm run build && npm start` เมื่อต้องการตรวจ production headers รวมถึงตั้ง HTTPS ที่ host จริง

## ความต่างจาก PRD ที่ตกลงไว้ในงานนี้

- Backend + SQLite เป็นค่าเริ่มต้นตามคำขอล่าสุด ข้อความ PRD ที่ระบุว่าไม่ใช้ API จึงใช้กับโหมด URL เท่านั้น
- ในโหมด server แชร์เป็น `?id=` แทน `?r=` เพื่อไม่ใส่ข้อมูลส่วนตัวทั้งหมดใน query; โหมด URL ยังคง schema `n,d,t,w,a,c`
- การกด Escape / backdrop ไม่ปิด modal และไม่ยืนยันอัตโนมัติ หากบันทึกผิดพลาดจะแสดงทางกลับไปแก้ไข ไม่ข้ามการยืนยัน
- เก็บคำว่า “วันดี ๆ” / “little date” เป็น branding สามารถแก้ข้อความและภาพ vector ใน components ได้
- “1 ตัวอักษร” ใช้ Unicode code points; อีโมจิแบบประกอบ/วรรณยุกต์อาจนับหลายตัวตาม code points ไม่ใช่ grapheme clusters
- ปุ่มคัดลอกมี manual fallback หาก Clipboard API ถูก browser ปฏิเสธ
- ไม่รับประกัน FCP 1.5s, 60fps, Safari และ LINE In-App จนกว่าจะวัดบนอุปกรณ์และเครือข่ายจริง
