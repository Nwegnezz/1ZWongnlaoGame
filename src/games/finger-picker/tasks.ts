import { selectUniformIndex } from "./model";

export const FINGER_PICKER_TASKS = [
  "ดวงกุดจัด! ยกแก้วตัวเองดื่มรวดเดียวครึ่งแก้วแบบเงียบๆ ห้ามมีใครชนแก้วด้วย",
  "ซวยรับจบ! ดื่มให้หมดแก้วเดี๋ยวนี้ (ถ้าเหลือน้อยกว่าครึ่งแก้ว ให้เติมก่อนแล้วค่อยหมดแก้ว)",
  "โดนเข้าเป้าเต็มๆ รับโทษด้วยการดื่มเพียว 1 ช็อต",
  "ถือว่าฟาดเคราะห์ ดื่มรวดเดียว 3 ช็อตติดต่อกัน ห้ามวางแก้วระหว่างทาง",
  "นิ้วพาซวย! ให้คนทางซ้ายเป็นคนรินเครื่องดื่มใส่แก้วคุณ 1 แก้ว แล้วดื่มให้หมดในครั้งเดียว",
  "ซวยซ้ำซ้อน! เติมเครื่องดื่มเพิ่มลงแก้วตัวเองให้เข้มกว่าเดิม 1 ระดับ แล้วดื่มทันทีครึ่งแก้ว",
  "รับจบ ดื่มรวดเดียว 2 ช็อตภายในเวลา 5 วินาที ให้เพื่อนช่วยกันนับถอยหลัง",
  "รับบทตัวตึงประจำโต๊ะ ยืนขึ้นแล้วดื่มรวดเดียว 1 แก้วเต็มโชว์ความแข็งแกร่ง",
  "ซวยแบบไม่มีข้ออ้าง ดื่ม 2 ช็อตโดยใช้มือข้างที่ไม่ถนัดถือแก้ว",
  "ดวงตกประจำรอบ! ดื่มครึ่งแก้ว แล้วต้องยิ้มค้างไว้ 10 วินาที (หุบยิ้มก่อนดื่มเพิ่มอีก 1 ช็อต)",
  "ซวยแบบคลาสสิก ดื่มรวดเดียวครึ่งแก้ว แล้วห้ามกินกับแกล้มจนกว่าจะผ่านไป 1 รอบ",
  "โดนจังๆ! ดื่ม 3 ช็อตโดยห้ามใช้มือจับแก้ว (ให้เพื่อนป้อน หรือก้มลงดูดจากหลอด)",
] as const;

export type FingerPickerTask = (typeof FINGER_PICKER_TASKS)[number];

export function selectFingerPickerTaskIndex(random: () => number = Math.random): number {
  return selectUniformIndex(FINGER_PICKER_TASKS.length, random);
}

export function getFingerPickerTask(index: number): string {
  if (!Number.isInteger(index) || index < 0 || index >= FINGER_PICKER_TASKS.length) {
    throw new RangeError("Finger Picker task index is outside the approved task bank.");
  }

  return FINGER_PICKER_TASKS[index];
}
