"use client";

import { useEffect, useRef } from "react";
import { ArrowUpRight, Check, Copy, Printer, ScanLine, Smartphone, Star } from "lucide-react";

function BentoReveal({ className = "", children }) {
  const ref = useRef(null);

  useEffect(() => {
    const node = ref.current;
    if (!node) return undefined;

    const canAnimate = typeof IntersectionObserver !== "undefined" && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!canAnimate) {
      node.dataset.motion = "ready";
      node.dataset.visible = "true";
      return undefined;
    }

    node.dataset.motion = "ready";
    const observer = new IntersectionObserver((entries) => {
      if (!entries[0]?.isIntersecting) return;
      node.dataset.visible = "true";
      observer.disconnect();
    }, { threshold: 0.35, rootMargin: "0px 0px -10% 0px" });

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return <div ref={ref} className={`lp-bento-reveal ${className}`} aria-hidden="true">{children}</div>;
}

function MiniStars() {
  return (
    <span className="lp-bento-stars">
      {[0, 1, 2, 3, 4].map((star) => <Star key={star} />)}
    </span>
  );
}

function MiniQr({ small = false }) {
  const size = 7;
  const cells = Array.from({ length: size * size }, (_, index) => {
    const x = index % size;
    const y = Math.floor(index / size);
    const finder = (x < 2 && y < 2) || (x > 4 && y < 2) || (x < 2 && y > 4);
    return finder || (x * 3 + y * 5 + x * y) % 7 < 3;
  });

  return (
    <span className={`lp-mini-qr ${small ? "lp-mini-qr--small" : ""}`}>
      {cells.map((on, index) => <i key={index} className={on ? "is-on" : ""} />)}
    </span>
  );
}

export function ReviewFlowVisual() {
  return (
    <BentoReveal className="lp-bento-review">
      <div className="lp-bento-review__phone lp-bento-rise" style={{ "--reveal-delay": "40ms" }}>
        <div className="lp-bento-review__screen">
          <div className="lp-bento-review__top"><span>Review draft</span><span>2 of 3</span></div>
          <MiniStars />
          <p className="lp-bento-eyebrow">Your business</p>
          <h4>How was your visit?</h4>
          <p className="lp-bento-review__hint">Pick what stood out.</p>
          <div className="lp-bento-review__tags">
            <span className="is-selected"><Check />Friendly service</span>
            <span className="is-selected"><Check />Great coffee</span>
            <span>Quick visit</span>
          </div>
          <div className="lp-bento-review__draft lp-bento-rise" style={{ "--reveal-delay": "220ms" }}>
            <span className="lp-bento-eyebrow">Editable draft</span>
            <p>Friendly service and a proper flat white. The team made us feel welcome.<i /></p>
          </div>
          <div className="lp-bento-review__action"><Copy />Copy review</div>
          <p className="lp-bento-review__paste">Paste into your Google review.</p>
        </div>
      </div>
      <div className="lp-bento-review__selected lp-bento-rise" style={{ "--reveal-delay": "320ms" }}>
        <span className="lp-bento-eyebrow">Selected</span>
        <strong>2 highlights</strong>
        <span className="lp-bento-review__checks"><Check /><Check /><i /></span>
      </div>
      <div className="lp-bento-review__toast lp-bento-rise" style={{ "--reveal-delay": "440ms" }}>
        <Check /><span>Copied</span>
      </div>
    </BentoReveal>
  );
}

export function BusinessPageVisual() {
  return (
    <BentoReveal className="lp-bento-page">
      <div className="lp-bento-page__url lp-bento-rise" style={{ "--reveal-delay": "280ms" }}>
        <span className="lp-bento-live-dot" />
        <span>outpresence.com/your-business</span>
        <Copy />
      </div>
      <div className="lp-bento-page__sheet">
        <div className="lp-bento-page__cover" style={{ backgroundImage: "url(/landing/industry-cafe.jpg)" }}>
          <span className="lp-bento-page__live">Live</span>
        </div>
        <div className="lp-bento-page__body">
          <div className="lp-bento-page__title">
            <div><span className="lp-bento-eyebrow">Your business</span><h4>One link for everything.</h4></div>
            <span>Open today</span>
          </div>
          <div className="lp-bento-page__tabs"><span>Hours</span><span>Menu</span><span>Reviews</span><span>Visit</span></div>
          <div className="lp-bento-page__row lp-bento-rise" style={{ "--reveal-delay": "180ms" }}>
            <span><ScanLine />Mon to Sat<strong>8:00 to 18:00</strong></span>
            <span><ArrowUpRight />Everything in one place</span>
          </div>
        </div>
      </div>
    </BentoReveal>
  );
}

export function PrintStudioVisual() {
  return (
    <BentoReveal className="lp-bento-print">
      <div className="lp-bento-print__toolbar lp-bento-rise" style={{ "--reveal-delay": "120ms" }}>
        <span className="is-active"><Printer />Stand</span>
        <span><Smartphone />Tap card</span>
        <span className="lp-bento-print__export">Export<ArrowUpRight /></span>
      </div>
      <div className="lp-bento-print__stage">
        <div className="lp-bento-print__stand lp-bento-print__layer">
          <span className="lp-bento-print__brand">Your business</span>
          <MiniQr />
          <span className="lp-bento-print__instruction">Scan to review</span>
        </div>
        <div className="lp-bento-print__card lp-bento-print__layer">
          <MiniQr small />
          <span>Tap to review</span>
        </div>
        <div className="lp-bento-print__ready lp-bento-rise" style={{ "--reveal-delay": "420ms" }}>
          <span />Ready to print
        </div>
      </div>
    </BentoReveal>
  );
}

export function ReportingVisual() {
  const bars = [34, 52, 44, 78, 64, 92, 72];
  const days = ["M", "T", "W", "T", "F", "S", "S"];

  return (
    <BentoReveal className="lp-bento-report">
      <div className="lp-bento-report__head lp-bento-rise" style={{ "--reveal-delay": "60ms" }}>
        <div>
          <span className="lp-bento-eyebrow">This week</span>
          <strong>184 <small>scans</small></strong>
        </div>
        <span className="lp-bento-report__live"><i />Updated just now</span>
      </div>
      <div className="lp-bento-report__body">
        <div className="lp-bento-report__chart">
          <div className="lp-bento-report__bars">
            {bars.map((height, index) => (
              <span key={index} className="lp-bento-bar" style={{ "--bar-height": height + "%", "--reveal-delay": 80 + index * 35 + "ms" }} />
            ))}
          </div>
          <div className="lp-bento-report__days">
            {days.map((day, index) => <span key={index}>{day}</span>)}
          </div>
        </div>
        <div className="lp-bento-report__sources">
          <span className="lp-bento-eyebrow">Top sources</span>
          <div className="lp-bento-source lp-bento-rise" style={{ "--reveal-delay": "260ms" }}>
            <div><span>Counter stand</span><strong>68%</strong></div>
            <span className="lp-bento-source__track"><i style={{ width: "68%" }} /></span>
          </div>
          <div className="lp-bento-source lp-bento-rise" style={{ "--reveal-delay": "340ms" }}>
            <div><span>Tap card</span><strong>32%</strong></div>
            <span className="lp-bento-source__track"><i style={{ width: "32%" }} /></span>
          </div>
          <div className="lp-bento-report__counts lp-bento-rise" style={{ "--reveal-delay": "420ms" }}>
            <div><strong>37</strong><span>Copied</span></div>
            <div><strong>21</strong><span>Reviews</span></div>
          </div>
        </div>
      </div>
    </BentoReveal>
  );
}
