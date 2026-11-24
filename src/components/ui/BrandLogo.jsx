import Image from "next/image";

/**
 * Renders the official OutPresence brand mark across headers, sidebars, auth screens, and footers.
 */
export function BrandLogo({ size = 32, className = '', showText = true, textClassName = '', badge = false, priority = false }) {
  const rootClass = ['inline-flex items-center gap-2.5', className].filter(Boolean).join(' ');
  const badgeClass = [
    'inline-flex shrink-0 items-center justify-center overflow-hidden',
    badge ? 'rounded-xl bg-white p-1 shadow-sm ring-1 ring-black/5' : '',
  ]
    .filter(Boolean)
    .join(' ');
  const labelClass = ['text-sm font-semibold tracking-tight', textClassName].filter(Boolean).join(' ');

  return (
    <span className={rootClass}>
      <span className={badgeClass} style={{ width: size, height: size }}>
        <Image
          src="/logo-transparent.png"
          alt="OutPresence logo"
          width={size}
          height={size}
          sizes={`${size}px`}
          quality={90}
          priority={priority}
          className="h-full w-full object-contain"
        />
      </span>
      {showText && <span className={labelClass}>OutPresence</span>}
    </span>
  );
}

export default BrandLogo;
