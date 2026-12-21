import { useCallback, useEffect, useRef, useState } from "react";

export type ShakePermissionStatus = "idle" | "granted" | "denied" | "unsupported";

type DeviceMotionEventWithPermission = typeof DeviceMotionEvent & {
  requestPermission?: () => Promise<"granted" | "denied">;
};

type UseShakeToRollOptions = {
  onShake: () => void;
  enabled: boolean;
  threshold?: number;
  cooldownMs?: number;
};

export function useShakeToRoll({
  onShake,
  enabled,
  threshold = 18,
  cooldownMs = 1200,
}: UseShakeToRollOptions) {
  const [status, setStatus] = useState<ShakePermissionStatus>(() => {
    if (typeof window === "undefined" || !("DeviceMotionEvent" in window)) {
      return "unsupported";
    }
    return "idle";
  });

  const onShakeRef = useRef(onShake);
  onShakeRef.current = onShake;

  const lastShakeAtRef = useRef(0);
  const lastSampleRef = useRef<{ x: number; y: number; z: number } | null>(null);

  const enableShake = useCallback(async () => {
    if (typeof window === "undefined" || !("DeviceMotionEvent" in window)) {
      setStatus("unsupported");
      return;
    }

    const motionConstructor = window.DeviceMotionEvent as DeviceMotionEventWithPermission;
    if (typeof motionConstructor.requestPermission === "function") {
      try {
        const result = await motionConstructor.requestPermission();
        setStatus(result === "granted" ? "granted" : "denied");
      } catch {
        setStatus("denied");
      }
      return;
    }

    setStatus("granted");
  }, []);

  const disableShake = useCallback(() => {
    lastSampleRef.current = null;
    setStatus((current) => (current === "granted" ? "idle" : current));
  }, []);

  useEffect(() => {
    if (!enabled || status !== "granted") {
      return;
    }

    const handleMotion = (event: DeviceMotionEvent) => {
      const accel = event.accelerationIncludingGravity ?? event.acceleration;
      if (!accel || accel.x === null || accel.y === null || accel.z === null) {
        return;
      }

      const previous = lastSampleRef.current;
      lastSampleRef.current = { x: accel.x, y: accel.y, z: accel.z };

      if (!previous) {
        return;
      }

      const delta =
        Math.abs(accel.x - previous.x) +
        Math.abs(accel.y - previous.y) +
        Math.abs(accel.z - previous.z);

      const now = Date.now();
      if (delta >= threshold && now - lastShakeAtRef.current >= cooldownMs) {
        lastShakeAtRef.current = now;
        onShakeRef.current();
      }
    };

    window.addEventListener("devicemotion", handleMotion);
    return () => window.removeEventListener("devicemotion", handleMotion);
  }, [cooldownMs, enabled, status, threshold]);

  return {
    shakeStatus: status,
    enableShake,
    disableShake,
  };
}
