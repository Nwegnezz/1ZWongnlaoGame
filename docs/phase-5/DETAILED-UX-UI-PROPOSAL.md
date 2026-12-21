# Phase 5 — Finger Picker: Detailed UX/UI Design Proposal

**สถานะ:** Owner Approved — Detailed UX/UI direction approved on 2026-12-19; Baseline Quality Gate passed on 2026-12-19 and implementation branch `feature/phase-5-finger-picker-implementation` has been created. Post-implementation Design Audit and Owner UAT remain mandatory.  
**Planning branch:** `feature/phase-5-finger-picker-planning`  
**Implementation baseline ที่ Owner เลือก:** `feature/phase-4-home-card-artwork` ณ `c8aae1b98e02361a1a8f0e7bec5d584f0b16f9ec`  
**เอกสารที่เกี่ยวข้อง:** `PRODUCT-REQUIREMENTS.md`, `TECHNICAL-SPECIFICATION.md`, `DESIGN-DIRECTION.md`, `IMPLEMENTATION-PLAN.md`, `UAT-CHECKLIST.md`

> Owner approved this detailed UX/UI proposal on 2026-12-19, including the marker geometry, result/task composition, Desktop and keyboard-control presentation, Home cover/icon direction, and Thai microcopy. The independent Baseline Quality Gate passed on the owner-verified remediation commit, and the approved implementation branch has been created from it. This does not waive the post-implementation Design Audit, Owner UAT, or separate merge/release/deployment approval.
>
> **Owner Amendment — 2026-12-21:** Current gameplay uses the 12 Owner-confirmed entries in `src/games/finger-picker/tasks.ts`. This supersedes the proposal’s earlier 30-task count; the Owner-controlled source file must remain unchanged.

---

## 1. เป้าหมายของประสบการณ์

Finger Picker ควรให้ความรู้สึกเหมือนทุกคนในวงกำลังแตะโต๊ะเดียวกัน แล้วปล่อยให้ 1Z เป็นคนตัดสินอย่างเป็นธรรม ผู้เล่นต้องเข้าใจได้เองจากภาพและ feedback โดยไม่ต้องตั้งชื่อ ไม่ต้องกรอกจำนวนคน และไม่ต้องกดปุ่มเริ่มสุ่ม

โจทย์ UX หลักมี 4 ข้อ:

1. ผู้เล่นเห็นทันทีว่านิ้วของตัวเองถูกรับแล้ว และตำแหน่ง Marker ตรงกับจุดสัมผัสจริง
2. ทุกคนรู้ว่าระบบกำลังรอหรือกำลังนับถอยหลัง โดยไม่ซ่อน Marker ที่ยังมีสิทธิ์
3. เมื่อได้ผล ผู้เล่นเห็นทั้ง Marker ที่ถูกเลือกและ Task ฉบับเต็มในหน้าจอเดียว
4. รอบใหม่เริ่มต้นจากการวางนิ้วใหม่ทั้งหมด โดยไม่มีใครถูกตัดสิทธิ์จากรอบก่อน

## 2. ขอบเขตและ Product Behavior ที่ล็อกไว้

ข้อเสนอนี้ไม่เปลี่ยน Product Behavior ที่ Owner ยืนยันแล้ว:

- Quiet Period **1.5 วินาที** หลัง Marker ใหม่ล่าสุดในช่วง Collecting
- Countdown **3 วินาที** และเริ่มอัตโนมัติ ไม่เพิ่มปุ่มเริ่มสุ่ม
- นิ้วใหม่ที่เข้ามาระหว่าง Countdown เข้าสู่ pool ทันที และไม่รีเซ็ต Countdown
- นิ้วที่ยกหรือถูกยกเลิกการสัมผัสจะออกจาก pool ทันที
- เมื่อครบ Countdown ให้เลือกจาก Marker ที่ยัง active ณ เวลานั้นเท่านั้น
- ต้องมี active contacts อย่างน้อย 2 จุด ณ เวลาตัดสิน มิฉะนั้นไม่เลือกผู้ชนะและกลับไปรอ
- Task 12 รายการปัจจุบันจาก `src/games/finger-picker/tasks.ts` เป็นเนื้อหาที่ติดมากับเกม สุ่มแบบ Uniform และ With Replacement จึงซ้ำติดกันได้
- ปุ่ม **“เล่นอีกรอบ”** ล้างผล Task และ Marker ทั้งหมด จากนั้นกลับไปหน้า Waiting
- ผู้ชนะเดิมมีสิทธิ์เข้ารอบถัดไปได้เหมือนทุกคน
- Desktop mouse/keyboard ใช้ Virtual Marker ตามกติกา 32 CSS px และ Accessible controls ที่อนุมัติไว้แล้ว

