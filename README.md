# little date — Private Date Invite

เว็บไซต์ชวนเดทส่วนตัวตาม PRD v1.1 พร้อม React frontend ที่แยก components และ Node.js + SQLite backend ตามคำขอเพิ่มเติม เปิดพัฒนาต่อใน **Visual Studio Code** ได้ทันที

## เริ่มใช้งานบน Windows / macOS / Linux

1. ติดตั้ง **Node.js 24 LTS หรือใหม่กว่า** และ Visual Studio Code
2. แตก ZIP แล้วเปิดโฟลเดอร์ `private-date-invite` ด้วย File → Open Folder
3. เปิด Terminal ในโฟลเดอร์ที่มี `package.json` แล้วรัน:

```sh
npm ci
npm run dev
```

4. เปิด **http://localhost:5173** — คำสั่งเดียวเริ่มทั้ง frontend และ backend
5. กรอกข้อมูล → กดตกลง → ยืนยันในป็อปอัพ → ได้ลิงก์สรุป `?id=...`

**ไม่ต้องติดตั้ง MySQL, Python, SQLite CLI หรือสร้างตารางเอง** ฐานข้อมูลจะถูกสร้างอัตโนมัติที่ `server/data/invites.sqlite` เมื่อเริ่ม backend ใช้ `node:sqlite` ที่มากับ Node.js 24

กด `Ctrl+C` เพื่อหยุดทั้งสองส่วน โปรเจกต์ไม่รวม `node_modules` จึงต้องมีอินเทอร์เน็ตตอน `npm ci` ครั้งแรก ฟอนต์ถูกเก็บเป็น dependencies และ build เข้าเว็บ ไม่ดึง Google Fonts ตอนเปิดใช้

> ต้องเปิดผ่าน dev server / Node server ไม่ใช่ดับเบิลคลิก `index.html` หรือใช้ VS Code Live Server

## เลือกโหมดการเก็บข้อมูล

ค่าเริ่มต้นเป็น `server` ใช้ได้โดยไม่ต้องสร้าง `.env` หากต้องการเปลี่ยนค่า ให้คัดลอก `.env.example` เป็น `.env`:

Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

macOS / Linux:

```sh
cp .env.example .env
```

| ค่าใน `.env`                | วิธีทำงาน                                     | รูปแบบลิงก์             |
| -------------------------- | ------------------------------------------- | -------------------- |
| `VITE_STORAGE_MODE=server` | บันทึกข้อมูลใน SQLite เปิดอ่านจาก backend         | `?id=<random-token>` |
| `VITE_STORAGE_MODE=url`    | ตาม PRD เดิม ไม่เรียก backend ข้อมูลทั้งหมดอยู่ในลิงก์ | `?r=<base64url>`     |

หลังแก้ `.env` ให้หยุดแล้วเริ่มใหม่ ถ้าใช้โหมด URL อย่างเดียวให้รัน `npm run dev:client` ไม่ต้องเริ่ม backend ลิงก์ `?r=` เดิมเปิดอ่านได้ในทั้งสองโหมด ส่วนลิงก์ `?id=` ต้องใช้เซิร์ฟเวอร์ที่มีฐานข้อมูลต้นฉบับ

## โครงสร้างที่แยกตามหน้าที่

| โฟลเดอร์ / ไฟล์                   | หน้าที่                                                 |
| ------------------------------- | ---------------------------------------------------- |
| `src/App.jsx`                   | เปลี่ยนสถานะฟอร์ม / กำลังโหลด / ป็อปอัพ / สรุป              |
| `src/components/layout/`        | Header และ Footer                                    |
| `src/components/invite/`        | Intro, ภาพประกอบ, Form, ConfirmModal, DeclineButton  |
| `src/components/summary/`       | SummaryCard, InviteDetails                           |
| `src/components/ui/`            | Toast และช่องคัดลอกสำรอง                               |
| `src/hooks/useToast.js`         | จัดการข้อความแจ้งเตือน                                   |
| `src/services/inviteService.js` | แยกการอ่าน/บันทึก API ออกจาก UI และสลับโหมด URL          |
| `src/lib/payload.js`            | UTF-8 Base64URL และการสร้างลิงก์                        |
| `src/lib/calendar.js`           | ข้อความสรุป, Google Calendar, ไฟล์ ICS                  |
| `src/index.css`                 | สี ฟอนต์ responsive และ animations                     |
| `shared/validation.js`          | ตรวจข้อมูลชุดเดียวกันทั้ง frontend / backend และเวลาไทย     |
| `server/index.js`               | เริ่ม server และเชื่อมต่อฐานข้อมูล                          |
| `server/app.js`                 | Express, security headers, rate limits, static files |
| `server/routes/invites.js`      | API สร้างนัด / อ่านนัด                                   |
| `server/db/database.js`         | คำสั่ง SQL แบบ prepared statements                     |
| `server/db/schema.sql`          | โครงสร้างฐานข้อมูล 1 ตาราง                              |
| `tests/`                        | Unit / API / browser tests                           |
| `docs/`                         | PRD ต้นฉบับ, การออกแบบ, ตารางตรวจรับ และผลทดสอบ         |

