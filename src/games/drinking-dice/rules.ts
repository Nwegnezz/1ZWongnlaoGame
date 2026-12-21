import type { DieValue, RollClassification } from "./model";

export type DiceRuleContent = {
  badge: string;
  title: string;
  description: string;
  tone: "mustard" | "brick" | "olive" | "paper";
};

export const TRIPLE_RULES: Record<DieValue, DiceRuleContent> = {
  1: {
    badge: "ตองเอี่ยว 1-1-1",
    title: "ซวยรับจบ",
    description: "คนทอยดื่มเพรียว 2 อึก หรือตามที่วงตกลงกันไว้",
    tone: "brick",
  },
  2: {
    badge: "ตองสอง 2-2-2",
    title: "เจ้าภาพแจก",
    description: "คนทอยเลือกเพื่อน 2 คนดื่มคนละ 1 อึก",
    tone: "mustard",
  },
  3: {
    badge: "ตองสาม 3-3-3",
    title: "สามัคคี",
    description: "คนทอย คนซ้าย และคนขวา ยกแก้วพร้อมกันคนละ 1 อึก",
    tone: "mustard",
  },
  4: {
    badge: "ตองสี่ 4-4-4",
    title: "สี่ทิศรับเคราะห์",
    description: "คนซ้าย คนขวา และคนตรงข้าม ดื่มคนละ 1 อึก",
    tone: "brick",
  },
  5: {
    badge: "ตองห้า 5-5-5",
    title: "สั่งทั้งวง",
    description: "ชนแก้ว! ทุกคนในวงดื่มพร้อมกันคนละ 1 อึก",
    tone: "brick",
  },
  6: {
    badge: "ตองหก 6-6-6",
    title: "ราชาไฮโล",
    description: "คนทอยแจก 3 อึกให้ใครก็ได้ จะให้คนเดียวหรือแบ่งก็ได้",
    tone: "mustard",
  },
};

export const PAIR_RULES: Record<DieValue, DiceRuleContent> = {
  1: {
    badge: "คู่ 1",
    title: "เจ็บตัวนิด",
    description: "คนทอยดื่มเอง 1 อึก",
    tone: "brick",
  },
  2: {
    badge: "คู่ 2",
    title: "คู่หูชนแก้ว",
    description: "เลือกเพื่อน 1 คนมาดื่มคู่กันคนละ 1 อึก",
    tone: "mustard",
  },
  3: {
    badge: "คู่ 3",
    title: "เลี้ยวซ้าย",
    description: "คนนั่งซ้ายมือของคนทอยดื่ม 1 อึก",
    tone: "olive",
  },
  4: {
    badge: "คู่ 4",
    title: "เลี้ยวขวา",
    description: "คนนั่งขวามือของคนทอยดื่ม 1 อึก",
    tone: "olive",
  },
  5: {
    badge: "คู่ 5",
    title: "สั่งเพื่อน",
    description: "ชี้ใครก็ได้ 1 คนในวงให้ดื่ม 1 อึก",
    tone: "mustard",
  },
  6: {
    badge: "คู่ 6",
    title: "รอดหวุดหวิด",
    description: "ไม่มีใครต้องดื่ม ส่งต่อมือถือให้คนถัดไปเลย",
    tone: "paper",
  },
};

export const ELEVEN_HILO_RULE: DiceRuleContent = {
  badge: "11 ไฮโล",
  title: "ทั้งวงมีเฮ!",
  description: "เลขเด็ดประจำโต๊ะ! ทุกคนในวงยกแก้วดื่มพร้อมกันคนละ 1 อึก",
  tone: "brick",
};

export const LOW_RULES: Record<number, DiceRuleContent> = {
  6: {
    badge: "ต่ำ · 6 แต้ม",
    title: "สายล่างโดนก่อน",
    description: "คนทอยจิบเบา ๆ 1 อึก",
    tone: "brick",
  },
  7: {
    badge: "ต่ำ · 7 แต้ม",
    title: "เลขอาถรรพ์",
    description: "คนนั่งซ้ายมือของคนทอยดื่ม 1 อึก",
    tone: "mustard",
  },
  8: {
    badge: "ต่ำ · 8 แต้ม",
    title: "ฝั่งตรงข้าม",
    description: "คนนั่งตรงข้ามกับคนทอยดื่ม 1 อึก",
    tone: "olive",
  },
  9: {
    badge: "ต่ำ · 9 แต้ม",
    title: "หนีบข้าง",
    description: "คนที่นั่งติดกัน 2 ข้าง (ซ้าย+ขวา) ดื่มคนละ 1 อึก",
    tone: "mustard",
  },
  10: {
    badge: "ต่ำ · 10 แต้ม",
    title: "ทางผ่าน",
    description: "รอดตัว! ไม่ต้องดื่ม ส่งตาถัดไปได้เลย",
    tone: "paper",
  },
};

export const HIGH_RULES: Record<number, DiceRuleContent> = {
  12: {
    badge: "สูง · 12 แต้ม",
    title: "ขวาจัดให้",
    description: "คนนั่งขวามือของคนทอยดื่ม 1 อึก",
    tone: "olive",
  },
  13: {
    badge: "สูง · 13 แต้ม",
    title: "ดวงแข็งก็รอด",
    description: "คนทอยดื่มเอง 1 อึก",
    tone: "brick",
  },
  14: {
    badge: "สูง · 14 แต้ม",
    title: "ชี้หน้าสั่ง",
    description: "คนทอยเลือกเพื่อน 1 คนให้ดื่ม 1 อึก",
    tone: "mustard",
  },
  15: {
    badge: "สูง · 15 แต้ม",
    title: "ยกทั้งวง",
    description: "ทุกคนในวงชนแก้วแล้วดื่มคนละ 1 อึก",
    tone: "brick",
  },
};

export function getRuleForRoll(classification: RollClassification): DiceRuleContent {
  if (classification.category === "triple" && classification.matchedValue) {
    return TRIPLE_RULES[classification.matchedValue];
  }

  if (classification.category === "eleven-hilo") {
    return ELEVEN_HILO_RULE;
  }

  if (classification.category === "pair" && classification.matchedValue) {
    return PAIR_RULES[classification.matchedValue];
  }

  if (classification.category === "low") {
    return (
      LOW_RULES[classification.total] ?? {
        badge: `ต่ำ · ${classification.total} แต้ม`,
        title: "สายต่ำรับไป",
        description: "คนทอยดื่ม 1 อึก",
        tone: "olive",
      }
    );
  }

  return (
    HIGH_RULES[classification.total] ?? {
      badge: `สูง · ${classification.total} แต้ม`,
      title: "สายสูงแจกได้",
      description: "เลือกเพื่อน 1 คนดื่ม 1 อึก",
      tone: "mustard",
    }
  );
}
