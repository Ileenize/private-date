# ตารางตรวจรับตาม PRD

| รหัส   | การทำงานที่ส่งมอบ                                                                                  | จุดตรวจหลัก                        |
| ----- | ----------------------------------------------------------------------------------------------- | -------------------------------- |
| FR-01 | แยก form / URL summary / server summary, แจ้งลิงก์เสียและกลับฟอร์ม, network error ให้ retry โดยเก็บ URL | App, inviteService, payload      |
| FR-02 | Required + trim + ชื่อ 1–30 รองรับไทย/อังกฤษ/emoji                                                  | InviteForm, shared validation    |
| FR-03 | วันวันนี้ถึง 1 ปี, ตรวจเวลาวันนี้, เวลาไทย, สรุปเดือนภาษาไทยและปี ค.ศ.                                      | shared validation                |
| FR-04 | Required + ข้อความ 1–300, ตัวนับ, ตัวอย่างและไอเดียกดเลือก                                             | InviteForm                       |
| FR-05 | ข้อผิดพลาดใต้ฟิลด์ + focus ฟิลด์แรก                                                                    | InviteForm                       |
| FR-06 | Scroll lock, focus trap, สรุปตรงฟอร์ม, ไม่ปิดด้วย Escape/backdrop                                    | ConfirmModal                     |
| FR-07 | เมาส์/แตะ/focus, หนี 2 ครั้งแล้ว fade ครั้งที่ 3, บล็อก Enter/Space, เก็บจำนวน, อยู่ในกรอบแยกจากปุ่มตกลง       | DeclineButton                    |
| FR-08 | Summary, ข้อมูลครบ, animation ฉลอง, replaceState โดยไม่ reload                                     | App, SummaryCard                 |
| FR-09 | Copy link + copy summary + Toast + manual fallback                                              | SummaryCard, CopyFallback, Toast |
| FR-10 | Google Calendar + ไฟล์ ICS, UTC จาก Bangkok, escape/fold UTF-8                                   | calendar                         |

## ตรวจด้วยตนเองก่อนส่งลิงก์จริง

- ทดสอบ Safari บน iPhone, Chrome บน Android และ LINE In-App Browser จริง (รอบส่งมอบนี้ทดสอบ automated ใน Chromium)
- ทดสอบ Copy URL, Copy Text, Share และนำเข้า ICS ในแอปปฏิทินของผู้ใช้
- ตรวจว่า production มี HTTPS, PUBLIC_ORIGIN ตรง domain และฐานข้อมูลอยู่บน persistent storage
- ส่งลิงก์จากเครื่องหนึ่งไปเปิดอีกเครื่องผ่าน domain จริง ไม่ใช้ localhost
- วัด FCP 1.5 วินาทีและ animation บนเครือข่าย 4G จริงก่อนยืนยันข้อกำหนดประสิทธิภาพ