ไม่มีการเพิ่มชื่อผู้เล่น ตัวนับจำนวนผู้เล่น ประวัติผู้ชนะ Task editor, Sound, Haptics หรือระบบระบุตัวบุคคล

## 3. Visual Direction: 1Z Touch-table

### 3.1 ภาษาภาพ

ใช้พื้นผิวหลักเป็น Ink / Ink Soft แล้ววาง Marker และข้อความด้วย Paper, Mustard, Brick และ Olive อย่างประหยัด ภาพรวมควรเหมือนโต๊ะพิมพ์ลายหรือแผ่นกระดาษพิมพ์เครื่องหมายที่มีคนกำลังแตะอยู่ ไม่ใช่หน้าจอทดสอบ Touch Sensor หรือเกมคาสิโน

- **Ink (#191814):** พื้นที่เล่นหลัก ให้ Marker และสถานะเด่นขึ้นมา
- **Ink Soft (#24221D):** พื้นผิวแยกสำหรับแถบสถานะหรือ Task panel เมื่อจำเป็น
- **Paper (#F2EBDD):** ข้อความหลักและผิว Task
- **Paper Deep (#E7DDC8):** เส้นแบ่งหรือขอบรอง
- **Mustard (#E4B64F), Brick (#B95740), Olive (#777A53):** ใช้เป็นสี Marker หรือรายละเอียดพิมพ์ ไม่สร้างสี accent ใหม่
- **Chonburi:** ใช้เฉพาะตัวเลข Countdown และจังหวะ Display สำคัญ
- **Anuphan:** ใช้กับคำแนะนำ สถานะ รายละเอียด Task และ Controls

ตกแต่งด้วย registration ticks, เส้นพิมพ์ และ grain ที่ละเอียดเฉพาะบริเวณขอบหรือฉากหลังเท่านั้น ไม่วาง texture ใต้ข้อความยาวจนลดการอ่าน

### 3.2 สิ่งที่ตั้งใจไม่ใช้

ไม่ใช้การ์ดซ้อนกันสำหรับ Marker, ป้ายชื่อผู้เล่น, แถบคะแนน, ตัวเลขผู้เล่น, แสง Glow, Glassmorphism, Gradient สีจัด, ภาพมือ/ลายนิ้วมือ Stock, fingerprint spiral หรือการหมุนวงล้อ เพราะจะทำให้เกมดูเหมือนหน้า Dashboard, แอป Biometric หรือ Spin Wheel มากกว่า Finger Picker

---

## 4. หน้ารอและพื้นที่วางนิ้ว (Waiting / Touch Surface)

### 4.1 โครงหน้าจอ Mobile Portrait

ใช้ Game Shell เต็มพื้นที่ Viewport และเคารพ Safe Area โดยไม่มีการ Scroll ทั้งแนวตั้งและแนวนอน

โครงจากบนลงล่าง:

1. **Header แคบ:** ปุ่มกลับหน้าแรกที่มุมซ้ายบน (พื้นที่กดไม่น้อยกว่า 44×44 CSS px) และชื่อ Finger Picker ในระดับรอง ไม่เพิ่มเมนูหรือปุ่ม Start
2. **Status Band:** ตำแหน่งคงที่ใต้ Header สำหรับข้อความสถานะและ Countdown ตัวเลขที่แสดงในส่วนนี้ต้องไม่ทับพื้นที่ Marker
3. **Touch Surface:** พื้นที่ส่วนใหญ่ของหน้าจอ เป็นพื้นที่ Ink เรียบต่อเนื่อง ไม่มีช่องผู้เล่นหรือตารางตำแหน่ง
4. **Instruction:** แสดงในช่วงก่อนเริ่มเล่นหรือเมื่อยังมี Marker ไม่ถึง 2 จุด โดยวางให้เห็นชัด แต่ลดความเด่นลงเมื่อมีผู้เล่นแตะครบแล้ว

พื้นที่ Touch Surface ต้องรับ Input ได้เกือบทั้งหมดของส่วนเกม โดยเว้น Header และปุ่มระบบให้กดได้ชัดเจน ห้ามใช้การ์ดหรือปุ่มทับพื้นที่ที่ผู้เล่นต้องวางนิ้ว

### 4.2 สถานะเริ่มต้น

ก่อนมีการสัมผัส แสดงข้อความ:

**“จิ้มพร้อมกัน แล้วกดค้างไว้”**  
“คนละหนึ่งนิ้ว — ใครถูกเลือก เตรียมรับภารกิจ”

เมื่อมีเพียงหนึ่งจุด ให้เปลี่ยนบรรทัดรองเป็น:

**“รับแล้ว 1 จุด · เพิ่มอีกอย่างน้อย 1 จุด”**

เมื่อครบอย่างน้อยสองจุด ให้แสดงจำนวนเป็นสถานะ เช่น:

**“รับนิ้วแล้ว 3 จุด”**

คำว่า “จุด” ใช้แทนจำนวน Contact ที่ระบบตรวจพบเท่านั้น ไม่ใช้คำว่า “คน” เพราะระบบไม่สามารถยืนยันได้ว่าหนึ่ง Contact เท่ากับหนึ่งบุคคล และจำนวนนี้ไม่ใช่ช่องกรอกจำนวนผู้เล่น

### 4.3 ตำแหน่ง Touch Marker

Marker ต้องปรากฏตรงตำแหน่งสัมผัสจริง โดยอ้างอิงพิกัดภายใน Touch Surface ไม่จัด Marker เรียงใหม่ ไม่ Snap เข้าตำแหน่ง Slot และไม่กระจายตำแหน่งเพื่อความสวยงาม เพราะจะทำให้ผู้เล่นเข้าใจผิดว่าระบบรับนิ้วตรงจุดใด

ข้อเสนอรูปร่าง Marker ขณะ Active:

- ขนาดวงแหวนภายนอกประมาณ **48×48 CSS px**
- วงแหวนหนา 2 px ใช้ Paper หรือสี Accent ที่มี Contrast ชัดกับ Ink
- จุดกลางทึบประมาณ 10–12 px เพื่อให้มองเห็นจุด Contact
- มี registration ticks สั้น ๆ 4 จุดรอบวงแหวน ให้ความรู้สึกเป็นเครื่องหมายพิมพ์ของ 1Z
- ใช้รูปทรงและ Stroke แบบเดียวกันทุก Marker
- สามารถสลับสีระหว่าง Mustard, Brick, Olive และ Paper ได้ แต่สีไม่มีความหมายเรื่องลำดับหรือโอกาสชนะ

ขนาด 48 px เป็นขนาดภาพที่เสนอเพื่อช่วยให้มองเห็นตำแหน่ง ไม่ใช่การเพิ่มขนาด Hit Target หรือการสร้างพื้นที่สัมผัสปลอม จุดรับ Input ยังคงเป็น Pointer Contact จริง

### 4.4 Marker ซ้อนทับกัน

หากนิ้วอยู่ใกล้กัน ให้เก็บพิกัดจริงของแต่ละ Contact ไว้ ห้ามเลื่อน Marker ออกจากจุดสัมผัสเพื่อแยกให้ดูสวย และห้ามรวมหลาย Contact เป็น Marker เดียว

แนวทางแสดงผลที่เสนอ:
- วาด Marker ทุกจุดตามพิกัดจริง และคงจำนวนรวมไว้ใน Status Band
- ใช้เส้นวงแหวนที่คมและมี Contrast เพื่อแยกจุดที่อยู่ใกล้กัน
- หาก Marker อยู่ใกล้จนวงแหวนทับกัน ให้ใช้เส้นขอบคนละสี/เส้นรอบวงแบบคู่โดยยังคงจุดศูนย์กลางจริง
- ไม่เพิ่มชื่อหรือลำดับผู้เล่นให้ Marker บนจอ

การแสดงผลต้องไม่สร้าง App-defined maximum; รับทุก Contact ที่ Browser/Device รายงานได้จริง

---

## 5. Collecting และ Countdown

### 5.1 Collecting — Quiet Period 1.5 วินาที

เมื่อมี Active Contact อย่างน้อย 2 จุด ให้เริ่ม Quiet Period 1.5 วินาทีทันที พร้อมแสดง:

**“รับนิ้วแล้ว {จำนวน} จุด”**

เสนอให้มีเส้น Progress บาง ๆ อยู่ใต้ Status Band เพื่อบอกว่าระบบกำลังรอให้คนในวงวางนิ้วเพิ่มหรือหยุดขยับ การเคลื่อนของเส้นต้องกินเวลา 1.5 วินาทีและเริ่มใหม่เมื่อมี Marker ใหม่เพิ่มเข้ามาระหว่าง Collecting

- ไม่ทำให้ผู้เล่นต้องกดปุ่มใด ๆ
- Marker ที่ยกออกหายไปทันที
- หากมี Contact ใหม่ในช่วง Quiet Period ให้เริ่มช่วงรอ 1.5 วินาทีใหม่ตามกติกา
- ไม่แสดงเปอร์เซ็นต์หรือข้อมูลเชิงสถิติอื่นที่ไม่มีความหมายต่อการเล่น

### 5.2 Countdown — 3 วินาที

เมื่อ Quiet Period ครบโดยยังมี Active Contact อย่างน้อย 2 จุด ให้เปลี่ยน Status Band เป็น:

**“เลือกในอีก”**  
**3 → 2 → 1**

ข้อเสนอด้านภาพ:
- ตัวเลข Chonburi ขนาดใหญ่ประมาณ 56–72 px
- ตัวเลขอยู่ใน Status Band ด้านบน ไม่อยู่กลาง Touch Surface
- เปลี่ยนตัวเลขด้วยการเปลี่ยนสถานะที่สั้นและคม ไม่ใช้การเด้งหรือ Flash เต็มจอ
- Marker ทั้งหมดที่ยัง active คงตำแหน่งและมองเห็นได้ตลอด Countdown
- Contact ใหม่ปรากฏทันทีและเข้าร่วม pool โดย Countdown ไม่เริ่มใหม่
- Contact ที่ถูกยกออกหายจากพื้นที่ทันทีและหมดสิทธิ์ในรอบนั้น

หากเหลือ Active Contact น้อยกว่า 2 จุดในช่วง Countdown ให้คงเวลา Countdown ตามกติกาที่อนุมัติไว้ เมื่อถึงเวลาตัดสิน หากยังเหลือน้อยกว่า 2 จุด จะไม่เลือกผู้ชนะและกลับไปสถานะรอ ไม่เปลี่ยนกติกาให้ยกเลิก Countdown กลางทาง

### 5.3 ช่วงเปลี่ยนผล

เมื่อถึงศูนย์ ให้ระบบ Snapshot Contact ที่ active ณ เวลานั้นเพียงครั้งเดียว เลือกผู้ชนะจาก Snapshot และล็อกผล หาก Contact ถูกเพิ่มหลังเวลานี้ จะไม่เปลี่ยนผลรอบปัจจุบัน

หาก Snapshot มีน้อยกว่า 2 จุด:
- ไม่แสดงผู้ชนะหรือ Task
- กลับสู่สถานะ Waiting/Collecting ตามจำนวน Contact ปัจจุบัน
- แสดงข้อความ **“ยังไม่พอสุ่ม · วางนิ้วเพิ่มอีก”**

---

## 6. หน้าผู้ชนะและ Task ในจอเดียว (Result State)

### 6.1 Marker ที่ถูกเลือก

Marker ผู้ชนะต้องยังอยู่ที่ตำแหน่งเดิมบน Touch Surface ห้ามย้ายมาไว้กลางจอหรือเปลี่ยนเป็น Avatar

ข้อเสนอ Selected Marker:
- วงแหวนชั้นนอกขยายเป็นประมาณ **64–68 CSS px**
- ใช้เส้นคู่ (Double Ring) และขอบ Paper ที่ชัดเจน
- จุดกลางเปลี่ยนเป็นรูป Diamond หรือ Square ขนาดเล็ก เพื่อให้ต่างจาก Active Marker
- มีป้ายสั้น **“ถูกเลือก”** อยู่ใกล้ Marker แต่ต้องไม่บังตำแหน่งสัมผัส
- ลดความเด่นของ Marker อื่นลงได้ แต่ไม่จำเป็นต้องลบออกจากภาพทันที

การถูกเลือกต้องสื่อด้วยรูปทรงและเส้นขอบ ไม่พึ่งสีหรือ Animation เพียงอย่างเดียว

### 6.2 Task Panel

แสดง Task เป็นแผ่น Paper ที่แยกจากพื้น Ink อย่างชัดเจน โดยไม่ทำเป็น Modal หรือเปลี่ยนหน้า

โครงสร้าง:
- Label ขนาดเล็ก: **“ภารกิจของรอบนี้”**
- Task ฉบับเต็ม ใช้ Anuphan ประมาณ 18–20 px, Line Height ราว 1.45–1.55
- ใช้ Text Dark เพื่อความคมชัด
- เส้นขอบหรือ Print Mark สี Brick/Mustard เป็นจุดเน้นเพียงจุดเดียว
- ไม่มีการตัดข้อความแบบ Ellipsis และไม่มีปุ่มขยาย Task แยก

**ตำแหน่งบน Mobile:** ให้ Task Panel อยู่ตรงข้ามกับตำแหน่งผู้ชนะ โดยเลือกยึดด้านบนหรือด้านล่างของ Touch Surface ตามตำแหน่ง Y ของ Marker เพื่อไม่ให้บัง Selected Marker ตัวอย่างเช่น ถ้าผู้ชนะอยู่ด้านล่าง ให้ยึด Panel ด้านบน และกลับกันเมื่อผู้ชนะอยู่ด้านบน การวางจริงต้องคำนวณจากขอบเขต Panel และ Safe Area ไม่ใช่ตัดสินจากจุดกึ่งกลางอย่างเดียว

หาก Task ยาว ให้เพิ่มความสูง Panel และลดช่องว่างตกแต่งรอบข้อความก่อน ห้ามลดขนาดตัวอักษรจนอ่านยากหรือทำให้หน้าจอ Scroll

### 6.3 ปุ่มเล่นรอบใหม่

วางปุ่มหลัก **“เล่นอีกรอบ”** ไว้ในพื้นที่ที่นิ้วโป้งแตะได้ง่าย โดยแยกจาก Task Panel อย่างชัดเจน

- ความสูงเป้าหมายประมาณ 48–52 CSS px
- ใช้ Mustard บน Ink และมี Focus/Pressed State ที่มองเห็นได้
- มีเพียงปุ่มนี้สำหรับไปต่อจาก Result
- เมื่อแตะแล้ว ล้าง Selected Marker, Task และ Marker ทั้งหมด จากนั้นกลับไป Waiting State
- ทุกคนรวมถึงผู้ชนะเดิมสามารถวางนิ้วเข้ารอบใหม่ได้ทันที

---

## 7. Desktop, Mouse และ Keyboard

### 7.1 Desktop Layout

สำหรับ Desktop เสนอ Layout แบบสองพื้นที่:
- **Play Surface:** กว้างประมาณ 70–75% ของพื้นที่เนื้อหา เป็นพื้นเล่นหลักและรองรับ Marker
- **Side Rail:** กว้างประมาณ 300–340 CSS px เป็นพื้นที่สถานะ, คำแนะนำ และ Task เมื่อมีผล
- จำกัดความกว้างรวมของเนื้อหาเพื่อไม่ให้ Touch Surface ยืดเกินสัดส่วน และคงความสมดุลทั้ง 1366×768 กับ 1920×1080

ระหว่าง Waiting/Collecting/Countdown ให้ Side Rail แสดงวิธีเล่นและจำนวน Contact ส่วน Result ให้แทนที่เนื้อหาใน Rail ด้วย Task ฉบับเต็มและปุ่ม “เล่นอีกรอบ” โดยไม่สร้างหน้า Result แยก

### 7.2 Mouse Virtual Marker

คงกติกาที่อนุมัติแล้ว:
- คลิกจุดว่างบน Play Surface เพื่อเพิ่ม Marker
- คลิกภายในรัศมี 32 CSS px จาก Marker อย่างน้อยหนึ่งจุด เพื่อลบ Marker ที่ใกล้ที่สุด
- คลิกไกลกว่า 32 CSS px จากทุกจุด จึงเพิ่ม Marker ใหม่
- ใช้ Quiet Period, Countdown และการตัดสินแบบเดียวกับ Touch
- Mouse Marker จะอยู่จนถูกลบหรือจนกว่ารอบจะล็อกผล

เสนอ Hint ใน Side Rail:

**“คลิกพื้นที่ว่างเพื่อเพิ่มจุด · คลิกใกล้จุดเพื่อลบ”**

ไม่วางปุ่ม Start หรือ Randomize แยกต่างหาก

### 7.3 Keyboard / Assistive Technology

เสนอให้มีพื้นที่ Controls ใน Side Rail:
- ปุ่ม **“เพิ่ม Marker”** ขนาดอย่างน้อย 44×44 CSS px และใช้งานด้วย Enter/Space ได้
- รายการ Marker ที่กำลัง active แสดงลำดับชั่วคราว เพื่อให้ผู้ใช้ทราบว่ากำลังลบจุดใด
- แต่ละรายการมีปุ่มของตัวเองชื่อ **“ลบ Marker [ลำดับ]”** และมีพื้นที่กดไม่น้อยกว่า 44×44 CSS px
- Marker ที่เพิ่มด้วย Keyboard วางในตำแหน่งที่เห็นชัดบน Play Surface โดยใช้การจัดตำแหน่งแบบกระจายเป็นวง/เกลียว ไม่ใช่ช่องประจำตัวผู้เล่น
- การเพิ่มหรือลบ Marker ด้วย Keyboard ไม่เริ่มสุ่มและไม่ข้าม Timing State Machine
- รายการ Marker เลื่อนภายใน Side Rail ได้หากจำเป็น แต่ Game Shell ทั้งหน้าต้องไม่ Scroll

บน Mobile ให้คงการเล่นด้วยการแตะหน้าจอเป็นหลัก ไม่แสดงรายการ Controls ที่รบกวนพื้นที่วางนิ้ว เว้นแต่การทดสอบ Accessibility จะพบว่าจำเป็นต้องเพิ่มทางเลือกอื่น

---

## 8. Home Cover และ Game Icon

### 8.1 Finger Picker Cover Artwork

เพิ่ม Artwork ใหม่ใน `GameCoverArtwork` โดยให้รองรับทั้ง Home Game Cards และ Hero Carousel ตามระบบเดิม

แนวคิดภาพ:
- ใช้พื้นที่พิมพ์รูปทรงไม่สมมาตรเล็กน้อย
- มี Contact Marks ขนาดต่างกัน 3–4 จุด วางกระจายแบบเป็นธรรมชาติ
- มีหนึ่งจุดที่ถูกเลือกด้วยวงแหวนคู่และสัญลักษณ์กลางที่ต่างจากจุดอื่น
- ใช้ Ink, Paper, Paper Deep, Mustard, Brick และ Olive
- ใช้เส้นพิมพ์/Registration ticks เพื่อเชื่อมกับภาพ Finger Picker บนหน้าเล่น

Artwork ต้องสื่อถึง “การเลือกหนึ่งจุดจากหลายจุดสัมผัส” ไม่ใช่การสแกนลายนิ้วมือ ไม่ใช้มือจริง ไม่ใช้ Fingerprint spiral และไม่ใช้วงกลมแบ่ง Segment แบบ Spin Wheel

ขนาด ViewBox ให้ทำงานร่วมกับกรอบ Artwork เดิมได้ แต่สัดส่วนภาพจริงควรปรับได้ตามพื้นที่ Hero โดยไม่ทำให้จุดที่ถูกเลือกเล็กจนหายไป

### 8.2 Game Icon และ Home Copy

เพิ่ม Inline SVG Icon เฉพาะ Finger Picker ในระบบ Icon เดิม ไม่ใช้ Unicode symbol

Copy ที่เสนอสำหรับ Registry:
- Game name: **Finger Picker**
- Eyebrow: **“เลือกคนด้วยปลายนิ้ว”**
- Description: **“วางนิ้วพร้อมกัน แล้วลุ้นว่าใครจะได้ภารกิจ”**

สองบรรทัดนี้ยังเป็น Copy Proposal ต้องผ่าน Owner Review ก่อนใช้จริง

### 8.3 ขอบเขตการแก้ Home

เพิ่มเฉพาะ Registry entry, Artwork variant และ Icon สำหรับเกมใหม่เท่านั้น ต้องไม่เปลี่ยน:
- Hero headline **“พร้อมยัง วงนี้ใครจะซวย?”**
- Hero copy alignment, CTA, slide width, autoplay/pause, loop/recenter และ Reduced Motion behavior
- Home grid layout และ Artwork ของ King's Cup / Spin Wheel
- รูปแบบ Header/Footer หรือ Global Design Tokens

Desktop Hero horizontal-scroll ที่บันทึกไว้ยังคงเป็น **OPEN / DEFERRED** ไม่ถือว่าแก้แล้วหรือผ่าน UAT และไม่อยู่ในขอบเขตการแก้ของ Phase 5

---

## 9. Microcopy Proposal

| สถานะ / จุดใช้งาน | ข้อความเสนอ |
|---|---|
| Waiting — ข้อความหลัก | จิ้มพร้อมกัน แล้วกดค้างไว้ |
| Waiting — ข้อความรอง | คนละหนึ่งนิ้ว — ใครถูกเลือก เตรียมรับภารกิจ |
| มี Contact 1 จุด | รับแล้ว 1 จุด · เพิ่มอีกอย่างน้อย 1 จุด |
| Collecting | รับนิ้วแล้ว {จำนวน} จุด |
| Quiet Period | รออีกนิด… |
| Countdown | เลือกในอีก / 3 / 2 / 1 |
| Countdown จบแต่ Contact ไม่พอ | ยังไม่พอสุ่ม · วางนิ้วเพิ่มอีก |
| Selected Marker | ถูกเลือก |
| Task Panel | ภารกิจของรอบนี้ |
| Replay | เล่นอีกรอบ |
| Desktop Mouse Hint | คลิกพื้นที่ว่างเพื่อเพิ่มจุด · คลิกใกล้จุดเพื่อลบ |
| Keyboard Add | เพิ่ม Marker |
| Keyboard Remove | ลบ Marker [ลำดับ] |

ข้อความทั้งหมดนอกเหนือจากชื่อเกมและ Product Behavior ที่ยืนยันแล้ว ยังเป็นข้อเสนอสำหรับพิสูจน์บนหน้าจอจริง โดยเฉพาะความยาวของคำไทยและการ wrap ของ Task ที่ยาวที่สุด

---

## 10. Motion, Accessibility และ Resilience

### 10.1 Motion

- Marker ใหม่แสดงด้วยการปรากฏแบบสั้น ๆ ไม่ทำ Pulse ต่อเนื่องขณะผู้เล่นกดค้าง
- Marker ที่ถูกยกออกหายไปทันที เพื่อให้สถานะ Eligibility ตรงกับข้อมูลจริง
- Progress ของ Quiet Period เคลื่อนอย่างสม่ำเสมอ 1.5 วินาที
- Countdown เปลี่ยนตัวเลขเป็นจังหวะชัดเจน โดยไม่บดบัง Marker
- Result ใช้การขยายวงแหวน Selected Marker เพียงครั้งเดียว ไม่ใช้การหมุนหรือสุ่มทางภาพ
- เมื่อเปิด `prefers-reduced-motion` ให้ลด/ตัด Transition และแสดงสถานะใหม่ทันที โดยใช้ผลสุ่มชุดเดิม

### 10.2 Accessibility

- Controls ทั้งหมดมี Focus และ Pressed State ที่ชัดเจน
- Controls ใช้พื้นที่กดอย่างน้อย 44×44 CSS px ตาม Design System ของ 1Z
- ประกาศผ่าน Accessible Status เฉพาะเหตุการณ์สำคัญ เช่น เริ่ม Countdown, ผลการเลือก และ Task
- ไม่ประกาศทุก Pointer Movement และไม่ย้าย Focus อัตโนมัติเมื่อสถานะเปลี่ยน
- Countdown ให้เห็นชัดด้วยภาพ แต่ไม่จำเป็นต้องอ่านเลขทุกวินาทีผ่าน Screen Reader
- Selected Marker มีทั้งรูปทรงและเส้นขอบ ไม่ใช้สีเป็นสัญญาณเพียงอย่างเดียว
- Task ต้องอ่านได้ครบและไม่ถูกตัดข้อความ

WCAG 2.2 กำหนดเกณฑ์ขั้นต่ำ Target Size (Minimum) ที่ 24×24 CSS px โดยมีข้อยกเว้นในบางกรณี; 1Z คงเป้าหมาย 44×44 CSS px ตาม Design System ที่เข้มงวดกว่า เกณฑ์ขั้นต่ำดังกล่าวไม่ได้แทนที่การตรวจความเหมาะสมบน iPhone จริง ([W3C WCAG 2.2 — Target Size](https://www.w3.org/TR/WCAG22/#target-size-minimum)).

### 10.3 Input / Browser Resilience

- ใช้ Pointer Events เพื่อรองรับรูปแบบ Input ร่วมกัน และจัดการ Contact แยกตาม Pointer ID
- ล้าง Contact ที่ pointerup, pointercancel และ lostpointercapture
- ใช้ `touch-action: none` เฉพาะบน Play Surface เท่านั้น ไม่ปิด Native Scroll/Zoom ของทั้งเอกสารหรือ Controls รอบนอก
- ใช้ Pointer Capture เมื่อทดสอบยืนยันแล้วว่าทำงานได้กับ Multi-touch บน iPhone Safari และ Installed PWA เท่านั้น
- เมื่อ App ถูกซ่อนหรือออกจากหน้าเกม ให้ยกเลิกรอบที่ยังไม่จบและล้าง Contact ชั่วคราวตาม Technical Specification
- ไม่เก็บพิกัด Pointer ID, ผู้ชนะ หรือประวัติ Contact ไว้ใน Local Storage
- หาก Browser/Device ไม่ส่ง Multi-touch ตามที่ต้องใช้ ให้แจ้งข้อจำกัดอย่างตรงไปตรงมา ไม่สร้าง Marker ปลอม

Pointer Events เป็นมาตรฐานสำหรับ Input จาก Mouse, Pen และ Touch รวมถึงอุปกรณ์ที่รองรับ Multi-touch; มาตรฐานระบุ Event lifecycle สำหรับการสิ้นสุดและการยกเลิก Contact ด้วย ([W3C Pointer Events Level 3](https://www.w3.org/TR/pointerevents3/)). `touch-action` ควบคุมว่าพื้นที่ใดให้ Browser จัดการ Panning/Zooming จึงเสนอให้จำกัดการใช้ไว้ที่ Play Surface แทนการปิดทั้งหน้า ([W3C Pointer Events Level 3 — touch-action](https://www.w3.org/TR/pointerevents3/#the-touch-action-css-property)).

---

## 11. Component-by-Component Anti-AI Design Audit

| Element | ปัญหาที่แก้ | หลักการ / เหตุผล | สิ่งที่ตัดออก |
|---|---|---|---|
| Touch Surface | ให้ทุกคนมีพื้นที่แตะเดียวกัน | Fitts's Law, Recognition over Recall | Player slots, grid, Start button |
| Active Marker | ยืนยันตำแหน่ง Contact จริง | Feedback, Spatial consistency | Avatar, ชื่อ, เลขผู้เล่น |
| Status Band | บอกจำนวน Contact และสถานะปัจจุบัน | Visibility of System Status | Metrics, progress dashboard |
| Quiet Progress | บอกเวลารอ 1.5 วินาที | Temporal feedback | Countdown ซ้อนหลายจุด |
| Countdown Numeral | สื่อว่าใกล้ตัดสิน | Clear hierarchy, Chonburi display | Full-screen flash, spin effect |
| Selected Marker | บอกตำแหน่งผู้ชนะชัดเจน | Shape + outline + label | ใช้สีอย่างเดียว |
| Task Panel | อ่าน Task ครบในหน้าเดียว | Contrast, Recognition | Modal, ellipsis, card stack |
| Replay | เริ่มรอบใหม่ได้ทันที | One primary next action | ปุ่ม Start/Reset ซ้ำซ้อน |
| Keyboard Rail | เปิดทางใช้งานโดยไม่ใช้ Mouse | Operability, visible focus | Hidden shortcut, unlabeled controls |
| Home Cover | ระบุเกม Finger Picker ได้ตั้งแต่ภาพ | Bespoke 1Z motif | Fingerprint stock, roulette/wheel motif |

Audit นี้เป็นเกณฑ์ออกแบบเบื้องต้น ไม่ใช่ผล Design Audit หลังการ Render; ต้องตรวจทุกหน้าจอและทุกสถานะอีกครั้งกับ iPhone 17 Pro Max และ Desktop จริงก่อนส่งมอบ

---

## 12. Owner Approval Record — 2026-12-19

Owner approved all detailed UX/UI decisions in this proposal on 2026-12-19. Product Behavior remains unchanged. The approved design decisions are:

1. **Active Marker — Approved:** วงแหวน 48×48 px, จุดกลาง 10–12 px และ Registration Ticks รอบวงแหวน
2. **Selected Marker — Approved:** วงแหวนคู่ 64–68 px, สัญลักษณ์กลางรูป Diamond และ Label “ถูกเลือก”
3. **Mobile Result Layout — Approved:** วาง Task Panel ในพื้นที่ตรงข้ามกับ Marker ผู้ชนะ โดยคำนวณจากกรอบ Panel และ Safe Area เพื่อไม่ให้บังตำแหน่งจริง
4. **Desktop Layout — Approved:** ใช้ Play Surface + Side Rail โดยวางปุ่ม “เพิ่ม Marker” และรายการ “ลบ Marker [ลำดับ]” ใน Side Rail
5. **Keyboard Marker Placement — Approved:** วาง Virtual Marker แบบกระจายตามลำดับในรูปวง/เกลียว โดยไม่ใช้ Player Slots
6. **Home Cover/Icon — Approved:** ใช้ Contact Marks หลายจุดและ Selected Mark หนึ่งจุดเป็น SVG Artwork variant ร่วมกันระหว่าง Hero และ Game Cards พร้อม Inline SVG icon เฉพาะเกม
7. **Thai Microcopy — Approved:** ใช้ข้อความที่เสนอใน Section 9 เป็นชุด Copy สำหรับการพัฒนา
8. **Task Panel Typography — Approved:** ใช้ Anuphan 18–20 px และแสดง Task ฉบับเต็มโดยไม่ตัดข้อความ


---

## 13. Approval Gate และขั้นตอนถัดไป

**Detailed UX/UI approval: PASSED on 2026-12-19. Baseline Quality Gate: PASSED on 2026-12-19** by owner-run local verification at `fix/phase-4-baseline-quality-gate` HEAD `24ffc31f32aa32444a98cf5bef3551c19abe029f`. The verified checks are Biome format, lint, TypeScript typecheck, unit tests, production build, `git diff --check`, and PWA artifacts. Full command results and limitations are recorded in `IMPLEMENTATION-PLAN.md`.

The implementation branch `feature/phase-5-finger-picker-implementation` has been created from the verified remediation HEAD above. That parent retains the selected Phase 4 Home implementation, includes the latest Phase 4 UAT documentation, and carries only the approved baseline source corrections in `HeroGameCarousel.tsx` and `App.test.tsx`. The six approved Phase 5 planning documents are now present on the implementation branch. Do not use the Phase 3-only planning base and do not alter the Phase 4 feature branch or `main`.

During implementation:
1. Preserve the approved Product Behavior and detailed UX/UI decisions.
2. Implement only the approved Finger Picker scope.
3. Run the Design System / Anti-AI Design Audit on every rendered screen and component; the pre-implementation proposal audit is not a substitute.
4. Complete automated regression and Owner UAT on iPhone 17 Pro Max, installed PWA, and Desktop.

The Desktop Hero horizontal-scroll issue remains OPEN / DEFERRED and is not part of Phase 5. The detailed UX/UI approval and baseline PASS do not authorize merge, release, or deployment. Those require separate explicit owner approval.


## 14. References

- 1Z Repository: `docs/design/MASTER-DESIGN-RULES.md`
- 1Z Repository: `docs/design/DESIGN-SYSTEM.md`
- 1Z Repository: `docs/design/ANTI-AI-DESIGN-GUIDELINES.md`
- 1Z Repository: `docs/phase-5/PRODUCT-REQUIREMENTS.md`
- 1Z Repository: `docs/phase-5/TECHNICAL-SPECIFICATION.md`
- 1Z Repository: `docs/phase-5/DESIGN-DIRECTION.md`
- [W3C Pointer Events Level 3](https://www.w3.org/TR/pointerevents3/)
- [W3C WCAG 2.2 — Target Size (Minimum)](https://www.w3.org/TR/WCAG22/#target-size-minimum)
- [Apple Human Interface Guidelines](https://developer.apple.com/design/human-interface-guidelines/)
