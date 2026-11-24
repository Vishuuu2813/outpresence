import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

export function ArrowButton({ href, children, size = "md", className = "", onClick }) {
  return (
    <Link href={href} className={`lp-arrow-btn lp-arrow-btn--${size} ${className}`.trim()} onClick={onClick}>
      <span className="lp-arrow-btn__label">{children}</span>
      <span className="lp-arrow-btn__circle" aria-hidden="true">
        <ArrowUpRight size={16} />
      </span>
    </Link>
  );
}

export default ArrowButton;
