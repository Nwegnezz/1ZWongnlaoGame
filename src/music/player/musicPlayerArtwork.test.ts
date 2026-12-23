import { describe, expect, it } from "vitest";
import { findArtworkCropBounds } from "./musicPlayerArtwork";

function createRgba(width: number, height: number, alpha = 0): Uint8ClampedArray {
  const pixels = new Uint8ClampedArray(width * height * 4);
  for (let index = 0; index < width * height; index += 1) {
    pixels[index * 4] = 255;
    pixels[index * 4 + 1] = 255;
    pixels[index * 4 + 2] = 255;
    pixels[index * 4 + 3] = alpha;
  }
  return pixels;
}

function setAlpha(
  pixels: Uint8ClampedArray,
  width: number,
  x: number,
  y: number,
  alpha: number,
): void {
  pixels[(y * width + x) * 4 + 3] = alpha;
}

describe("music player artwork crop bounds", () => {
  it("finds a centered 16:9 artwork area inside a transparent square canvas", () => {
    const width = 8;
    const height = 8;
    const pixels = createRgba(width, height);

    for (let y = 2; y <= 5; y += 1) {
      for (let x = 0; x < width; x += 1) {
        setAlpha(pixels, width, x, y, 255);
      }
    }

    expect(findArtworkCropBounds(width, height, pixels)).toEqual({
      x: 0,
      y: 2,
      width: 8,
      height: 4,
    });
  });

  it("keeps an already opaque square artwork unchanged", () => {
    const pixels = createRgba(4, 4, 255);

    expect(findArtworkCropBounds(4, 4, pixels)).toEqual({
      x: 0,
      y: 0,
      width: 4,
      height: 4,
    });
  });

  it("ignores anti-aliased pixels at or below the alpha threshold", () => {
    const pixels = createRgba(5, 5);
    setAlpha(pixels, 5, 0, 0, 16);
    setAlpha(pixels, 5, 1, 1, 17);
    setAlpha(pixels, 5, 3, 3, 255);

    expect(findArtworkCropBounds(5, 5, pixels)).toEqual({
      x: 1,
      y: 1,
      width: 3,
      height: 3,
    });
  });

  it("returns null for a fully transparent image", () => {
    expect(findArtworkCropBounds(3, 2, createRgba(3, 2))).toBeNull();
  });

  it("rejects invalid dimensions and incomplete pixel buffers", () => {
    expect(() => findArtworkCropBounds(0, 2, new Uint8ClampedArray())).toThrow(RangeError);
    expect(() => findArtworkCropBounds(2, 2, new Uint8ClampedArray(4))).toThrow(RangeError);
  });
});
