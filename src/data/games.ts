export type GameId = "kings-cup" | "spin-wheel";

export type GameDefinition = {
  id: GameId;
  title: string;
  eyebrow: string;
  description: string;
  symbol: string;
  accent: "mustard" | "brick";
  shellNote: string;
};

export const games: GameDefinition[] = [
  {
    id: "kings-cup",
    title: "King's Cup",
    eyebrow: "เกมไพ่ในตำนาน",
    description: "เปิดไพ่ทีละใบ แล้วมาดูกันว่าใครจะโดนกฎวงนี้",
    symbol: "♛",
    accent: "mustard",
    shellNote: "โต๊ะไพ่พร้อมแล้ว — ระบบเปิดไพ่และกติกาจะมาใน Phase 2"
  },
  {
    id: "spin-wheel",
    title: "Spin Wheel",
    eyebrow: "วงล้อชี้ชะตา",
    description: "หมุนวงล้อหนึ่งที แล้วลุ้นไปพร้อมกันทั้งวง",
    symbol: "↻",
    accent: "brick",
    shellNote: "วงล้อพร้อมแล้ว — ระบบหมุนและชุดคำสั่งจะมาใน Phase 3"
  }
];

export function getGameById(id: string): GameDefinition | undefined {
  return games.find((game) => game.id === id);
}
