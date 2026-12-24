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
          <rect className="game-cover__card-face" x="23" y="9" width="108" height="146" rx="10" />
          <rect className="game-cover__card-frame" x="31" y="17" width="92" height="130" rx="6" />
          <text className="game-cover__card-corner" x="40" y="39">
            K
          </text>
          <path className="game-cover__crown" d="M48 94 42 62 63 78 75 47 88 78 109 62 103 94Z" />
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
        <g transform="rotate(-6 84 88)">
          <rect
            className="game-cover__finger-picker-shadow"
            x="25"
            y="16"
            width="126"
            height="150"
            rx="8"
          />
          <rect
            className="game-cover__finger-picker-paper"
            x="20"
            y="10"
            width="126"
            height="150"
            rx="8"
          />
          <rect
            className="game-cover__finger-picker-frame"
            x="28"
            y="18"
            width="110"
            height="134"
            rx="4"
          />
          <rect
            className="game-cover__finger-picker-plate"
            x="32"
            y="23"
            width="102"
            height="124"
            rx="4"
          />
          <path
            className="game-cover__finger-picker-connections"
            d="M53 52 108 111M111 50 108 111M51 116 108 111"
          />
          <circle
            className="game-cover__finger-picker-contact game-cover__finger-picker-contact--olive"
            cx="53"
            cy="52"
            r="8"
          />
          <circle className="game-cover__finger-picker-contact-dot" cx="53" cy="52" r="3" />
          <circle
            className="game-cover__finger-picker-contact game-cover__finger-picker-contact--mustard"
            cx="111"
            cy="50"
            r="8"
          />
          <circle
            className="game-cover__finger-picker-contact-dot game-cover__finger-picker-contact-dot--ink"
            cx="111"
            cy="50"
            r="3"
          />
          <circle
            className="game-cover__finger-picker-contact game-cover__finger-picker-contact--brick"
            cx="51"
            cy="116"
            r="8"
          />
          <circle
            className="game-cover__finger-picker-contact-dot game-cover__finger-picker-contact-dot--paper"
            cx="51"
            cy="116"
            r="3"
          />
          <circle className="game-cover__finger-picker-selected" cx="108" cy="111" r="20" />
          <circle className="game-cover__finger-picker-selected-inner" cx="108" cy="111" r="13" />
          <path
            className="game-cover__finger-picker-diamond"
            d="m108 101 10 10-10 10-10-10 10-10Z"
          />
          <path
            className="game-cover__finger-picker-selected-ticks"
            d="M108 84v7M108 131v7M81 111h7M128 111h7"
          />
          <path
            className="game-cover__finger-picker-registration"
            d="M20 34h-7M28 18v-7M146 34h7M138 18v-7M20 138h-7M28 152v7M146 138h7M138 152v7"
          />
        </g>
      </svg>
    );
  }

  if (kind === "dice-trio") {
    return (
      <svg
        aria-hidden="true"
        className="game-card-cover game-card-cover--dice-trio"
        focusable="false"
        viewBox="0 0 168 176"
      >
        <circle className="game-cover__dice-plate" cx="84" cy="92" r="66" />
        <circle className="game-cover__dice-ring" cx="84" cy="92" r="56" />
        <g transform="rotate(-14 54 70)">
          <rect className="game-cover__die-shadow" x="30" y="48" width="52" height="52" rx="10" />
          <rect className="game-cover__die-body" x="26" y="43" width="52" height="52" rx="10" />
          <circle className="game-cover__die-pip--brick" cx="52" cy="69" r="6.5" />
        </g>
        <g transform="rotate(11 114 68)">
          <rect className="game-cover__die-shadow" x="92" y="46" width="50" height="50" rx="10" />
          <rect
            className="game-cover__die-body game-cover__die-body--mustard"
            x="88"
            y="41"
            width="50"
            height="50"
            rx="10"
          />
          <circle className="game-cover__die-pip" cx="101" cy="54" r="4.2" />
          <circle className="game-cover__die-pip" cx="125" cy="54" r="4.2" />
          <circle className="game-cover__die-pip" cx="101" cy="78" r="4.2" />
          <circle className="game-cover__die-pip" cx="125" cy="78" r="4.2" />
        </g>
        <g transform="rotate(-4 84 126)">
          <rect className="game-cover__die-shadow" x="60" y="102" width="54" height="54" rx="11" />
          <rect className="game-cover__die-body" x="56" y="97" width="54" height="54" rx="11" />
          <circle className="game-cover__die-pip" cx="69" cy="110" r="4.2" />
          <circle className="game-cover__die-pip" cx="97" cy="110" r="4.2" />
          <circle className="game-cover__die-pip" cx="83" cy="124" r="4.2" />
          <circle className="game-cover__die-pip" cx="69" cy="138" r="4.2" />
          <circle className="game-cover__die-pip" cx="97" cy="138" r="4.2" />
        </g>
      </svg>
    );
  }

  if (kind === "croc-jaw") {
    return (
      <svg
        aria-hidden="true"
        className="game-card-cover game-card-cover--croc-jaw"
        focusable="false"
        viewBox="0 0 168 176"
      >
        <g transform="rotate(-6 84 90)">
          <rect
            className="game-cover__croc-shadow"
            x="18"
            y="42"
            width="136"
            height="106"
            rx="22"
          />
          <path className="game-cover__croc-head" d="M16 74C18 40 44 26 84 26s66 14 68 48Z" />
          <circle className="game-cover__croc-eye-bg" cx="56" cy="48" r="10" />
          <circle className="game-cover__croc-pupil" cx="58" cy="48" r="4.5" />
          <circle className="game-cover__croc-eye-bg" cx="112" cy="48" r="10" />
          <circle className="game-cover__croc-pupil" cx="110" cy="48" r="4.5" />
          <rect className="game-cover__croc-mouth" x="18" y="72" width="132" height="54" rx="10" />
          <rect className="game-cover__croc-tooth" x="28" y="74" width="19" height="18" rx="4" />
          <rect className="game-cover__croc-tooth" x="53" y="74" width="19" height="18" rx="4" />
          <rect
            className="game-cover__croc-tooth game-cover__croc-tooth--mustard"
            x="78"
            y="74"
            width="19"
            height="18"
            rx="4"
          />
          <rect className="game-cover__croc-tooth" x="103" y="74" width="19" height="18" rx="4" />
          <rect className="game-cover__croc-tooth" x="128" y="74" width="14" height="18" rx="4" />
          <rect className="game-cover__croc-tooth" x="28" y="106" width="19" height="18" rx="4" />
          <rect className="game-cover__croc-tooth" x="53" y="106" width="19" height="18" rx="4" />
          <rect className="game-cover__croc-tooth" x="78" y="106" width="19" height="18" rx="4" />
          <rect className="game-cover__croc-tooth" x="103" y="106" width="19" height="18" rx="4" />
          <rect className="game-cover__croc-tooth" x="128" y="106" width="14" height="18" rx="4" />
          <path
            className="game-cover__croc-head"
            d="M16 124h136v4c0 16-14 26-34 26H50c-20 0-34-10-34-26Z"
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
