export type ArtworkCropBounds = {
  x: number;
  y: number;
  width: number;
  height: number;
};

export type ArtworkDisplayAsset = {
  url: string;
  sourceWidth: number;
  sourceHeight: number;
  cropped: boolean;
  cropBounds: ArtworkCropBounds | null;
};

const ARTWORK_ALPHA_THRESHOLD = 16;
const MAX_ANALYSIS_DIMENSION = 512;

export function findArtworkCropBounds(
  width: number,
  height: number,
  rgbaPixels: ArrayLike<number>,
  alphaThreshold = ARTWORK_ALPHA_THRESHOLD,
): ArtworkCropBounds | null {
  if (!Number.isInteger(width) || !Number.isInteger(height) || width <= 0 || height <= 0) {
    throw new RangeError("Artwork dimensions must be positive integers.");
  }

  if (rgbaPixels.length < width * height * 4) {
    throw new RangeError("Artwork pixel data is incomplete.");
  }

  let minX = width;
  let minY = height;
  let maxX = -1;
  let maxY = -1;

  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const alpha = rgbaPixels[(y * width + x) * 4 + 3];
      if (alpha > alphaThreshold) {
        minX = Math.min(minX, x);
        minY = Math.min(minY, y);
        maxX = Math.max(maxX, x);
        maxY = Math.max(maxY, y);
      }
    }
  }

  if (maxX < minX || maxY < minY) return null;

  return {
    x: minX,
    y: minY,
    width: maxX - minX + 1,
    height: maxY - minY + 1,
  };
}

function loadArtworkImage(sourceUrl: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.decoding = "async";
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("ไม่สามารถอ่านภาพปกเพลงได้"));
    image.src = sourceUrl;

    if (image.complete && image.naturalWidth > 0 && image.naturalHeight > 0) {
      resolve(image);
    }
  });
}

function canvasToPngBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) {
        resolve(blob);
      } else {
        reject(new Error("ไม่สามารถสร้างภาพปกสำหรับแสดงผลได้"));
      }
    }, "image/png");
  });
}

/**
 * Create a display-only crop around visible pixels in embedded artwork.
 * The original artwork Blob and the IndexedDB record are never modified.
 * If browser canvas processing is unavailable, return the original image URL.
 */
export async function createArtworkDisplayAsset(artwork: Blob): Promise<ArtworkDisplayAsset> {
  const sourceUrl = URL.createObjectURL(artwork);
  let sourceWidth = 0;
  let sourceHeight = 0;

  try {
    const image = await loadArtworkImage(sourceUrl);
    sourceWidth = image.naturalWidth;
    sourceHeight = image.naturalHeight;

    const scale = Math.min(
      1,
      MAX_ANALYSIS_DIMENSION / Math.max(sourceWidth, sourceHeight),
    );
    const analysisWidth = Math.max(1, Math.round(sourceWidth * scale));
    const analysisHeight = Math.max(1, Math.round(sourceHeight * scale));
    const analysisCanvas = document.createElement("canvas");
    analysisCanvas.width = analysisWidth;
    analysisCanvas.height = analysisHeight;

    const analysisContext = analysisCanvas.getContext("2d", { willReadFrequently: true });
    if (!analysisContext) throw new Error("2D canvas context unavailable");

    analysisContext.drawImage(image, 0, 0, analysisWidth, analysisHeight);
    const pixels = analysisContext.getImageData(0, 0, analysisWidth, analysisHeight).data;
    const analysisBounds = findArtworkCropBounds(analysisWidth, analysisHeight, pixels);

    if (!analysisBounds) {
      return {
        url: sourceUrl,
        sourceWidth,
        sourceHeight,
        cropped: false,
        cropBounds: null,
      };
    }

    const left = Math.max(0, Math.floor((analysisBounds.x * sourceWidth) / analysisWidth));
    const top = Math.max(0, Math.floor((analysisBounds.y * sourceHeight) / analysisHeight));
    const right = Math.min(
      sourceWidth,
      Math.ceil(((analysisBounds.x + analysisBounds.width) * sourceWidth) / analysisWidth),
    );
    const bottom = Math.min(
      sourceHeight,
      Math.ceil(((analysisBounds.y + analysisBounds.height) * sourceHeight) / analysisHeight),
    );
    const cropBounds = {
      x: left,
      y: top,
      width: Math.max(1, right - left),
      height: Math.max(1, bottom - top),
    };

    const isFullImage =
      cropBounds.x === 0 &&
      cropBounds.y === 0 &&
      cropBounds.width === sourceWidth &&
      cropBounds.height === sourceHeight;

    if (isFullImage) {
      return {
        url: sourceUrl,
        sourceWidth,
        sourceHeight,
        cropped: false,
        cropBounds: null,
      };
    }

    const cropCanvas = document.createElement("canvas");
    cropCanvas.width = cropBounds.width;
    cropCanvas.height = cropBounds.height;
    const cropContext = cropCanvas.getContext("2d");
    if (!cropContext) throw new Error("2D canvas context unavailable");

    cropContext.drawImage(
      image,
      cropBounds.x,
      cropBounds.y,
      cropBounds.width,
      cropBounds.height,
      0,
      0,
      cropBounds.width,
      cropBounds.height,
    );

    const croppedBlob = await canvasToPngBlob(cropCanvas);
    const croppedUrl = URL.createObjectURL(croppedBlob);
    URL.revokeObjectURL(sourceUrl);

    return {
      url: croppedUrl,
      sourceWidth,
      sourceHeight,
      cropped: true,
      cropBounds,
    };
  } catch {
    return {
      url: sourceUrl,
      sourceWidth,
      sourceHeight,
      cropped: false,
      cropBounds: null,
    };
  }
}
