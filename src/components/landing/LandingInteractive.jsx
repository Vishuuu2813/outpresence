"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo.jsx";
import { ArrowButton } from "@/components/landing/ArrowButton.jsx";

const NAV_ITEMS = [
  { href: "#top", label: "Home" },
  { href: "#how", label: "How it works" },
  { href: "#features", label: "Features" },
  { href: "#customers", label: "Customers" },
  { href: "#faq", label: "FAQ" },
];

function MobileSheet({ close, closeRef }) {
  return createPortal(
    <div className="lp-sheet" onClick={close} role="presentation">
      <aside className="lp-sheet__panel" id="lp-mobile-menu" role="dialog" aria-modal="true" aria-label="Navigation" onClick={(event) => event.stopPropagation()}>
        <div className="lp-sheet__top">
          <BrandLogo size={28} textClassName="lp-nav__wordmark" />
          <button ref={closeRef} type="button" className="lp-sheet__close" onClick={close} aria-label="Close navigation">
            <X size={18} aria-hidden="true" />
          </button>
        </div>
        <nav className="lp-sheet__nav" aria-label="Mobile navigation">
          {NAV_ITEMS.map((item) => (
            <a key={item.href} href={item.href} className={item.href === "#top" ? "is-active" : ""} aria-current={item.href === "#top" ? "page" : undefined} onClick={close}>{item.label}</a>
          ))}
        </nav>
        <div className="lp-sheet__actions">
          <ArrowButton href="/register" size="md" onClick={close}>Book a demo</ArrowButton>
          <Link href="/login" className="lp-sheet__signin" onClick={close}>Sign in</Link>
        </div>
        <p className="lp-sheet__copyright">© 2026 OutPresence</p>
      </aside>
    </div>,
    document.body
  );
}
export function LandingHeader() {
  const [open, setOpen] = useState(false);
  const [stuck, setStuck] = useState(false);
  const toggleRef = useRef(null);
  const closeRef = useRef(null);

  useEffect(() => {
    const onScroll = () => setStuck(window.scrollY >= 50);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    const previousOverflow = document.body.style.overflow;
    const onKey = (event) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    requestAnimationFrame(() => closeRef.current?.focus());
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKey);
      if (window.innerWidth < 1024) toggleRef.current?.focus();
    };
  }, [open]);

  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth >= 1024) setOpen(false);
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const close = () => setOpen(false);

  return (
    <header className={`lp-nav ${stuck ? "is-stuck" : ""}`}>
      <div className="lp-nav__shell">
        <Link href="/#top" className="lp-nav__brand" aria-label="OutPresence home">
          <BrandLogo size={30} textClassName="lp-nav__wordmark" />
        </Link>
        <nav className="lp-nav__pill" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => (
            <a key={item.href} href={item.href} className={item.href === "#top" ? "is-active" : ""} aria-current={item.href === "#top" ? "page" : undefined}>{item.label}</a>
          ))}
        </nav>
        <div className="lp-nav__actions">
          <ArrowButton href="/register" size="sm">Book a demo</ArrowButton>
        </div>
        <button ref={toggleRef} type="button" className="lp-nav__toggle" onClick={() => setOpen((value) => !value)} aria-expanded={open} aria-controls="lp-mobile-menu" aria-label={open ? "Close navigation" : "Open navigation"}>
          {open ? <X size={18} aria-hidden="true" /> : <Menu size={18} aria-hidden="true" />}
        </button>
      </div>
      {open && <MobileSheet close={close} closeRef={closeRef} />}
    </header>
  );
}
export function StackingCards({ children }) {
  const stageRef = useRef(null);
  const stackRef = useRef(null);

  useEffect(() => {
    const stack = stackRef.current;
    if (!stack) return undefined;

    const updateScale = () => {
      if (window.innerWidth > 640) {
        stack.style.removeProperty("--story-scale");
        return;
      }
      const scale = Math.min(1, stack.clientWidth / 900);
      stack.style.setProperty("--story-scale", scale.toFixed(4));
    };

    updateScale();
    const observer = new ResizeObserver(updateScale);
    observer.observe(stack);
    window.addEventListener("resize", updateScale);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", updateScale);
    };
  }, []);

  useEffect(() => {
    let mm;
    let cancelled = false;

    const init = async () => {
      const [{ gsap }, { ScrollTrigger }] = await Promise.all([import("gsap"), import("gsap/ScrollTrigger")]);
      if (cancelled) return;
      gsap.registerPlugin(ScrollTrigger);
      mm = gsap.matchMedia();

      const setupDesktopStack = () => {
        const stage = stageRef.current;
        if (!stage) return undefined;
        const cards = gsap.utils.toArray(".lp-stack__card", stage);
        if (cards.length < 2) return undefined;
        stage.dataset.motion = "ready";
        gsap.set(cards, { position: "absolute", top: 0, left: 0, width: "100%", height: "100%" });
        gsap.set(cards.slice(1), { yPercent: 100 });
        const timeline = gsap.timeline({
          scrollTrigger: {
            trigger: stage,
            start: "top 88px",
            end: () => "+=" + (cards.length - 1) * window.innerHeight * 0.9,
            pin: true,
            scrub: 0.7,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        });
        cards.forEach((card, index) => {
          if (index === 0) return;
          timeline.to(cards[index], { yPercent: 0, duration: 1, ease: "none" }, index - 1);
          timeline.to(cards[index - 1], { scale: 0.94, yPercent: -2, opacity: 0.45, duration: 1, ease: "none" }, index - 1);
        });
        document.fonts?.ready.then(() => {
          if (!cancelled) ScrollTrigger.refresh();
        });
        return () => {
          stage.dataset.motion = "";
          gsap.set(cards, { clearProps: "all" });
        };
      };

      const setupResponsiveStack = () => {
        const stage = stageRef.current;
        if (!stage) return undefined;
        const cards = gsap.utils.toArray(".lp-stack__card", stage);
        if (cards.length < 2) return undefined;
        stage.dataset.motion = "ready";
        const getScrollDistance = () => Math.max(1, stage.getBoundingClientRect().height - cards[cards.length - 1].getBoundingClientRect().height);
        const timeline = gsap.timeline({
          scrollTrigger: {
            trigger: stage,
            start: "top 88px",
            end: () => "+=" + getScrollDistance(),
            scrub: 0.7,
            invalidateOnRefresh: true,
          },
        });
        cards.forEach((card, index) => {
          if (index === 0) return;
          timeline.to(cards[index - 1], { scale: 0.94, yPercent: -2, opacity: 0.45, duration: 1, ease: "none" }, index - 1);
        });
        document.fonts?.ready.then(() => {
          if (!cancelled) ScrollTrigger.refresh();
        });
        return () => {
          stage.dataset.motion = "";
          gsap.set(cards, { clearProps: "all" });
        };
      };

      mm.add("(min-width: 1025px) and (prefers-reduced-motion: no-preference)", setupDesktopStack);
      mm.add("(max-width: 1024px) and (prefers-reduced-motion: no-preference)", setupResponsiveStack);
    };

    init();
    return () => {
      cancelled = true;
      mm?.revert();
    };
  }, []);

  return (
    <div className="lp-stack" ref={stackRef}>
      <div className="lp-stack__stage" ref={stageRef}>
        {children}
      </div>
    </div>
  );
}

