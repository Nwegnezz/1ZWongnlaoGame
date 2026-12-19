import type { GameCoverKind } from "../data/games";

type GameCoverArtworkProps = {
  kind: GameCoverKind;
};

export function GameCoverArtwork({ kind }: GameCoverArtworkProps) {
  if (kind === "playing-card") {
    return (
      <svg
        aria-hidden="true"
        className="game-card-cover game-card-cover--playing-card"
        focusable="false"
        viewBox="0 0 168 176"
      >
        <g transform="rotate(-8 84 88)">
          <rect
            className="game-cover__card-shadow"
            x="31"
            y="17"
            width="108"
            height="146"
            rx="10"
          />
          <rect
            className="game-cover__card-face"
            x="23"
            y="9"
            width="108"
            height="146"
            rx="10"
          />
          <rect
            className="game-cover__card-frame"
            x="31"
            y="17"
            width="92"
            height="130"
            rx="6"
          />
          <text className="game-cover__card-corner" x="40" y="39">
            K
          </text>
          <path
            className="game-cover__crown"
            d="M48 94 42 62 63 78 75 47 88 78 109 62 103 94Z"
          />
          <path className="game-cover__crown-base" d="M48 101H103M54 107H97" />
          <circle className="game-cover__crown-jewel" cx="75" cy="47" r="4" />
          <circle className="game-cover__crown-jewel" cx="42" cy="62" r="3.2" />
          <circle className="game-cover__crown-jewel" cx="109" cy="62" r="3.2" />
          <path className="game-cover__card-detail" d="M41 47H54M96 47H109" />
          <text
            className="game-cover__card-corner game-cover__card-corner--reverse"
            x="112"
            y="132"
          >
            K
          </text>
        </g>
      </svg>
    );
  }

  if (kind === "finger-picker") {
    return (
      <svg
        aria-hidden="true"
        className="game-card-cover game-card-cover--finger-picker"
        focusable="false"
        viewBox="0 0 168 176"
      >
        <g transform="rotate(-7 84 88)">
          <rect
            className="game-cover__finger-picker-paper"
            x="25"
            y="18"
            width="118"
            height="140"
            rx="7"
          />
          <rect
            className="game-cover__finger-picker-frame"
            x="33"
            y="26"
            width="102"
            height="124"
            rx="4"
          />
          <circle className="game-cover__finger-picker-ring" cx="61" cy="58" r="12" />
          <circle className="game-cover__finger-picker-dot" cx="61" cy="58" r="4.5" />
          <path className="game-cover__finger-picker-ticks" d="M61 41v5M61 70v5M44 58h5M73 58h5" />
          <circle className="game-cover__finger-picker-ring" cx="109" cy="51" r="9" />
          <circle
            className="game-cover__finger-picker-dot game-cover__finger-picker-dot--paper"
            cx="109"
            cy="51"
            r="3.5"
          />
          <path
            className="game-cover__finger-picker-ticks"
            d="M109 37v4M109 61v4M95 51h4M119 51h4"
          />
          <circle className="game-cover__finger-picker-ring" cx="51" cy="116" r="8" />
          <circle
            className="game-cover__finger-picker-dot game-cover__finger-picker-dot--brick"
            cx="51"
            cy="116"
            r="3"
          />
          <path
            className="game-cover__finger-picker-ticks"
            d="M51 103v4M51 125v4M38 116h4M60 116h4"
          />
          <circle className="game-cover__finger-picker-selected" cx="103" cy="111" r="22" />
          <circle className="game-cover__finger-picker-selected-inner" cx="103" cy="111" r="15" />
          <path className="game-cover__finger-picker-diamond" d="m103 103 8 8-8 8-8-8 8-8Z" />
          <path
            className="game-cover__finger-picker-registration"
            d="M25 34h-6M31 18v-6M143 34h6M137 18v-6M25 142h-6M31 158v6M143 142h6M137 158v6"
          />
        </g>
      </svg>
    );
  }

  return (
    <svg
      aria-hidden="true"
      className="game-card-cover game-card-cover--spinning-wheel"
      focusable="false"
      viewBox="0 0 168 176"
    >
      <g transform="rotate(-22.5 84 97)">
        <path
          className="game-cover__segment game-cover__segment--mustard"
          d="M84 97 84 33A64 64 0 0 1 129.25 51.75Z"
        />
        <path
          className="game-cover__segment game-cover__segment--paper"
          d="M84 97 129.25 51.75A64 64 0 0 1 148 97Z"
        />
        <path
          className="game-cover__segment game-cover__segment--olive"
          d="M84 97 148 97A64 64 0 0 1 129.25 142.25Z"
        />
        <path
          className="game-cover__segment game-cover__segment--paper-deep"
          d="M84 97 129.25 142.25A64 64 0 0 1 84 161Z"
        />
        <path
          className="game-cover__segment game-cover__segment--mustard"
          d="M84 97 84 161A64 64 0 0 1 38.75 142.25Z"
        />
        <path
          className="game-cover__segment game-cover__segment--paper"
          d="M84 97 38.75 142.25A64 64 0 0 1 20 97Z"
        />
        <path
          className="game-cover__segment game-cover__segment--olive"
          d="M84 97 20 97A64 64 0 0 1 38.75 51.75Z"
        />
        <path
          className="game-cover__segment game-cover__segment--paper-deep"
          d="M84 97 38.75 51.75A64 64 0 0 1 84 33Z"
        />
        <circle className="game-cover__wheel-rim" cx="84" cy="97" r="64" />
        <circle className="game-cover__wheel-track" cx="84" cy="97" r="56" />
      </g>
      <path className="game-cover__pointer" d="M84 42 69 12H99Z" />
      <circle className="game-cover__hub" cx="84" cy="97" r="18" />
      <circle className="game-cover__hub-center" cx="84" cy="97" r="7" />
    </svg>
  );
}
