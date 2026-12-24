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
  | "settings"
  | "music"
  | "folder"
  | "list"
  | "heart"
  | "chevron-up"
  | "chevron-down"
  | "trash"
  | "video"
  | "play"
  | "pause"
  | "pause-circle"
  | "skip-back"
  | "skip-forward"
  | "shuffle"
  | "repeat"
  | "repeat-one"
  | "eye-off"
  | "sliders"
  | "list-music"
  | "trash-2"
  | "x"
  | "layers"
  | "volume-1";

type IconProps = SVGProps<SVGSVGElement> & {
  name: IconName;
  size?: number;
};

export function Icon({ name, size = 24, className, ...props }: IconProps) {
  let artwork: ReactNode;

  switch (name) {
    case "music":
      artwork = <path d="M9 18V5l11-2v13M9 18a3 2.5 0 1 1-3-2.5A3 2.5 0 0 1 9 18Zm11-2a3 2.5 0 1 1-3-2.5A3 2.5 0 0 1 20 16Z" />;
      break;
    case "folder":
      artwork = <path d="M3 6.5h7l2 2h9v10H3v-12Z" />;
      break;
    case "list":
      artwork = <><path d="M9 6h11M9 12h11M9 18h11" /><path d="M4 6h.01M4 12h.01M4 18h.01" /></>;
      break;
    case "heart":
      artwork = <path d="M20.8 8.7c0 5.1-8.8 11-8.8 11s-8.8-5.9-8.8-11A4.7 4.7 0 0 1 12 6.2a4.7 4.7 0 0 1 8.8 2.5Z" />;
      break;
    case "chevron-up":
      artwork = <path d="m6 14 6-6 6 6" />;
      break;
    case "chevron-down":
      artwork = <path d="m6 10 6 6 6-6" />;
      break;
    case "trash":
      artwork = <><path d="M4 7h16M10 11v6M14 11v6M6.5 7l1 13h9l1-13M9 7V4h6v3" /></>;
      break;
    case "video":
      artwork = <><rect x="3" y="5" width="13" height="14" rx="2" /><path d="m16 10 5-3v10l-5-3" /></>;
      break;
    case "play":
      artwork = <path d="m8 5 11 7-11 7V5Z" fill="currentColor" stroke="none" />;
      break;
    case "pause":
      artwork = <><rect x="6" y="4" width="4" height="16" rx="1" fill="currentColor" stroke="none" /><rect x="14" y="4" width="4" height="16" rx="1" fill="currentColor" stroke="none" /></>;
      break;
    case "pause-circle":
      artwork = <><circle cx="12" cy="12" r="9" /><path d="M9.5 8.5v7M14.5 8.5v7" /></>;
      break;
    case "skip-back":
      artwork = <><path d="M5 5v14" /><path d="m19 5-10 7 10 7V5Z" /></>;
      break;
    case "skip-forward":
      artwork = <><path d="M19 5v14" /><path d="m5 5 10 7-10 7V5Z" /></>;
      break;
    case "shuffle":
      artwork = <><path d="m18 14 3 3-3 3" /><path d="m18 4 3 3-3 3" /><path d="M3 7h2c5 0 7 10 12 10h4" /><path d="M3 17h2c2.3 0 3.6-2.5 5.1-5" /><path d="M14 7h3c1.5 0 2.8.8 4 2" /></>;
      break;
    case "repeat":
      artwork = <><path d="m17 2 4 4-4 4" /><path d="M3 11V9a3 3 0 0 1 3-3h15" /><path d="m7 22-4-4 4-4" /><path d="M21 13v2a3 3 0 0 1-3 3H3" /></>;
      break;
    case "repeat-one":
      artwork = <><path d="m17 2 4 4-4 4" /><path d="M3 11V9a3 3 0 0 1 3-3h15" /><path d="m7 22-4-4 4-4" /><path d="M21 13v2a3 3 0 0 1-3 3H3" /><path d="M11 10h2v5" /></>;
      break;
    case "eye-off":
      artwork = <><path d="m3 3 18 18" /><path d="M10.6 10.6a2 2 0 0 0 2.8 2.8" /><path d="M9.9 5.2A10.8 10.8 0 0 1 12 5c5.5 0 9 7 9 7a17 17 0 0 1-3 3.7" /><path d="M6.2 6.2C3.9 7.8 3 12 3 12s3.5 7 9 7a9.7 9.7 0 0 0 3.1-.5" /></>;
      break;
    case "sliders":
      artwork = <><path d="M4 6h16M4 12h16M4 18h16" /><circle cx="8" cy="6" r="2" fill="var(--ink)" /><circle cx="15" cy="12" r="2" fill="var(--ink)" /><circle cx="10" cy="18" r="2" fill="var(--ink)" /></>;
      break;
    case "list-music":
      artwork = <><path d="M4 6h10M4 12h10M4 18h6" /><path d="M18 5v10.5a2.5 2.5 0 1 1-2-2.45V7l6-1.5v8a2.5 2.5 0 1 1-2-2.45V5" /></>;
      break;
    case "trash-2":
      artwork = <><path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14M10 10v6M14 10v6" /></>;
      break;
    case "x":
      artwork = <path d="m18 6-12 12M6 6l12 12" />;
      break;
    case "layers":
      artwork = <><path d="m12 3 9 5-9 5-9-5 9-5Z" /><path d="m3 12 9 5 9-5M3 16l9 5 9-5" /></>;
      break;
    case "volume-1":
      artwork = <><path d="M3.5 9v6h4l5 4V5l-5 4h-4Z" /><path d="M16 9a4.5 4.5 0 0 1 0 6" /></>;
      break;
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
