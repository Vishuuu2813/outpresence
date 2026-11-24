export const PROFILE_PORTRAITS = [
  { skin: "#b97858", skinDeep: "#8f533b", hair: "#241712", shirt: "#a65032", background: "#f2ddd0", style: "bun" },
  { skin: "#a9684c", skinDeep: "#7c4634", hair: "#1d1714", shirt: "#354956", background: "#dce8e2", style: "short" },
  { skin: "#8f583f", skinDeep: "#683b2b", hair: "#2d1d19", shirt: "#79516c", background: "#eadde7", style: "long" },
  { skin: "#c98a67", skinDeep: "#965b43", hair: "#3a2720", shirt: "#4c7374", background: "#e2ece8", style: "tied" },
  { skin: "#9d6047", skinDeep: "#713f31", hair: "#271a18", shirt: "#c0923d", background: "#f1e7c8", style: "curls" },
  { skin: "#8b513b", skinDeep: "#623427", hair: "#171211", shirt: "#485648", background: "#dde6d9", style: "fade" },
  { skin: "#c4835f", skinDeep: "#8c543d", hair: "#33221c", shirt: "#9c4c3f", background: "#f0ddd7", style: "wave" },
  { skin: "#754634", skinDeep: "#512f25", hair: "#171313", shirt: "#55705d", background: "#dce9e4", style: "tousled" },
];

function HairShape({ style, hair }) {
  if (style === "bun") {
    return (
      <>
        <circle cx="32" cy="10" r="7" fill={hair} />
        <path d="M17 29C16 18 23 11 32 11C42 11 49 18 47 30C44 23 40 19 32 19C24 19 20 23 17 29Z" fill={hair} />
      </>
    );
  }

  if (style === "short") {
    return <path d="M17 27C16 16 23 10 33 10C43 10 49 17 48 28C43 20 38 17 32 17C25 17 21 20 17 27Z" fill={hair} />;
  }

  if (style === "long") {
    return (
      <>
        <path d="M16 27C15 15 23 9 33 9C44 9 50 17 48 29L45 47C43 43 42 31 43 24C37 19 25 19 20 25C21 34 20 42 18 48Z" fill={hair} />
        <path d="M18 27C20 20 25 17 32 17C39 17 44 21 46 28C40 23 24 23 18 27Z" fill={hair} opacity="0.74" />
      </>
    );
  }

  if (style === "tied") {
    return (
      <>
        <circle cx="47" cy="28" r="6" fill={hair} />
        <path d="M17 28C15 16 23 9 33 9C43 9 50 16 48 29C43 20 38 17 32 17C25 17 21 21 17 28Z" fill={hair} />
      </>
    );
  }

  if (style === "curls") {
    return (
      <>
        <circle cx="20" cy="20" r="7" fill={hair} />
        <circle cx="27" cy="13" r="8" fill={hair} />
        <circle cx="37" cy="12" r="8" fill={hair} />
        <circle cx="45" cy="19" r="7" fill={hair} />
        <circle cx="48" cy="29" r="5" fill={hair} />
        <circle cx="17" cy="30" r="5" fill={hair} />
      </>
    );
  }

  if (style === "fade") {
    return <path d="M17 26C17 15 24 9 33 9C43 9 49 16 48 27C42 21 37 18 31 18C25 18 21 21 17 26Z" fill={hair} />;
  }

  if (style === "wave") {
    return (
      <>
        <path d="M17 29C15 18 22 10 30 9C38 8 47 12 49 22C47 26 44 28 41 26C45 19 38 15 31 17C25 18 21 22 22 30C21 34 18 34 17 29Z" fill={hair} />
        <path d="M45 25C50 31 51 39 49 49C45 47 43 40 43 33Z" fill={hair} />
      </>
    );
  }

  return (
    <>
      <circle cx="22" cy="17" r="6" fill={hair} />
      <circle cx="30" cy="12" r="6" fill={hair} />
      <circle cx="39" cy="13" r="6" fill={hair} />
      <circle cx="46" cy="20" r="5" fill={hair} />
      <path d="M17 29C18 20 24 16 32 16C40 16 46 21 47 29C42 22 38 20 32 20C26 20 21 23 17 29Z" fill={hair} />
    </>
  );
}

export function ProfileArt({ avatar, index, idPrefix = "testimonial", className = "lp-testimonial-avatar" }) {
  const skinId = `${idPrefix}-skin-${index}`;

  return (
    <svg className={className} viewBox="0 0 64 64" aria-hidden="true">
      <defs>
        <radialGradient id={skinId} cx="34%" cy="28%" r="76%">
          <stop offset="0" stopColor={avatar.skin} />
          <stop offset="1" stopColor={avatar.skinDeep} />
        </radialGradient>
      </defs>
      <circle cx="32" cy="32" r="32" fill={avatar.background} />
      <path d="M8 66C11 51 20 44 32 44C44 44 53 51 56 66Z" fill={avatar.shirt} />
      <path d="M26 38H38V49C34 53 29 53 26 49Z" fill={avatar.skinDeep} opacity="0.72" />
      <ellipse cx="32" cy="29" rx="15" ry="17" fill={`url(#${skinId})`} />
      <HairShape style={avatar.style} hair={avatar.hair} />
      <path d="M25 28C26.5 29 28.5 29 30 28M34 28C35.5 29 37.5 29 39 28" stroke="#2d1d19" strokeWidth="1.2" strokeLinecap="round" />
      <path d="M32 29C33.5 31 34 32 32.5 33.5" stroke={avatar.skinDeep} strokeWidth="1" strokeLinecap="round" fill="none" />
      <path d="M27 36C30 38.5 34 38.5 37 36" stroke="#5c2f27" strokeWidth="1.1" strokeLinecap="round" fill="none" />
    </svg>
  );
}
