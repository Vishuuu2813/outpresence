"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, CircleHelp, House, LayoutGrid, Route, Users } from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo.jsx";
import { ArrowButton } from "@/components/landing/ArrowButton.jsx";

const NAV_ITEMS = [
  { href: "#top", label: "Home", icon: House },
  { href: "#how", label: "How it works", icon: Route },
  { href: "#features", label: "Features", icon: LayoutGrid },
  { href: "#customers", label: "Customers", icon: Users },
  { href: "#faq", label: "FAQ", icon: CircleHelp },
];

export function LandingHeader() {
  const [activeHref, setActiveHref] = useState("#top");
  const [stuck, setStuck] = useState(false);

  useEffect(() => {
    const onScroll = () => setStuck(window.scrollY >= 50);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 1024px)");
    const resetActive = () => {
      if (desktop.matches) setActiveHref("#top");
    };
    desktop.addEventListener("change", resetActive);
    return () => desktop.removeEventListener("change", resetActive);
  }, []);

  const selectMobileItem = (href) => {
    if (window.matchMedia("(max-width: 1023px)").matches) setActiveHref(href);
  };

  return (
    <header className={`lp-nav ${stuck ? "is-stuck" : ""}`}>
      <div className="lp-nav__shell">
        <Link href="/#top" className="lp-nav__brand" aria-label="OutPresence home">
          <BrandLogo size={30} textClassName="lp-nav__wordmark" priority />
        </Link>
        <nav className="lp-nav__pill" aria-label="Main navigation">
          {NAV_ITEMS.map(({ href, label, icon: Icon }) => (
            <a key={href} href={href} className={`${href === "#top" ? "is-active" : ""} ${activeHref === href ? "is-mobile-active" : ""}`.trim()} aria-current={activeHref === href ? "page" : undefined} aria-label={label} onClick={() => selectMobileItem(href)}>
              <Icon className="lp-nav__icon" size={18} strokeWidth={1.9} aria-hidden="true" />
              <span className="lp-nav__label">{label}</span>
            </a>
          ))}
        </nav>
        <div className="lp-nav__actions">
          <ArrowButton href="/register" size="sm">Book a demo</ArrowButton>
          <Link href="/register" className="lp-nav__demo-icon" aria-label="Book a demo">
            <ArrowUpRight size={18} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </header>
  );
}

export function BentoRevealGrid({ children }) {
  const ref = useRef(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return undefined;

    const nodes = Array.from(root.querySelectorAll(".lp-bento-reveal"));
    if (!nodes.length) return undefined;

    const canAnimate =
      typeof IntersectionObserver !== "undefined" &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!canAnimate) {
      nodes.forEach((node) => {
        node.dataset.motion = "ready";
        node.dataset.visible = "true";
      });
      return undefined;
    }

    nodes.forEach((node) => {
      node.dataset.motion = "ready";
      node.removeAttribute("data-visible");
    });

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.dataset.visible = "true";
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.35, rootMargin: "0px 0px -10% 0px" });

    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, []);

  return <div ref={ref} className="lp-bento__grid">{children}</div>;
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
        if (isDesktop) gsap.set(nodes, { color: "#7d838e" });
        gsap.fromTo(nodes, { color: "#7d838e" }, {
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
    <p className="lp-manifesto__text" ref={ref}>
      {words.map((word, index) => (
        <span key={word + "-" + index} className="lp-manifesto__word">
          {word}{index < words.length - 1 ? " " : ""}
        </span>
      ))}
    </p>
  );
}
