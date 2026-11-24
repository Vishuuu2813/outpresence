"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { PROFILE_PORTRAITS, ProfileArt } from "./TestimonialProfiles.jsx";

const TESTIMONIAL_ROWS = [
  [
    {
      name: "Ananya Mehta",
      business: "Cafe owner",
      city: "Jaipur",
      quote: "The stand makes the first step easy. More guests now leave a review before they go.",
      avatar: PROFILE_PORTRAITS[0],
    },
    {
      name: "Rohan Sharma",
      business: "Restaurant owner",
      city: "Jaipur",
      quote: "One scan, and the review is done. It takes no extra time during a busy service.",
      avatar: PROFILE_PORTRAITS[1],
    },
    {
      name: "Meera Agarwal",
      business: "Salon owner",
      city: "Jaipur",
      quote: "Guests put the review in their own words. It feels natural, not forced.",
      avatar: PROFILE_PORTRAITS[2],
    },
    {
      name: "Dr. Nisha Jain",
      business: "Clinic owner",
      city: "Jaipur",
      quote: "We update our hours and services without reprinting. The stand stays on the desk.",
      avatar: PROFILE_PORTRAITS[3],
    },
  ],
  [
    {
      name: "Sana Khan",
      business: "Bakery owner",
      city: "Jaipur",
      quote: "The tap card works at the counter even when we are busy. Customers need no help.",
      avatar: PROFILE_PORTRAITS[4],
    },
    {
      name: "Arjun Rathore",
      business: "Barber shop owner",
      city: "Jaipur",
      quote: "My customers leave a review before the next person sits down. That changed the flow for us.",
      avatar: PROFILE_PORTRAITS[5],
    },
    {
      name: "Pallavi Joshi",
      business: "Boutique owner",
      city: "Jaipur",
      quote: "New customers see our best reviews before they walk in. That helps them trust us.",
      avatar: PROFILE_PORTRAITS[6],
    },
    {
      name: "Devansh Gupta",
      business: "Studio owner",
      city: "Jaipur",
      quote: "I can see the scan and the review together. I know which stand works best.",
      avatar: PROFILE_PORTRAITS[7],
    },
  ],
];

function TestimonialCard({ item, index }) {
  return (
    <article className="lp-testimonial-card">
      <div className="lp-testimonial-card__identity">
        <ProfileArt avatar={item.avatar} index={index} />
        <div>
          <p className="lp-testimonial-card__name">{item.name}</p>
          <p className="lp-testimonial-card__meta">{item.business}, {item.city}</p>
        </div>
      </div>
      <p className="lp-testimonial-card__quote">“{item.quote}”</p>
    </article>
  );
}

function TestimonialGroup({ items, duplicate = false, rowIndex }) {
  return (
    <div className="lp-testimonials__group" aria-hidden={duplicate ? "true" : undefined}>
      {items.map((item, index) => (
        <TestimonialCard key={item.name + (duplicate ? " duplicate" : "")} item={item} index={rowIndex * 4 + index} />
      ))}
    </div>
  );
}

function TestimonialRow({ items, rowIndex }) {
  const reverse = rowIndex === 1;
  return (
    <div className={`lp-testimonials__row ${reverse ? "is-reverse" : ""}`}>
      <div className="lp-testimonials__track">
        <TestimonialGroup items={items} rowIndex={rowIndex} />
        <TestimonialGroup items={items} duplicate rowIndex={rowIndex} />
      </div>
    </div>
  );
}

export function TestimonialsSection() {
  const [paused, setPaused] = useState(false);
  const [visible, setVisible] = useState(true);
  const marqueeRef = useRef(null);

  useEffect(() => {
    const node = marqueeRef.current;
    if (!node) return undefined;
    if (typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return undefined;
    }

    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { rootMargin: "160px 0px" });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <section id="customers" className="lp-section lp-testimonials" aria-labelledby="lp-testimonials-title">
      <div className="lp-container">
        <div className="lp-section__head lp-section__head--center lp-testimonials__head">
          <p className="lp-testimonials__eyebrow">Customer stories</p>
          <h2 id="lp-testimonials-title"><span>Good work</span> <span className="lp-story__serif">gets noticed.</span></h2>
          <p>Cafes, salons, clinics, and shops in Jaipur use OutPresence to make the review ask simple and help more people find them.</p>
        </div>
        <div ref={marqueeRef} className="lp-testimonials__marquee" data-paused={paused || !visible ? "true" : "false"} data-visible={visible ? "true" : "false"}>
          <div className="lp-testimonials__viewport">
            <TestimonialRow items={TESTIMONIAL_ROWS[0]} rowIndex={0} />
            <TestimonialRow items={TESTIMONIAL_ROWS[1]} rowIndex={1} />
          </div>
          <div className="lp-testimonials__controls">
            <button type="button" className="lp-testimonials__pause" aria-pressed={paused} onClick={() => setPaused((value) => !value)}>
              {paused ? <Play aria-hidden="true" /> : <Pause aria-hidden="true" />}
              <span>{paused ? "Resume motion" : "Pause motion"}</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
