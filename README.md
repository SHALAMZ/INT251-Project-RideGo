# RideGo – ระบบจองตั๋วรถบัสและรถตู้

โปรเจกต์ปลายภาควิชา INT251 เป็นเว็บแอปแบบหน้าเดียว (SPA) สร้างด้วย React + TypeScript + React Router (Data Mode) ใช้ json-server เป็น backend หน้าจอทั้งหมดเป็นภาษาไทย และตกแต่งด้วย Tailwind CSS

## วิธีติดตั้งและรัน

```bash
npm install
npm run server     # json-server ที่ http://localhost:3001 (เทอร์มินัลที่ 1)
npm run dev        # Vite ที่ http://localhost:5173 (เทอร์มินัลที่ 2)
npm run build      # ตรวจ type และ build สำหรับใช้งานจริง
npm run reset-db   # คืนค่า db.json จาก db.seed.json (ก่อนนำเสนอ)
```

ครั้งแรกที่รัน `npm run server` ระบบจะสร้าง `db.json` จาก `db.seed.json` ให้อัตโนมัติ (`db.json` ไม่ถูกเก็บใน Git)

### ข้อมูลตัวอย่างสำหรับทดสอบ

- หน้า **ตั๋วของฉัน**: ใช้เบอร์ `0812345678`
- เช็กอิน: ใช้รหัสการจอง `BK-1008`
- ให้คะแนนคนขับ: `BK-1004` (เบอร์ `0957778899`) และ `BK-1007` (เบอร์ `0812345678`) เดินทางเสร็จแล้วแต่ยังไม่ได้ให้คะแนน
- `BK-1017` เป็นการจองที่ถูกยกเลิก, `trip-13` ที่นั่งเต็ม, `trip-14` เป็นเที่ยวที่ถูกยกเลิก

## เส้นทาง (Routes)

| Path | หน้า |
| --- | --- |
| `/` | หน้าแรก: ฟอร์มค้นหาและเที่ยวรถแนะนำ |
| `/trips` | รายการเที่ยวรถ กรองด้วย `?from=&to=&date=&time=&passengers=&type=` |
| `/trips/:id` | รายละเอียดเที่ยวรถ โปรไฟล์คนขับ ผังที่นั่ง และฟอร์มจอง |
| `/tickets` | ตั๋วของฉัน (ตามเบอร์โทรของผู้โดยสารปัจจุบัน) |
| `/tickets/:id` | รายละเอียดตั๋วพร้อม QR Code |
| `/tickets/:id/review` | ให้คะแนนคนขับ 1–5 ดาว (ได้ครั้งเดียวต่อการจอง) |
| `/admin` | แดชบอร์ด |
| `/admin/trips` | จัดการเที่ยวรถ: จบเที่ยว แก้ไข ลบ |
| `/admin/trips/new` · `/admin/trips/:id/edit` | ฟอร์มเที่ยวรถ (ใช้ร่วมกันทั้งเพิ่มและแก้ไข) |
| `/admin/locations` · `/admin/drivers` | จัดการสถานีและคนขับ |
| `/admin/bookings` | รายการจองทั้งหมด: ค้นหา เช็กอินด้วยตนเอง ยกเลิก |
| `/admin/check-in` | สแกน QR ด้วยกล้อง หรือพิมพ์รหัสการจอง |
| `*` | หน้า 404 |

## โครงสร้างไฟล์

```
db.seed.json         ข้อมูลตั้งต้น: locations, drivers, trips, bookings
src/
  api/               client.ts (fetch + ตรวจ res.ok), index.ts (resource แต่ละตัว + manualCheckIn)
  assets/            โลโก้ SVG
  components/        คอมโพเนนต์ที่ใช้ซ้ำ เช่น Button, Card, Dropdown, Modal, ConfirmDialog,
                     ConfirmButton, Toast, StatusBadge, SeatPreview, RouteTimeline, TripForm
  context/           PassengerContext.tsx (useReducer + Provider + usePassenger)
  routes/            หน้าต่าง ๆ พร้อม loader/action ของตัวเอง; admin/ คือหน้าผู้ดูแล
  types/             TypeScript types ที่ใช้ร่วมกัน
  utils/             ฟังก์ชันจัดรูปแบบภาษาไทย, คำนวณที่นั่ง, สถานะการจอง และ custom hooks
  index.css          Tailwind, ฟอนต์, คลาส .input และสไตล์ตาราง/การ์ดบนมือถือ
  router.tsx         createBrowserRouter
  main.tsx           RouterProvider + PassengerProvider
```

ค่าที่คำนวณได้จะ **ไม่** ถูกเก็บในฐานข้อมูล แต่คำนวณจากข้อมูลจริงใน `utils/trips.ts` ได้แก่ ที่นั่งที่ถูกจอง/ที่นั่งว่าง, คะแนนเฉลี่ยของคนขับ และจำนวนเที่ยวที่สำเร็จ

## การแมปกับเกณฑ์ของรายวิชา

