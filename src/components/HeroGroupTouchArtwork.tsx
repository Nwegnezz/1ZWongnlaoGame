export function HeroGroupTouchArtwork() {
  return (
    <svg
      aria-hidden="true"
      className="hero-group-art"
      focusable="false"
      viewBox="0 0 420 300"
    >
      <circle className="hero-group-ring" cx="210" cy="150" r="136" />
      <circle className="hero-group-ring-dot" cx="210" cy="14" r="4" />
      <circle className="hero-group-ring-dot" cx="346" cy="150" r="4" />
      <circle className="hero-group-ring-dot" cx="210" cy="286" r="4" />
      <circle className="hero-group-ring-dot" cx="74" cy="150" r="4" />

      <g aria-hidden="true">
        <path className="hero-arm-outline" d="M210 0 C210 13 210 25 210 43" />
        <path className="hero-arm-fill hero-arm-fill--mustard" d="M210 0 C210 13 210 25 210 43" />
        <path className="hero-arm-outline" d="M210 300 C210 287 210 275 210 257" />
        <path className="hero-arm-fill hero-arm-fill--brick" d="M210 300 C210 287 210 275 210 257" />
        <path className="hero-arm-outline" d="M0 150 C48 150 88 150 140 150" />
        <path className="hero-arm-fill hero-arm-fill--olive" d="M0 150 C48 150 88 150 140 150" />
        <path className="hero-arm-outline" d="M420 150 C372 150 332 150 280 150" />
        <path className="hero-arm-fill hero-arm-fill--paper" d="M420 150 C372 150 332 150 280 150" />

        <path className="hero-arm-cuff" d="M190 29H230 M190 33H230" />
        <path className="hero-arm-cuff" d="M190 267H230 M190 271H230" />
        <path className="hero-arm-cuff" d="M34 130V170 M38 130V170" />
        <path className="hero-arm-cuff" d="M382 130V170 M386 130V170" />
      </g>

      <ellipse className="hero-phone-shadow" cx="216" cy="155" rx="78" ry="120" />
      <rect className="hero-phone-body" x="138" y="36" width="144" height="228" rx="24" />
      <rect className="hero-phone-screen" x="146" y="45" width="128" height="210" rx="17" />
      <rect className="hero-phone-speaker" x="192" y="55" width="36" height="4" rx="2" />
      <circle className="hero-phone-camera" cx="239" cy="57" r="3" />

      <circle className="hero-touch-ripple" cx="210" cy="150" r="29" />
      <circle className="hero-touch-ripple hero-touch-ripple--inner" cx="210" cy="150" r="17" />

      <g>
        <path className="hero-touch-finger-outline" d="M210 55 C210 78 210 111 210 139" />
        <path className="hero-touch-finger hero-touch-finger--mustard" d="M210 55 C210 78 210 111 210 139" />
        <circle className="hero-fingertip hero-fingertip--mustard" cx="210" cy="139" r="9" />

        <path className="hero-touch-finger-outline" d="M274 150 C255 150 237 150 221 150" />
        <path className="hero-touch-finger hero-touch-finger--brick" d="M274 150 C255 150 237 150 221 150" />
        <circle className="hero-fingertip hero-fingertip--brick" cx="221" cy="150" r="9" />

        <path className="hero-touch-finger-outline" d="M210 245 C210 222 210 189 210 161" />
        <path className="hero-touch-finger hero-touch-finger--olive" d="M210 245 C210 222 210 189 210 161" />
        <circle className="hero-fingertip hero-fingertip--olive" cx="210" cy="161" r="9" />

        <path className="hero-touch-finger-outline" d="M146 150 C165 150 183 150 199 150" />
        <path className="hero-touch-finger hero-touch-finger--paper" d="M146 150 C165 150 183 150 199 150" />
        <circle className="hero-fingertip hero-fingertip--paper" cx="199" cy="150" r="9" />
      </g>

      <circle className="hero-touch-center" cx="210" cy="150" r="4" />
    </svg>
  );
}
