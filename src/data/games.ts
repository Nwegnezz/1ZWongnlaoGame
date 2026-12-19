import type { IconName } from "../components/Icon";

export type GameId = "kings-cup" | "spin-wheel" | "finger-picker";
export type GameCoverKind = "playing-card" | "spinning-wheel" | "finger-picker";

export type GameDefinition = {
  id: GameId;
  title: string;
  eyebrow: string;
  description: string;
  icon: IconName;
  cover: GameCoverKind;
  accent: "mustard" | "brick" | "ink";
  cardSurface?: "mustard" | "brick" | "ink" | "paper";
  shellNote: string;
};

export const games: GameDefinition[] = [
  {
    id: "kings-cup",
    title: "King's Cup",
    eyebrow: "เกมไพ่ในตำนาน",
    description: "เปิดไพ่ทีละใบ แล้วมาดูกันว่าใครจะโดนกฎวงนี้",
    icon: "crown",
    cover: "playing-card",
    accent: "mustard",
    shellNote: "โต๊ะไพ่พร้อมแล้ว — ระบบเปิดไพ่และกติกาจะมาใน Phase 2",
  },
  {
    id: "spin-wheel",
    title: "Spin Wheel",
    eyebrow: "วงล้อชี้ชะตา",
    description: "หมุนวงล้อหนึ่งที แล้วลุ้นไปพร้อมกันทั้งวง",
    icon: "rotate",
    cover: "spinning-wheel",
    accent: "brick",
    shellNote: "วงล้อพร้อมแล้ว — ระบบหมุนและชุดคำสั่งจะมาใน Phase 3",
  },
  {
    id: "finger-picker",
    title: "Finger Picker",
    eyebrow: "เลือกคนด้วยปลายนิ้ว",
    description: "วางนิ้วพร้อมกัน แล้วลุ้นว่าใครจะได้ภารกิจ",
    icon: "finger-picker",
    cover: "finger-picker",
    accent: "ink",
    cardSurface: "paper",
    shellNote: "วางนิ้วพร้อมกัน แล้วให้ 1Z เลือกผู้ได้ภารกิจ",
  },
];

export function getGameById(id: string): GameDefinition | undefined {
  return games.find((game) => game.id === id);
}
