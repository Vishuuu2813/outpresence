import Link from "next/link";
import { Plus } from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo.jsx";

const FOOTER_GROUPS = [
  {
    title: "Product",
    links: [
      { label: "How it works", href: "#how" },
      { label: "Features", href: "#features" },
      { label: "Customers", href: "#customers" },
    ],
  },
  {
    title: "Account",
    links: [
      { label: "Book a demo", href: "/register" },
      { label: "Sign in", href: "/login" },
    ],
  },
  {
    title: "Explore",
    links: [
      { label: "Home", href: "#top" },
      { label: "FAQ", href: "#faq" },
    ],
  },
];

export function LandingFooter() {
  return (
    <footer className="lp-footer">
      <div className="lp-footer__inner">
        <div className="lp-footer__main">
          <div className="lp-footer__brand">
            <Link href="/#top" className="lp-footer__brand-link" aria-label="Back to OutPresence home">
              <BrandLogo size={26} textClassName="lp-footer__brand-name" />
            </Link>
            <p>One live page, a simple review helper, and printed stands and tap cards for local businesses.</p>
            <Link href="/register" className="lp-footer__team">Talk to our team</Link>
          </div>

          <nav className="lp-footer__nav" aria-label="Footer">
            {FOOTER_GROUPS.map((group) => (
              <div className="lp-footer__group" key={group.title}>
                <p className="lp-footer__group-title">{group.title}</p>
                <ul className="lp-footer__links">
                  {group.links.map((link) => (
                    <li key={link.label}><Link href={link.href}>{link.label}</Link></li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>

          <nav className="lp-footer__mobile-nav" aria-label="Footer">
            {FOOTER_GROUPS.map((group) => (
              <details className="lp-footer__mobile-group" key={group.title}>
                <summary>
                  <span>{group.title}</span>
                  <Plus className="lp-footer__plus" size={16} strokeWidth={1.75} aria-hidden="true" />
                </summary>
                <ul>
                  {group.links.map((link) => (
                    <li key={link.label}><Link href={link.href}>{link.label}</Link></li>
                  ))}
                </ul>
              </details>
            ))}
          </nav>
        </div>

        <div className="lp-footer__bottom">
          <p>© {new Date().getFullYear()} OutPresence</p>
        </div>
      </div>

      <p className="lp-footer__wordmark" aria-hidden="true">OutPresence</p>
    </footer>
  );
}

export default LandingFooter;
