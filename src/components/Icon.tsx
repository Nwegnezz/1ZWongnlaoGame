import type { ReactNode, SVGProps } from "react";

export type IconName =
  | "crown"
  | "rotate"
  | "arrow-down-right"
  | "arrow-up-right"
  | "arrow-left"
  | "sparkle"
  | "twinkle"
  | "plus"
  | "finger-picker"
  | "dice"
  | "croc"
  | "volume"
  | "volume-off"
  | "vibrate"
  | "settings";

type IconProps = SVGProps<SVGSVGElement> & {
  name: IconName;
  size?: number;
};

export function Icon({ name, size = 24, className, ...props }: IconProps) {
  let artwork: ReactNode;

  switch (name) {
    case "settings":
      artwork = (
        <>
          <path d="M10 3.25h4l.58 2.1c.52.16 1.02.38 1.46.65l2-.65 2 3.46-1.48 1.48a6.3 6.3 0 0 1 0 1.42l1.48 1.48-2 3.46-2-.65c-.44.27-.94.49-1.46.65l-.58 2.1h-4l-.58-2.1a6.3 6.3 0 0 1-1.46-.65l-2 .65-2-3.46 1.48-1.48a6.3 6.3 0 0 1 0-1.42L3.96 8.81l2-3.46 2 .65c.44-.27.94-.49 1.46-.65l.58-2.1Z" />
          <circle cx="12" cy="11" r="2.6" />
        </>
      );
      break;
    case "crown":
      artwork = (
        <>
          <path d="m3.5 7.5 4.25 4.1L12 4l4.25 7.6L20.5 7.5l-2.1 10H5.6l-2.1-10Z" />
          <path d="M5.8 20h12.4" />
        </>
      );
      break;
    case "rotate":
      artwork = (
        <>
          <path d="M20 11a8 8 0 0 0-14.9-3L3 11" />
          <path d="M3 5v6h6" />
          <path d="M4 13a8 8 0 0 0 14.9 3L21 13" />
          <path d="M21 19v-6h-6" />
        </>
      );
      break;
    case "arrow-down-right":
      artwork = <path d="M5 5 19 19M8 19h11V8" />;
      break;
    case "arrow-up-right":
      artwork = <path d="M5 19 19 5M8 5h11v11" />;
      break;
    case "arrow-left":
      artwork = <path d="M19 12H5m7-7-7 7 7 7" />;
      break;
    case "sparkle":
      artwork = (
        <>
          <path d="M12 2.5v19M2.5 12h19M5.3 5.3l13.4 13.4M18.7 5.3 5.3 18.7" />
          <circle cx="12" cy="12" r="2.1" />
        </>
      );
      break;
    case "twinkle":
      artwork = (
        <path d="m12 2.8 2.35 6.85L21.2 12l-6.85 2.35L12 21.2l-2.35-6.85L2.8 12l6.85-2.35L12 2.8Z" />
      );
      break;
    case "plus":
      artwork = <path d="M12 5v14M5 12h14" />;
      break;
    case "finger-picker":
      artwork = (
        <>
          <circle cx="6" cy="7" r="2.1" />
          <circle cx="17.5" cy="5.8" r="1.7" />
          <circle cx="6.5" cy="17.5" r="1.7" />
          <circle cx="18" cy="16.5" r="4.3" />
          <circle cx="18" cy="16.5" r="2.8" />
          <path d="m18 14.8 1.7 1.7-1.7 1.7-1.7-1.7 1.7-1.7Z" />
        </>
      );
      break;
    case "dice":
      artwork = (
        <>
          <rect x="3.5" y="3.5" width="17" height="17" rx="3.2" />
          <circle cx="8.5" cy="8.5" r="1.15" fill="currentColor" stroke="none" />
          <circle cx="15.5" cy="8.5" r="1.15" fill="currentColor" stroke="none" />
          <circle cx="12" cy="12" r="1.15" fill="currentColor" stroke="none" />
          <circle cx="8.5" cy="15.5" r="1.15" fill="currentColor" stroke="none" />
          <circle cx="15.5" cy="15.5" r="1.15" fill="currentColor" stroke="none" />
        </>
      );
      break;
    case "volume":
      artwork = (
        <>
          <path d="M3.5 9v6h4l5 4V5l-5 4h-4Z" />
          <path d="M16 9a4.5 4.5 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11" />
        </>
      );
      break;
    case "volume-off":
      artwork = (
        <>
          <path d="M3.5 9v6h4l5 4V5l-5 4h-4Z" />
          <path d="m16 9 5 6m0-6-5 6" />
        </>
      );
      break;
    case "vibrate":
      artwork = (
        <>
          <rect x="7" y="3" width="10" height="18" rx="2" />
          <path d="M3.5 8v8M20.5 8v8M4.5 5.5v2M19.5 5.5v2M4.5 16.5v2M19.5 16.5v2" />
          <path d="M11 17h2" />
        </>
      );
      break;
    case "croc":
      artwork = (
        <>
          <path d="M3 10c1-4 4.2-6 9-6s8 2 9 6" />
          <path d="M3 14c1 4 4.2 6 9 6s8-2 9-6" />
          <path d="M6.5 10v2.5M10 10v3M14 10v3M17.5 10v2.5" />
          <circle cx="9.2" cy="7.2" r="0.9" fill="currentColor" stroke="none" />
          <circle cx="14.8" cy="7.2" r="0.9" fill="currentColor" stroke="none" />
        </>
      );
      break;
  }

  return (
    <svg
      aria-hidden="true"
      focusable="false"
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      {artwork}
    </svg>
  );
}