ใช้ JavaScript / JSX เพื่อลดขั้นตอนตั้งค่า และรักษาแนวทาง React + Vite + Tailwind CSS v4 ของ starter ที่ระบุ สามารถใช้ utility classes ของ Tailwind ต่อได้ทันที

## คำสั่งที่ใช้บ่อย

| คำสั่ง                 | ผลลัพธ์                                           |
| -------------------- | ----------------------------------------------- |
| `npm run dev`        | เริ่ม Vite :5173 และ API :3001 พร้อมกัน             |
| `npm run dev:client` | เริ่มเฉพาะ frontend                               |
| `npm run dev:server` | เริ่มเฉพาะ backend พร้อม watch                     |
| `npm run build`      | build frontend ไป `dist/`                       |
| `npm start`          | Node server ที่ :3001 ให้บริการทั้ง `dist/` และ API   |
| `npm run lint`       | ตรวจคุณภาพโค้ด                                    |
| `npm test`           | ตรวจ validation, URL, ปฏิทิน, API และ persistence |
| `npm run check`      | lint + unit/API tests + build                   |
| `npm run test:e2e`   | browser tests ทั้ง desktop และ mobile 320px       |

ก่อนรัน browser tests ครั้งแรก: `npx playwright install chromium` แล้วหยุด dev server ที่ใช้ port 3001, 5173, 5174 เพราะ tests จะเปิด server แยกเองและใช้ฐานข้อมูลในหน่วยความจำ

ไฟล์ `.vscode/tasks.json` เตรียมงาน Dev, Build, Check ให้เรียกจาก Terminal → Run Task ได้

ตรวจหน้าที่ build แล้วด้วย `npm run test:production` หลัง `npm run build` (ต้องติดตั้ง Playwright Chromium ก่อน) และจัดรูปแบบซอร์สด้วย `npm run format`

## รันแบบ production บนเครื่อง

```sh
npm run build
npm start
```

เปิด **http://localhost:3001** เซิร์ฟเวอร์ใช้ `dist/` ที่ build แล้วและ API จาก origin เดียวกัน `npm run preview` ใช้ preview frontend เท่านั้น ถ้าโหมด server ต้องเปิด backend ร่วมด้วย

## นำขึ้นใช้งานจริง

### โหมด server

ใช้ Node.js 24 host ที่มี **persistent disk** ให้บริการ backend และ `dist/` จาก origin เดียวกัน เช่น VPS / Docker บนเครื่องที่มีพื้นที่ถาวร ตั้งค่าตัวอย่าง:

```dotenv
VITE_STORAGE_MODE=server
PORT=3001
HOST=0.0.0.0
DATABASE_PATH=/data/little-date/invites.sqlite
PUBLIC_ORIGIN=https://your-domain.example
TRUST_PROXY=1
NODE_ENV=production
```

- ตั้ง HTTPS ที่ reverse proxy และกำหนด `PUBLIC_ORIGIN` ให้ตรง domain จริง ไม่มี slash ปิดท้าย
- `TRUST_PROXY=1` ใช้เฉพาะเมื่อมี reverse proxy ที่เชื่อถือได้ 1 ชั้น ปรับตามระบบจริง ห้ามตั้งโดยไม่เข้าใจเส้นทาง proxy
- ไม่เปิด port backend สู่สาธารณะโดยไม่มี HTTPS proxy
- ต้อง build ใหม่หากเปลี่ยน `VITE_STORAGE_MODE` เพราะเป็นค่าของ frontend ตอน build
- SQLite เหมาะกับโปรเจกต์เล็กและ Node instance เดียว ห้ามวางฐานข้อมูลใน filesystem ชั่วคราวของ serverless หรือแชร์ไฟล์บน network disk ระหว่างหลาย instance
- `localhost` ใช้บนเครื่องตัวเอง คนอื่นเปิดลิงก์ localhost ของคุณไม่ได้ ต้องมี domain/host ที่เข้าถึงร่วมกันก่อนส่งลิงก์จริง

