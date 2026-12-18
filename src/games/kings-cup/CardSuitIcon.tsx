import type { ReactNode } from "react";
import type { CardSuit } from "./deck";

type CardSuitIconProps = {
  suit: CardSuit;
  size?: number;
};

export function CardSuitIcon({ suit, size = 24 }: CardSuitIconProps) {
  let shape: ReactNode;

  switch (suit) {
    case "hearts":
      shape = <path d="M12 21S3 15.4 3 9.2C3 6.1 5.1 4 7.8 4c1.8 0 3.3.9 4.2 2.4C12.9 4.9 14.4 4 16.2 4 18.9 4 21 6.1 21 9.2 21 15.4 12 21 12 21Z" />;
      break;
    case "diamonds":
      shape = <path d="M12 2.5 20.5 12 12 21.5 3.5 12 12 2.5Z" />;
      break;
    case "clubs":
      shape = (
        <>
          <path d="M9.8 9.5h4.4l-.7 10h2V22H8.5v-2.5h2l-.7-10Z" />
          <circle cx="12" cy="7" r="4.1" />
          <circle cx="6.8" cy="13" r="4.1" />
          <circle cx="17.2" cy="13" r="4.1" />
        </>
      );
      break;
    case "spades":
      shape = (
        <>
          <path d="M12 2.5C9.5 6.4 3.5 9.2 3.5 14.1a5 5 0 0 0 8.5 3.5 5 5 0 0 0 8.5-3.5c0-4.9-6-7.7-8.5-11.6Z" />
          <path d="m12 16-3.3 5h6.6L12 16Z" />
        </>
      );
      break;
  }

  return (
    <svg
      aria-hidden="true"
      focusable="false"
      className={`card-suit card-suit--${suit}`}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
    >
      {shape}
    </svg>
  );
}
