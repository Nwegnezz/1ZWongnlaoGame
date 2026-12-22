import type { CSSProperties } from "react";
import type { DieValue } from "./model";

type DiceCubeProps = {
  value: DieValue;
  rollCount: number;
  isRolling: boolean;
  index: number;
  rollDurationMs: number;
  highlighted?: boolean;
};

const FACE_ROTATIONS: Record<DieValue, { x: number; y: number }> = {
  1: { x: 0, y: 0 },
  2: { x: 0, y: -90 },
  3: { x: -90, y: 0 },
  4: { x: 90, y: 0 },
  5: { x: 0, y: 90 },
  6: { x: 0, y: 180 },
};

const PIP_POSITIONS: Record<DieValue, Array<[number, number]>> = {
  1: [[50, 50]],
  2: [
    [28, 28],
    [72, 72],
  ],
  3: [
    [28, 28],
    [50, 50],
    [72, 72],
  ],
  4: [
    [28, 28],
    [72, 28],
    [28, 72],
    [72, 72],
  ],
  5: [
    [28, 28],
    [72, 28],
    [50, 50],
    [28, 72],
    [72, 72],
  ],
  6: [
    [28, 25],
    [72, 25],
    [28, 50],
    [72, 50],
    [28, 75],
    [72, 75],
  ],
};

function DieFace({ value, className }: { value: DieValue; className: string }) {
  const pips = PIP_POSITIONS[value];
  const isRedPip = value === 1 || value === 4;

  return (
    <div className={`die-face ${className}`} aria-hidden="true">
      <svg viewBox="0 0 100 100" className="die-face-svg" aria-hidden="true" focusable="false">
        {pips.map(([cx, cy]) => (
          <circle
            key={`${value}-${cx}-${cy}`}
            cx={cx}
            cy={cy}
            r={value === 1 ? 14 : 10.5}
            className={`die-pip${isRedPip ? " die-pip--brick" : ""}`}
          />
        ))}
      </svg>
    </div>
  );
}

export function DiceCube({
  value,
  rollCount,
  isRolling,
  index,
  rollDurationMs,
  highlighted = false,
}: DiceCubeProps) {
  const target = FACE_ROTATIONS[value];
  const spinTurnsX = rollCount * (index === 1 ? 3 : 2) * 360;
  const spinTurnsY = rollCount * (index === 2 ? 3 : 2) * 360;
  const staggerMs = index * 80;
  const durationMs = Math.max(0, rollDurationMs - staggerMs);

  const cubeStyle = {
    transform: `rotateX(${target.x + spinTurnsX}deg) rotateY(${target.y + spinTurnsY}deg)`,
    transitionDuration: rollCount === 0 ? "0ms" : `${durationMs}ms`,
    transitionDelay: rollCount === 0 ? "0ms" : ``${staggerMs}ms``,
  } as CSSProperties;

  const wrapperStyle = {
    "--die-bounce-duration": `${durationMs}ms`,
    "--die-delay": `${staggerMs}ms`,
  } as CSSProperties;

  return (
    <div
      className={`die-scene${isRolling ? " is-rolling" : ""}${highlighted ? " is-highlighted" : ""}`}
      style={wrapperStyle}
      aria-hidden="true"
    >
      <div className="die-shadow" />
      <div className="die-cube" style={cubeStyle}>
        <DieFace value={1} className="die-face--front" />
        <DieFace value={6} className="die-face--back" />
        <DieFace value={2} className="die-face--right" />
        <DieFace value={5} className="die-face--left" />
        <DieFace value={3} className="die-face--top" />
        <DieFace value={4} className="die-face--bottom" />
      </div>
    </div>
  );
}
