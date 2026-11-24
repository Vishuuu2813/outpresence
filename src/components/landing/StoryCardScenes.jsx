import { ArrowUpRight, Copy, Star } from "lucide-react";

const SCENE_META = {
  invitation: {
    title: "A ceramic cafe scene of a guest scanning a review stand while a barista welcomes them.",
    className: "lp-story-art--invitation",
  },
  words: {
    title: "A ceramic cafe scene of a guest shaping a review on their phone while the barista works nearby.",
    className: "lp-story-art--words",
  },
  result: {
    title: "A ceramic cafe scene of an owner and barista reviewing a newly arrived review together.",
    className: "lp-story-art--result",
  },
};

function SceneDefs({ uid }) {
  return (
    <defs>
      <linearGradient id={`${uid}-wall`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" style={{ stopColor: "var(--scene-wall-a)" }} />
        <stop offset="1" style={{ stopColor: "var(--scene-wall-b)" }} />
      </linearGradient>
      <radialGradient id={`${uid}-glow`} cx="28%" cy="16%" r="72%">
        <stop offset="0" style={{ stopColor: "var(--scene-glow)", stopOpacity: 0.58 }} />
        <stop offset="0.62" style={{ stopColor: "var(--scene-glow)", stopOpacity: 0.17 }} />
        <stop offset="1" style={{ stopColor: "var(--scene-glow)", stopOpacity: 0 }} />
      </radialGradient>
      <linearGradient id={`${uid}-counter-top`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" style={{ stopColor: "var(--scene-counter-top)" }} />
        <stop offset="1" style={{ stopColor: "var(--scene-counter-edge)" }} />
      </linearGradient>
      <linearGradient id={`${uid}-counter-face`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" style={{ stopColor: "var(--scene-counter-face)" }} />
        <stop offset="1" style={{ stopColor: "var(--scene-counter-deep)" }} />
      </linearGradient>
      <linearGradient id={`${uid}-rust`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#a95d3d" />
        <stop offset="0.55" stopColor="#8f492f" />
        <stop offset="1" stopColor="#6e3426" />
      </linearGradient>
      <linearGradient id={`${uid}-cream`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#f7eddb" />
        <stop offset="1" stopColor="#dfcfb7" />
      </linearGradient>
      <linearGradient id={`${uid}-olive`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#6e7657" />
        <stop offset="1" stopColor="#454d3c" />
      </linearGradient>
      <linearGradient id={`${uid}-navy`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#33404c" />
        <stop offset="1" stopColor="#202a33" />
      </linearGradient>
      <linearGradient id={`${uid}-skin`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#e1a27b" />
        <stop offset="0.58" stopColor="#b86e50" />
        <stop offset="1" stopColor="#7f402f" />
      </linearGradient>
      <linearGradient id={`${uid}-skin-light`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#f2c8a7" />
        <stop offset="0.66" stopColor="#c98967" />
        <stop offset="1" stopColor="#9e5c43" />
      </linearGradient>
      <linearGradient id={`${uid}-skin-deep`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#b87858" />
        <stop offset="1" stopColor="#683326" />
      </linearGradient>
      <linearGradient id={`${uid}-hair`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#3b2924" />
        <stop offset="1" stopColor="#1e1715" />
      </linearGradient>
      <linearGradient id={`${uid}-silver`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#d7d1c8" />
        <stop offset="1" stopColor="#928b84" />
      </linearGradient>
      <linearGradient id={`${uid}-paper`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#fffaf0" />
        <stop offset="1" stopColor="#eee2cf" />
      </linearGradient>
      <filter id={`${uid}-soft`} x="-30%" y="-30%" width="160%" height="170%">
        <feDropShadow dx="0" dy="12" stdDeviation="12" floodColor="#1d1713" floodOpacity="0.22" />
      </filter>
      <filter id={`${uid}-small-shadow`} x="-50%" y="-50%" width="200%" height="220%">
        <feDropShadow dx="0" dy="6" stdDeviation="6" floodColor="#1d1713" floodOpacity="0.2" />
      </filter>
      <filter id={`${uid}-blur`} x="-20%" y="-20%" width="140%" height="140%">
        <feGaussianBlur stdDeviation="2.2" />
      </filter>
      <filter id={`${uid}-depth`} x="-10%" y="-10%" width="120%" height="120%">
        <feGaussianBlur stdDeviation="0.7" />
      </filter>
      <filter id={`${uid}-grain`} x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="0.72" numOctaves="3" stitchTiles="stitch" />
        <feColorMatrix type="saturate" values="0" />
        <feComponentTransfer>
          <feFuncA type="table" tableValues="0 0.13" />
        </feComponentTransfer>
      </filter>
      <clipPath id={`${uid}-clip`}>
        <rect width="800" height="640" />
      </clipPath>
    </defs>
  );
}

function Backdrop({ uid }) {
  return (
    <g clipPath={`url(#${uid}-clip)`}>
      <rect width="800" height="640" fill={`url(#${uid}-wall)`} />
      <rect width="800" height="640" fill={`url(#${uid}-glow)`} />
      <path d="M58 76C58 39 88 18 126 18C164 18 194 39 194 76V304H58Z" fill="var(--scene-light)" opacity="0.34" />
      <path d="M58 126H194M126 18V304" stroke="var(--scene-line)" strokeWidth="1.3" opacity="0.25" />
      <path d="M0 350C140 326 264 340 392 332C550 322 678 330 800 352V640H0Z" fill="var(--scene-floor)" opacity="0.32" />
      <g filter={`url(#${uid}-depth)`}>
      <path d="M402 104H763" stroke="var(--scene-wood)" strokeWidth="14" strokeLinecap="round" />
      <path d="M455 172H716" stroke="var(--scene-wood)" strokeWidth="8" strokeLinecap="round" opacity="0.72" />
      <g opacity="0.9">
        <path d="M438 79H470L466 105H442Z" fill="#f1e7d6" />
        <path d="M442 85H467" stroke="#c5b39a" strokeWidth="3" />
        <path d="M490 80H522L519 106H493Z" fill="#c6d6ca" />
        <path d="M493 86H519" stroke="#8ca392" strokeWidth="3" />
        <path d="M542 82H570L568 106H544Z" fill="#d9aa73" />
        <path d="M594 80H621L619 105H596Z" fill="#ece5d8" />
        <path d="M488 142H512V171H488Z" fill="#9aa89a" />
        <path d="M516 151H541V171H516Z" fill="#d8c6a9" />
        <path d="M546 137H574V171H546Z" fill="#7f8d7c" />
      </g>
      <g opacity="0.58">
        <path d="M674 198C675 164 700 144 728 151C755 158 768 185 759 211C748 241 720 245 700 232C684 221 675 212 674 198Z" fill="#556451" />
        <path d="M714 232C711 257 711 277 716 303" stroke="#6a5b45" strokeWidth="7" strokeLinecap="round" />
        <path d="M720 257C736 245 751 238 762 235M711 272C696 259 685 253 675 250" stroke="#68775f" strokeWidth="5" strokeLinecap="round" />
      </g>
      </g>
      <path d="M304 0V58" stroke="var(--scene-line)" strokeWidth="2" opacity="0.36" />
      <path d="M278 63H330L321 87H287Z" fill="var(--scene-wood-dark)" />
      <circle cx="304" cy="92" r="11" fill="var(--scene-glow)" opacity="0.86" />
      <path d="M0 405C151 391 286 399 401 393C555 385 679 390 800 410V640H0Z" fill="var(--scene-back-counter)" />
      <path d="M0 405C151 391 286 399 401 393C555 385 679 390 800 410V427C663 412 553 409 405 416C280 421 146 413 0 431Z" fill="var(--scene-back-counter-top)" opacity="0.86" />
    </g>
  );
}

function Counter({ uid }) {
  return (
    <g>
      <path d="M0 448C147 431 302 439 429 435C579 430 696 432 800 450V640H0Z" fill={`url(#${uid}-counter-face)`} />
      <path d="M0 432C160 415 300 424 417 421C573 416 699 420 800 442V477C674 458 561 454 418 460C282 466 143 456 0 480Z" fill={`url(#${uid}-counter-top)`} />
      <path d="M0 432C160 415 300 424 417 421C573 416 699 420 800 442" stroke="var(--scene-counter-highlight)" strokeWidth="2" opacity="0.58" />
      <path d="M0 507C178 492 333 496 472 492C602 488 704 491 800 508" stroke="var(--scene-counter-highlight)" strokeWidth="1.2" opacity="0.18" />
      <path d="M76 552H188M626 564H728" stroke="var(--scene-counter-highlight)" strokeWidth="1" opacity="0.12" />
    </g>
  );
}

function ProfileHead({ uid, hair = "bob", tone = "light", expression = "warm", mirror = false }) {
  const skin = tone === "warm" ? `url(#${uid}-skin)` : `url(#${uid}-skin-light)`;
  const hairFill = hair === "silver" ? `url(#${uid}-silver)` : hair === "short" ? "#211a17" : `url(#${uid}-hair)`;
  return (
    <g transform={mirror ? "scale(-1 1)" : undefined}>
      {hair === "bob" || hair === "silver" ? <circle cx="-43" cy="4" r="17" fill={hairFill} /> : null}
      <path d="M-43 -7C-53 -32 -37 -58 -8 -63C24 -69 46 -48 47 -18C38 -42 18 -51 -3 -48C-23 -45 -39 -29 -43 -7Z" fill={hairFill} opacity="0.92" />
      <path d="M-31 -49C-7 -64 23 -51 36 -27C43 -14 43 -5 46 1L53 13L45 17C41 32 34 44 22 52C7 62 -11 60 -26 50C-41 39 -50 20 -48 0C-47 -20 -40 -38 -31 -49Z" fill={skin} />
      <path d="M17 -43C31 -31 37 -12 35 8C33 27 25 42 13 51C30 37 38 18 37 -2C36 -20 28 -35 17 -43Z" fill="#fff8ec" opacity="0.12" />
      <path d="M-36 22C-25 43 -7 54 12 50C-10 47 -25 35 -36 22Z" fill={`url(#${uid}-skin-deep)`} opacity="0.24" />
      <ellipse cx="-31" cy="8" rx="7" ry="11" fill={`url(#${uid}-skin)`} fillOpacity="0.75" />
      <path d="M-48 -6C-54 -34 -35 -58 -6 -62C21 -66 41 -50 46 -26C34 -46 15 -55 -4 -51C-23 -47 -40 -30 -48 -6Z" fill={hairFill} />
      {hair === "short" ? (
        <path d="M-40 -7C-43 -27 -33 -43 -17 -49C-34 -35 -37 -15 -33 7C-36 14 -42 12 -44 5C-45 1 -44 -3 -40 -7Z" fill={hairFill} />
      ) : (
        <path d="M-47 -4C-53 -26 -44 -46 -28 -55C-12 -63 9 -61 25 -50C7 -55 -13 -50 -27 -37C-37 -27 -41 -13 -38 2C-41 9 -46 5 -47 -4Z" fill={hairFill} />
      )}
      <path d="M-40 -36C-26 -51 -7 -57 9 -52C-7 -50 -21 -43 -31 -32Z" fill="#f4ddc3" opacity="0.14" />
      <path d="M15 -18C22 -21 29 -20 34 -15" stroke="#4a3027" strokeWidth="2.1" strokeLinecap="round" />
      <path d={expression === "bright" ? "M20 -8C23 -11 27 -11 30 -8" : "M19 -8C22 -10 26 -10 29 -8"} stroke="#2b1c18" strokeWidth="2.4" strokeLinecap="round" fill="none" />
      <circle cx="25" cy="-8" r="1.6" fill="#2b1c18" />
      <path d="M40 1C44 6 45 11 40 14" stroke="#8f5138" strokeWidth="1.8" strokeLinecap="round" fill="none" />
      <path d={expression === "bright" ? "M29 23C34 28 40 27 45 22" : "M30 24C35 26 40 25 44 21"} stroke="#783a29" strokeWidth="2.2" strokeLinecap="round" fill="none" />
      <path d="M32 28C36 29 40 28 43 26" stroke="#d59675" strokeWidth="1.3" strokeLinecap="round" opacity="0.62" />
      <ellipse cx="24" cy="14" rx="10" ry="2.2" fill="#e3a183" opacity="0.16" />
      <path d="M-19 36C-10 48 0 54 10 56" stroke={`url(#${uid}-skin-deep)`} strokeWidth="1.4" opacity="0.28" fill="none" />
    </g>
  );
}

function GuestFigure({ uid, x, y, scale = 1, phone = false, bright = false }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`} filter={`url(#${uid}-soft)`}>
      <path d="M-15 38H15L18 77H-18Z" fill={`url(#${uid}-skin-deep)`} />
      <path d="M-72 215C-68 149 -52 101 -20 81C-6 73 8 73 23 83C53 102 68 151 72 215L76 270H-75Z" fill={`url(#${uid}-rust)`} />
      <path d="M-22 79C-8 102 15 104 29 80C22 112 11 132 -1 142C-14 126 -23 105 -31 88Z" fill={`url(#${uid}-cream)`} opacity="0.96" />
      <path d="M-56 104C-74 132 -83 172 -84 215M57 106C74 119 87 139 95 163" stroke="#633022" strokeWidth="3" opacity="0.2" />
      <path d="M48 103C75 119 94 152 101 189C105 208 100 224 88 235L69 226L82 194C71 165 53 141 31 126Z" fill={`url(#${uid}-rust)`} />
      <ellipse cx="76" cy="232" rx="11" ry="15" fill={`url(#${uid}-skin-light)`} transform="rotate(13 76 232)" />
      <path d="M-69 148C-83 180 -88 214 -87 254M68 145C82 177 88 212 87 251" stroke="#52281f" strokeWidth="2" opacity="0.18" />
      <ProfileHead uid={uid} hair="bob" expression={bright ? "bright" : "warm"} />
      {phone ? (
        <g transform="translate(63 179) rotate(-8)" filter={`url(#${uid}-small-shadow)`}>
          <rect width="33" height="60" rx="7" fill="#1c2229" />
          <rect x="3.5" y="5" width="26" height="47" rx="4" fill="#f7f3eb" />
          <rect x="7" y="10" width="19" height="3" rx="1.5" fill="#1b66f0" opacity="0.68" />
          <rect x="7" y="17" width="14" height="2" rx="1" fill="#bdc2c9" />
          <rect x="7" y="23" width="18" height="2" rx="1" fill="#d4d6d8" />
          <rect x="7" y="29" width="16" height="2" rx="1" fill="#d4d6d8" />
          <rect x="7" y="37" width="19" height="8" rx="4" fill="#1b66f0" />
        </g>
      ) : null}
    </g>
  );
}

function Barista({ uid, x, y, scale = 1 }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`} filter={`url(#${uid}-soft)`}>
      <path d="M-15 36H15L18 74H-18Z" fill={`url(#${uid}-skin-deep)`} />
      <path d="M-79 214C-76 150 -59 98 -24 79C-7 69 9 70 27 82C60 101 76 152 79 215L82 270H-82Z" fill={`url(#${uid}-navy)`} />
      <path d="M-49 91C-55 125 -59 172 -58 233L-29 258L-17 113ZM48 91C57 127 61 174 59 234L31 258L17 114Z" fill={`url(#${uid}-cream)`} opacity="0.98" />
      <path d="M-26 92C-9 111 11 111 28 92L18 244H-16Z" fill={`url(#${uid}-cream)`} />
      <path d="M-13 96V228M13 96V228" stroke="#c7b69e" strokeWidth="1.2" opacity="0.46" />
      <path d="M-48 105C-72 132 -82 172 -84 221M49 103C69 118 82 143 89 171" stroke="#1b252c" strokeWidth="2" opacity="0.22" />
      <ellipse cx="92" cy="188" rx="12" ry="15" fill={`url(#${uid}-skin)`} transform="rotate(-12 92 188)" />
      <ProfileHead uid={uid} hair="short" tone="warm" expression="warm" mirror />
    </g>
  );
}

function Owner({ uid, x, y, scale = 1, blur = false }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`} filter={blur ? `url(#${uid}-blur)` : `url(#${uid}-soft)`}>
      <path d="M-14 37H14L17 72H-17Z" fill={`url(#${uid}-skin-deep)`} />
      <path d="M-75 214C-72 150 -55 101 -22 81C-7 72 8 72 25 83C57 102 72 153 76 215L79 270H-78Z" fill={`url(#${uid}-olive)`} />
      <path d="M-20 79C-4 101 12 101 29 79C22 110 11 130 -3 139C-15 124 -23 104 -31 87Z" fill="#eee3d1" opacity="0.9" />
      <path d="M-47 105C-69 131 -80 167 -82 210M49 105C71 132 82 169 85 213" stroke="#353b2f" strokeWidth="2" opacity="0.22" />
      <path d="M-35 107C-56 133 -66 168 -67 207M36 108C57 131 69 163 72 198" stroke="#e8d8bd" strokeWidth="1.2" opacity="0.2" />
      <g transform="translate(-3 0)">
        <ProfileHead uid={uid} hair="silver" expression="bright" />
      </g>
      <g transform="translate(-14 179) rotate(5)" filter={`url(#${uid}-small-shadow)`}>
        <rect width="83" height="55" rx="8" fill="#252c32" />
        <rect x="5" y="5" width="73" height="45" rx="4" fill="#f7f2e9" />
        <rect x="11" y="11" width="34" height="4" rx="2" fill="#1b66f0" opacity="0.72" />
        <rect x="11" y="20" width="55" height="3" rx="1.5" fill="#c6c8c7" />
        <rect x="11" y="27" width="42" height="3" rx="1.5" fill="#d8d7d2" />
        <rect x="11" y="37" width="22" height="7" rx="3.5" fill="#dceade" />
      </g>
      <ellipse cx="-41" cy="195" rx="12" ry="15" fill={`url(#${uid}-skin-light)`} transform="rotate(-22 -41 195)" />
      <ellipse cx="48" cy="190" rx="11" ry="14" fill={`url(#${uid}-skin)`} transform="rotate(20 48 190)" />
    </g>
  );
}

function ReviewStand({ uid, x = 373, y = 355 }) {
  return (
    <g transform={`translate(${x} ${y})`} filter={`url(#${uid}-small-shadow)`}>
      <path d="M22 125H75L83 137H12Z" fill="#b8a78f" />
      <path d="M37 78H61V126H37Z" fill="#c8b9a2" />
      <rect x="7" y="0" width="84" height="96" rx="12" fill={`url(#${uid}-paper)`} />
      <rect x="14" y="9" width="70" height="78" rx="7" fill="#fffdf8" />
      <rect x="29" y="24" width="40" height="40" rx="4" fill="#1b2b38" />
      <rect x="34" y="29" width="10" height="10" rx="1" fill="#fff" />
      <rect x="54" y="29" width="10" height="10" rx="1" fill="#fff" />
      <rect x="34" y="49" width="10" height="10" rx="1" fill="#fff" />
      <rect x="49" y="44" width="3" height="3" fill="#fff" />
      <rect x="55" y="49" width="3" height="3" fill="#fff" />
      <rect x="62" y="45" width="3" height="3" fill="#fff" />
      <rect x="49" y="55" width="3" height="3" fill="#fff" />
      <rect x="59" y="57" width="6" height="2" rx="1" fill="#fff" />
      <rect x="22" y="70" width="52" height="3" rx="1.5" fill="#d8cdbd" />
      <rect x="28" y="77" width="40" height="2" rx="1" fill="#e3dacd" />
    </g>
  );
}

function CounterProps({ uid, variant }) {
  return (
    <g>
      <g transform="translate(610 397)" filter={`url(#${uid}-small-shadow)`}>
        <ellipse cx="37" cy="35" rx="43" ry="10" fill="#231d18" opacity="0.15" />
        <path d="M5 8H59L54 38H11Z" fill="#f0e8db" />
        <path d="M12 8C14 2 23 -2 33 -1C43 0 50 4 54 8" stroke="#d8c9b5" strokeWidth="2" fill="none" />
        <path d="M58 16C72 13 75 33 61 33" stroke="#e2d5c4" strokeWidth="5" fill="none" />
        <path d="M16 16C24 13 38 13 48 17" stroke="#8f6b50" strokeWidth="2" opacity="0.38" />
      </g>
      <g transform="translate(682 405)" filter={`url(#${uid}-small-shadow)`}>
        <ellipse cx="32" cy="28" rx="34" ry="8" fill="#231d18" opacity="0.13" />
        <path d="M4 20C8 4 16 -4 32 -4C48 -4 57 4 60 20Z" fill="#d7a86f" />
        <path d="M7 19C18 23 47 24 58 18" stroke="#8d5e3d" strokeWidth="2" opacity="0.42" />
        <path d="M20 5C27 0 37 -1 44 4" stroke="#f3d2a4" strokeWidth="2" opacity="0.55" />
      </g>
      {variant !== "result" ? <ReviewStand uid={uid} /> : null}
      {variant === "result" ? (
        <g transform="translate(668 351)" filter={`url(#${uid}-small-shadow)`} opacity="0.86">
          <rect width="74" height="92" rx="10" fill={`url(#${uid}-paper)`} />
          <rect x="8" y="10" width="58" height="6" rx="3" fill="#d5c9b7" />
          <rect x="8" y="23" width="46" height="4" rx="2" fill="#e1d7c8" />
          <rect x="27" y="41" width="20" height="20" rx="3" fill="#203344" />
          <rect x="32" y="46" width="10" height="10" fill="#fff" opacity="0.84" />
        </g>
      ) : null}
    </g>
  );
}

export function StoryScene({ variant }) {
  const meta = SCENE_META[variant];
  const uid = `lp-story-${variant}`;

  return (
    <svg className={`lp-story-art ${meta.className}`} viewBox="0 0 800 640" role="img" aria-label={meta.title} preserveAspectRatio="xMidYMid slice">
      <SceneDefs uid={uid} />
      <Backdrop uid={uid} />
      {variant === "invitation" ? (
        <g>
          <Owner uid={uid} x={686} y={266} scale={0.64} blur />
          <Barista uid={uid} x={552} y={258} scale={0.9} />
          <GuestFigure uid={uid} x={240} y={263} scale={0.94} bright />
          <Counter uid={uid} />
          <CounterProps uid={uid} variant="invitation" />
        </g>
      ) : null}
      {variant === "words" ? (
        <g>
          <Barista uid={uid} x={567} y={260} scale={0.92} />
          <GuestFigure uid={uid} x={307} y={267} scale={0.96} phone bright />
          <Counter uid={uid} />
          <CounterProps uid={uid} variant="words" />
        </g>
      ) : null}
      {variant === "result" ? (
        <g>
          <GuestFigure uid={uid} x={698} y={278} scale={0.66} bright />
          <Barista uid={uid} x={526} y={262} scale={0.88} />
          <Owner uid={uid} x={292} y={266} scale={0.94} />
          <Counter uid={uid} />
          <CounterProps uid={uid} variant="result" />
        </g>
      ) : null}
      <rect width="800" height="640" filter={`url(#${uid}-grain)`} opacity="0.15" />
    </svg>
  );
}

function StoryStars() {
  return (
    <span className="lp-story-stars" aria-hidden="true">
      {[0, 1, 2, 3, 4].map((star) => <Star key={star} />)}
    </span>
  );
}

export function StoryPagePanel() {
  return (
    <div className="lp-story-panel lp-story-panel--page" aria-hidden="true">
      <div className="lp-story-panel__bar">
        <span className="lp-story-panel__live"><span />Live page</span>
        <span>Open today</span>
      </div>
      <div className="lp-story-panel__body">
        <p className="lp-story-panel__kicker">Your business</p>
        <h4>Everything they need in one place.</h4>
        <div className="lp-story-panel__tabs"><span>Hours</span><span>Menu</span><span>Reviews</span><span>Visit</span></div>
        <div className="lp-story-panel__foot"><span>outpresence.com/your-business</span><ArrowUpRight /></div>
      </div>
    </div>
  );
}

export function StoryReviewPanel() {
  return (
    <div className="lp-story-panel lp-story-panel--review" aria-hidden="true">
      <div className="lp-story-phone__top"><span>9:41</span><span>Review draft</span></div>
      <div className="lp-story-phone__body">
        <StoryStars />
        <h4>How was your visit?</h4>
        <p className="lp-story-phone__hint">Pick the parts that felt true.</p>
        <div className="lp-story-chips"><span>Friendly service</span><span>Great coffee</span><span>Quick visit</span></div>
        <div className="lp-story-draft">Friendly service and a proper flat white. The team made us feel welcome.</div>
        <div className="lp-story-phone__action"><Copy /><span>Copy review</span></div>
        <p className="lp-story-phone__paste">Paste into Google when you are ready.</p>
      </div>
    </div>
  );
}

export function StoryOwnerPanel() {
  return (
    <div className="lp-story-panel lp-story-panel--owner" aria-hidden="true">
      <div className="lp-story-owner__top"><span>New review</span><span>Just now</span></div>
      <StoryStars />
      <div className="lp-story-chips"><span>Friendly service</span><span>Great coffee</span></div>
      <div className="lp-story-owner__source">
        <span>Source</span>
        <strong>Counter stand</strong>
        <p>Front counter</p>
      </div>
      <div className="lp-story-owner__status"><span />Review added</div>
    </div>
  );
}
