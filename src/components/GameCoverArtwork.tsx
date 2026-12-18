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
