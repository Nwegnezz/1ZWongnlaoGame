import { describe, expect, it } from "vitest";
import type { FingerContact } from "./model";
import {
  findNearestContactWithinRadius,
  getKeyboardMarkerPosition,
  normalizePointerPosition,
} from "./pointerInput";

const contacts: FingerContact[] = [
  { id: "near", x: 0.5, y: 0.5, source: "mouse" },
  { id: "far", x: 0.8, y: 0.8, source: "mouse" },
];

describe("Finger Picker pointer coordinate adapter", () => {
  it("normalizes a point relative to the play surface bounds", () => {
    expect(
      normalizePointerPosition(150, 250, {
        left: 100,
        top: 150,
        width: 200,
        height: 200,
      }),
    ).toEqual({ x: 0.25, y: 0.5 });
  });

  it("keeps marker centers 34 CSS pixels inside the visible play surface", () => {
    expect(
      normalizePointerPosition(450, 50, {
        left: 100,
        top: 100,
        width: 200,
        height: 200,
      }),
    ).toEqual({ x: 0.83, y: 0.17 });
  });

  it("returns null for invalid coordinates or a zero-sized surface", () => {
    expect(
      normalizePointerPosition(Number.NaN, 10, {
        left: 0,
        top: 0,
        width: 100,
        height: 100,
      }),
    ).toBeNull();

    expect(
      normalizePointerPosition(10, 10, {
        left: 0,
        top: 0,
        width: 0,
        height: 100,
      }),
    ).toBeNull();
  });
});

describe("Finger Picker desktop marker removal geometry", () => {
  const point = { x: 0.5, y: 0.5 };
  const surface = { width: 400, height: 300 };

  it("removes a marker at the exact 32 CSS-pixel boundary", () => {
    const boundaryContact: FingerContact = {
      id: "boundary",
      x: 0.5 + 32 / surface.width,
      y: 0.5,
      source: "mouse",
    };

    expect(
      findNearestContactWithinRadius([boundaryContact], point, surface, 32),
    ).toBe("boundary");
  });

  it("does not remove a marker beyond the 32 CSS-pixel boundary", () => {
    const outsideContact: FingerContact = {
      id: "outside",
      x: 0.5 + 32.01 / surface.width,
      y: 0.5,
      source: "mouse",
    };

    expect(
      findNearestContactWithinRadius([outsideContact], point, surface, 32),
    ).toBeNull();
  });

  it("removes the nearest eligible marker when more than one is within range", () => {
    const candidates: FingerContact[] = [
      { id: "farther", x: 0.5 + 20 / surface.width, y: 0.5, source: "mouse" },
      { id: "nearest", x: 0.5 + 8 / surface.width, y: 0.5, source: "mouse" },
    ];

    expect(findNearestContactWithinRadius(candidates, point, surface)).toBe("nearest");
  });

  it("uses CSS-pixel dimensions on both axes", () => {
    const verticalContact: FingerContact = {
      id: "vertical",
      x: 0.5,
      y: 0.5 + 31 / surface.height,
      source: "mouse",
    };

    expect(findNearestContactWithinRadius([verticalContact], point, surface)).toBe("vertical");
  });

  it("returns no marker for invalid surface dimensions or radius", () => {
    expect(
      findNearestContactWithinRadius(contacts, point, { width: 0, height: 300 }),
    ).toBeNull();

    expect(
      findNearestContactWithinRadius(contacts, point, surface, -1),
    ).toBeNull();
  });
});

describe("Finger Picker keyboard marker positions", () => {
  it("creates deterministic, distinguishable positions in a normalized surface", () => {
    const positions = Array.from({ length: 12 }, (_, index) =>
      getKeyboardMarkerPosition(index, { width: 400, height: 300 }),
    );

    expect(new Set(positions.map(({ x, y }) => `${x.toFixed(6)},${y.toFixed(6)}`)).size).toBe(12);

    for (const point of positions) {
      expect(point.x).toBeGreaterThanOrEqual(34 / 400);
      expect(point.x).toBeLessThanOrEqual(1 - 34 / 400);
      expect(point.y).toBeGreaterThanOrEqual(34 / 300);
      expect(point.y).toBeLessThanOrEqual(1 - 34 / 300);
    }
  });

  it("does not impose a fixed keyboard marker count", () => {
    expect(
      getKeyboardMarkerPosition(10_000, { width: 400, height: 300 }),
    ).toMatchObject({
      x: expect.any(Number),
      y: expect.any(Number),
    });
  });

  it("rejects invalid keyboard marker indexes", () => {
    expect(() => getKeyboardMarkerPosition(-1, { width: 400, height: 300 })).toThrow(RangeError);
    expect(() => getKeyboardMarkerPosition(1.5, { width: 400, height: 300 })).toThrow(RangeError);
  });
});
