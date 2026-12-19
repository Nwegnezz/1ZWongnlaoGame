import type { FingerContact } from "./model";

export type NormalizedPoint = {
  x: number;
  y: number;
};

export type SurfaceSize = {
  width: number;
  height: number;
};

export type SurfaceRect = SurfaceSize & {
  left: number;
  top: number;
};

function isFiniteRect(rect: SurfaceRect): boolean {
  return (
    Number.isFinite(rect.left) &&
    Number.isFinite(rect.top) &&
    Number.isFinite(rect.width) &&
    Number.isFinite(rect.height) &&
    rect.width > 0 &&
    rect.height > 0
  );
}

function clampUnit(value: number): number {
  return Math.max(0, Math.min(1, value));
}

/** Convert viewport CSS-pixel coordinates into the play surface's 0–1 space. */
export function normalizePointerPosition(
  clientX: number,
  clientY: number,
  rect: SurfaceRect,
  markerInsetCssPx = 34,
): NormalizedPoint | null {
  if (
    !Number.isFinite(clientX) ||
    !Number.isFinite(clientY) ||
    !isFiniteRect(rect) ||
    !Number.isFinite(markerInsetCssPx) ||
    markerInsetCssPx < 0
  ) {
    return null;
  }

  const insetX = Math.min(markerInsetCssPx, rect.width / 2);
  const insetY = Math.min(markerInsetCssPx, rect.height / 2);
  const clampedX = Math.max(
    rect.left + insetX,
    Math.min(rect.left + rect.width - insetX, clientX),
  );
  const clampedY = Math.max(
    rect.top + insetY,
    Math.min(rect.top + rect.height - insetY, clientY),
  );

  return {
    x: clampUnit((clampedX - rect.left) / rect.width),
    y: clampUnit((clampedY - rect.top) / rect.height),
  };
}

/**
 * Return the nearest marker within the approved CSS-pixel radius.
 * Coordinates are normalized, so horizontal and vertical distances are
 * converted independently using the current rendered surface dimensions.
 */
export function findNearestContactWithinRadius(
  contacts: readonly FingerContact[],
  point: NormalizedPoint,
  surface: SurfaceSize,
  radiusCssPx = 32,
): string | null {
  if (
    !Number.isFinite(point.x) ||
    !Number.isFinite(point.y) ||
    !Number.isFinite(surface.width) ||
    !Number.isFinite(surface.height) ||
    surface.width <= 0 ||
    surface.height <= 0 ||
    !Number.isFinite(radiusCssPx) ||
    radiusCssPx < 0
  ) {
    return null;
  }

  let nearestId: string | null = null;
  let nearestDistance = Number.POSITIVE_INFINITY;

  for (const contact of contacts) {
    const dx = (contact.x - point.x) * surface.width;
    const dy = (contact.y - point.y) * surface.height;
    const distance = Math.hypot(dx, dy);

    if (distance <= radiusCssPx && distance < nearestDistance) {
      nearestDistance = distance;
      nearestId = contact.id;
    }
  }

  return nearestId;
}

/**
 * Generate an ephemeral, deterministic position for keyboard-created markers.
 * A golden-angle spiral spreads points without imposing a fixed marker limit.
 */
export function getKeyboardMarkerPosition(
  index: number,
  surface: SurfaceSize,
  markerInsetCssPx = 34,
): NormalizedPoint {
  if (!Number.isInteger(index) || index < 0) {
    throw new RangeError("Keyboard marker index must be a non-negative integer.");
  }

  if (
    !Number.isFinite(surface.width) ||
    !Number.isFinite(surface.height) ||
    surface.width <= 0 ||
    surface.height <= 0 ||
    !Number.isFinite(markerInsetCssPx) ||
    markerInsetCssPx < 0
  ) {
    throw new RangeError("Keyboard marker positioning requires a valid play surface.");
  }

  const insetX = Math.min(markerInsetCssPx / surface.width, 0.5);
  const insetY = Math.min(markerInsetCssPx / surface.height, 0.5);
  const sequence = index + 1;
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  const radius = Math.min(0.44, 0.12 + 0.045 * Math.sqrt(sequence));
  const angle = sequence * goldenAngle;
  const rawX = 0.5 + Math.cos(angle) * radius;
  const rawY = 0.5 + Math.sin(angle) * radius;

  return {
    x: Math.max(insetX, Math.min(1 - insetX, rawX)),
    y: Math.max(insetY, Math.min(1 - insetY, rawY)),
  };
}