| เกณฑ์ | อยู่ที่ |
| --- | --- |
| กำหนด type ให้ props/state/event/API/action ไม่ใช้ `any` | `types/index.ts`, ทุกคอมโพเนนต์, type `Action` ใน `PassengerContext.tsx` |
| useState + event handler | ฟอร์มทั้งหมด, ช่องค้นหาใน `Bookings.tsx`, `CheckIn.tsx` |
| useEffect | `PassengerContext.tsx` (บันทึก session), `useQrScanner.ts`, `useCompletedTrip.ts`, `useDismiss.ts` |
| useRef | `useQrScanner.ts`, `Dropdown.tsx`, `Modal.tsx` (คืน focus) |
| Custom hooks | `usePassenger()`, `useQrScanner()`, `useCompletedTrip()`, `useDismiss()` |
| Context + useReducer + Provider | `context/PassengerContext.tsx` |
| คอมโพเนนต์ใช้ซ้ำอย่างน้อย 5 ตัว | `components/` (22 ตัว) |
| คอมโพเนนต์ที่ใช้ `children` | `Card`, `Modal`, `FormField`, `ConfirmDialog`, `ConfirmButton` |
| Controlled form + ข้อความแจ้งเตือน | `TripForm`, ฟอร์มจองใน `TripDetail`, `Locations`, `Drivers`, ฟอร์มรีวิว, เช็กอิน |
| ฟอร์มเพิ่ม/แก้ไขใช้ร่วมกัน | `TripForm` ใช้ใน `TripEditor` ทั้ง `/new` และ `/:id/edit` |
| Nested layout, NavLink | `RootLayout` และ `AdminLayout` (เมนูแนวนอนบนเดสก์ท็อป, dropdown บนมือถือ) |
| Dynamic `:id` routes | `/trips/:id`, `/tickets/:id`, `/admin/trips/:id/edit` |
| Loader (อ่าน) / Action (เขียน) | export จากไฟล์ route แต่ละหน้า และผูกใน `router.tsx` |
| `<Form>`, useNavigation, useSubmit | ฟอร์มเขียนข้อมูลทุกตัว, แถบโหลด, ปุ่ม "กำลังบันทึก...", `ConfirmButton` |
| errorElement + 404 | `ErrorPage.tsx`, `NotFound.tsx` |
| REST API ตรวจ `res.ok` | `api/client.ts` |
| CRUD เที่ยวรถครบ | เพิ่ม/แก้ไขใน `TripEditor`, อ่านใน loader, PATCH (จบเที่ยว) และ DELETE ใน `AdminTrips` |
| กรองด้วย query parameter | loader ของ `/trips` + `filterTrips` ใน `utils/trips.ts` |
| สถานะโหลด / ว่าง / ผิดพลาด | แถบโหลด, `EmptyState`, `ErrorPage`, `Toast` |
| การตกแต่ง | Tailwind CSS ทั้งหมด, คลาส `.input` ร่วมกันใน `index.css` |

## กฎการทำงานของระบบ

- ผู้โดยสารเลือกที่นั่งคนละ 1 ที่ผ่าน dropdown (รถบัส 01–40, รถตู้ 01–13) ที่นั่งที่เลือกแล้วจะไม่แสดงใน dropdown อื่น และ action จะตรวจซ้ำก่อนบันทึก
- สีที่นั่งว่าง: เขียว (ว่างมากกว่า 50%), เหลือง (21–50%), แดง (1–20%), เทา (เต็ม) พร้อมข้อความกำกับ
- ไม่สามารถจองเที่ยวที่เต็ม ปิดการจอง หรือออกเดินทางไปแล้ว; การยกเลิกจองจะคืนที่นั่ง
- สถานะการจองคำนวณจากฟังก์ชันเดียวใน `utils/bookingStatus.ts`:
  ยืนยันแล้ว → เช็กอินแล้ว → กำลังเดินทาง → เดินทางเสร็จสิ้น; ถ้าไม่ได้เช็กอินแต่เที่ยวจบแล้ว = ไม่ได้เข้าร่วมเดินทาง; หรือ ยกเลิกแล้ว
- QR Code แสดงเฉพาะตั๋วที่ยังใช้เช็กอินได้ และจะเช็กอินด้วย QR ไม่ได้หลังเที่ยวจบ
- ก่อนจบเที่ยว ผู้ดูแลเห็นจำนวนคนที่เช็กอินแล้ว/ยังไม่เช็กอิน และเช็กอินแทนได้ ระบบไม่เช็กอินให้คนที่ไม่มาโดยอัตโนมัติ
- ผู้ดูแลแก้ไขการเช็กอินที่ตกหล่นของเที่ยวที่จบแล้วได้ที่หน้ารายการจอง (ต้องยืนยันก่อน)
- ให้คะแนนคนขับได้ครั้งเดียว เฉพาะการจองที่ "เดินทางเสร็จสิ้น" (ตรวจใน route action)
- `useCompletedTrip` ตรวจทุก 5 วินาที เมื่อพบการเดินทางที่เสร็จแล้วจะแสดงป๊อปอัปชวนรีวิว 1 ครั้งต่อการจอง (จำไว้ใน localStorage)
- ทุกการยืนยัน (เช็กอิน ลบ ยกเลิก จบเที่ยว) ใช้ `ConfirmDialog` แทน `confirm()` ของเบราว์เซอร์ และแจ้งผลด้วย `Toast`
- dropdown ทั้งแอปใช้คอมโพเนนต์ `Dropdown` ตัวเดียว (ค้นหาได้, ใช้คีย์บอร์ดได้, ส่งค่าผ่าน hidden input)
- บนมือถือ ตารางของผู้ดูแลจะแสดงเป็นการ์ด และเมนูผู้ดูแลเป็น dropdown
- ลบสถานีหรือคนขับที่มีเที่ยวรถใช้งานอยู่ไม่ได้

## การออกแบบและที่มาของทรัพยากร

- สีหลักจากโลโก้ RideGo: น้ำเงิน `#2563EB` (`blue-600`), กรมท่า `#0F172A` (`slate-900`), ฟ้า `#38BDF8` (`sky-400`)
- ฟอนต์: Noto Sans Thai (Google Fonts)
- ไอคอน: [Lucide](https://lucide.dev) (ISC license)
- ผังที่นั่งวาดด้วย Tailwind (`SeatPreview`)
- ไลบรารีเสริมเฉพาะ QR: `qrcode.react` (สร้าง QR) และ `html5-qrcode` (สแกน)
