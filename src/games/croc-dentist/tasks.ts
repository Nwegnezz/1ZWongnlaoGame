export const CROC_SNAP_PENALTIES = [
  {
    title: "โดนงับเต็มเขี้ยว!",
    description: "คนกดดื่มเพรียว 1 อึก (หรือหมดแก้วตามที่วงตกลง)",
  },
  {
    title: "จระเข้หิวดึก!",
    description: "คนกดดื่ม 2 อึกติด หรือจะลากคนซ้ายไปดื่มด้วยกันก็ได้",
  },
  {
    title: "มือสั่นเกินต้าน!",
    description: "คนกดยกแก้ว 1 อึก แล้วห้ามพูด 1 รอบ",
  },
  {
    title: "เคราะห์ซ้ำกรรมซัด!",
    description: "คนกดดื่ม 1 อึก พร้อมชนแก้วกับคนนั่งตรงข้าม",
  },
  {
    title: "ปากงับโชคดี!",
    description: "คนกดดื่มครึ่งหนึ่ง แล้วส่งต่อให้คนถัดไปเริ่มรอบใหม่",
  },
  {
    title: "งับนี้ไม่มีรอด!",
    description: "คนกดเลือกเพื่อน 1 คนมาเป็นเหยื่อร่วมกันดื่มคนละ 1 อึก",
  },
] as const;

export type CrocSnapPenalty = (typeof CROC_SNAP_PENALTIES)[number];

export function pickSnapPenalty(random: () => number = Math.random): CrocSnapPenalty {
  const sample = random();
  const clamped = Math.min(Math.max(Number.isFinite(sample) ? sample : 0, 0), 0.999999999);
  const index = Math.floor(clamped * CROC_SNAP_PENALTIES.length);
  return CROC_SNAP_PENALTIES[index];
}