### โหมด URL / static hosting

ตั้ง `VITE_STORAGE_MODE=url` ใน `.env` ก่อน `npm run build` แล้วอัปโหลด **เนื้อหาใน `dist/`** ไป GitHub Pages / Netlify / Vercel แบบ static ได้ `base: './'` รองรับ path ย่อย ไม่มี API และไม่ต้องมี Node server หลัง build

**ห้ามนำโหมด server ไปวางบน GitHub Pages แล้วคาดว่า SQLite จะทำงาน** โหมด URL มีข้อมูลอยู่ใน query string และ Base64URL เป็นการแปลงรูปแบบ ไม่ใช่การเข้ารหัสลับ ผู้มีลิงก์อ่านและดัดแปลง payload เองได้ หน้าจอไม่มีปุ่มแก้ไข แต่ไม่มีลายเซ็นดิจิทัลรับรองข้อมูลในโหมดนี้

## ความเป็นส่วนตัวและขอบเขต

- ไม่มีบัญชีผู้ใช้ตาม PRD คำว่า “2 คน” เป็นรูปแบบการใช้งาน ไม่ใช่การยืนยันตัวบุคคลสองคน ผู้มีลิงก์เปิดดูนัดนั้นได้
- โหมด server ใช้ random token 256 บิตและเก็บเฉพาะ SHA-256 ของ token ในตาราง ไม่มี API list, update หรือ delete สาธารณะ
- เนื้อหาฐานข้อมูลไม่ได้เข้ารหัสบนดิสก์ จำกัดสิทธิ์ไฟล์และสำรองข้อมูลตามสภาพแวดล้อมจริง
- ข้อมูลไม่ได้ถูกส่งอัตโนมัติผ่าน LINE / DM ผู้ใช้กดคัดลอก/แชร์และเลือกส่งด้วยตัวเอง
- ไม่มีการติดตาม analytics หรือส่ง notification อัตโนมัติ
- Google Calendar / ICS กำหนดช่วงนัดไว้ 2 ชั่วโมง ผู้ใช้แก้ก่อนบันทึกในแอปปฏิทินได้
- ปุ่มปฏิเสธเป็นลูกเล่นตาม PRD หนี 2 ครั้งและจางครั้งที่ 3 ไม่ถือเป็นหลักฐานการยินยอมในเรื่องอื่น
- ระบบไม่ redirect จาก HTTP เป็น HTTPS เองใน local; HTTPS ของ production เป็นหน้าที่ host / reverse proxy

## สำรองและล้างฐานข้อมูล

ปิด Node server ก่อนคัดลอกทั้งโฟลเดอร์ `server/data/` หรือ persistent directory ที่กำหนดไว้ เพื่อไม่ให้คัดลอก SQLite ขณะกำลังเขียน หากต้องการ backup ขณะทำงานให้ใช้ SQLite online backup API/เครื่องมือที่รองรับ ไม่คัดลอกเฉพาะ `.sqlite` ขณะ WAL ยังทำงาน

หากต้องการล้าง **ทุกนัด** ให้หยุด server สำรองข้อมูล แล้วลบฐานข้อมูลในโฟลเดอร์นี้ เมื่อเปิดใหม่ระบบจะสร้างตารางว่าง ลิงก์เก่าจะใช้งานไม่ได้ ไม่มีข้อมูลนัดจริงแนบใน ZIP

## อ้างอิง

แนวทาง starter: https://github.com/neetibut/react-app-starter

ตรวจ README, `package.json` และ `vite.config.js` ผ่าน GitHub แล้วนำแนวทาง React / Vite / Tailwind / ESLint มาใช้ โปรเจกต์นี้เป็น implementation ใหม่ตาม PRD ไม่ใช่สำเนา Git history ของต้นแบบ โดยปรับ Vite เป็น major 7 และ plugin-react เป็น major 5 พร้อม lockfile เพื่อให้ติดตั้งซ้ำได้

PRD ต้นฉบับอยู่ใน `docs/PRD-original.md` คำขอล่าสุดให้มี backend จึงเพิ่มโหมด SQLite โดยยังคงโหมด frontend-only ตามต้นฉบับไว้