export function ManifestoReveal({ text }) {
  const ref = useRef(null);
  const words = text.split(" ");

  useEffect(() => {
    let mm;
    let cancelled = false;

    const init = async () => {
      const [{ gsap }, { ScrollTrigger }] = await Promise.all([import("gsap"), import("gsap/ScrollTrigger")]);
      if (cancelled) return;
      gsap.registerPlugin(ScrollTrigger);
      mm = gsap.matchMedia();
      mm.add({
        desktop: "(min-width: 1025px) and (prefers-reduced-motion: no-preference)",
        mobile: "(max-width: 1024px) and (prefers-reduced-motion: no-preference)",
      }, (context) => {
        const isDesktop = Boolean(context.conditions.desktop);
        const nodes = gsap.utils.toArray(".lp-manifesto__word", ref.current);
        if (isDesktop) gsap.set(nodes, { color: "#b8bdc6" });
        gsap.fromTo(nodes, { color: "#b8bdc6" }, {
          color: "#0e1726",
          stagger: 0.08,
          ease: "none",
          scrollTrigger: {
            trigger: ref.current,
            start: isDesktop ? "top bottom" : "top 78%",
            end: isDesktop ? "bottom 60%" : "bottom 42%",
            scrub: true,
            refreshPriority: isDesktop ? -1 : 0,
            invalidateOnRefresh: isDesktop,
          },
        });
      });
    };

    init();
    return () => {
      cancelled = true;
      mm?.revert();
    };
  }, []);

  return (
    <p className="lp-manifesto__text" ref={ref} aria-label={text}>
      {words.map((word, index) => (
        <span key={word + "-" + index} className="lp-manifesto__word" aria-hidden="true">
          {word}{index < words.length - 1 ? " " : ""}
        </span>
      ))}
    </p>
  );
}
