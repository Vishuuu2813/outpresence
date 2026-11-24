"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";

function FaqItem({ item, index, isOpen, onToggle }) {
  const contentRef = useRef(null);
  const [contentHeight, setContentHeight] = useState(0);
  const triggerId = `lp-faq-trigger-${index}`;
  const contentId = `lp-faq-content-${index}`;

  useEffect(() => {
    const content = contentRef.current;
    if (!content) return undefined;

    const updateHeight = () => setContentHeight(content.scrollHeight);
    updateHeight();

    const observer = new ResizeObserver(updateHeight);
    observer.observe(content);
    return () => observer.disconnect();
  }, []);

  return (
    <div className={`lp-faq-item ${isOpen ? "is-open" : ""}`}>
      <h3>
        <button id={triggerId} type="button" className="lp-faq-item__trigger" aria-expanded={isOpen} aria-controls={contentId} onClick={onToggle}>
          <span>{item.q}</span>
          <ChevronDown className="lp-faq-item__icon" aria-hidden="true" />
        </button>
      </h3>
      <div id={contentId} role="region" aria-labelledby={triggerId} aria-hidden={!isOpen} className="lp-faq-item__answer" style={{ height: isOpen ? contentHeight : 0 }}>
        <div ref={contentRef} className="lp-faq-item__answer-inner">
          <p>{item.a}</p>
        </div>
      </div>
    </div>
  );
}

export function FaqAccordion({ items }) {
  const [openIndex, setOpenIndex] = useState(null);

  return (
    <div className="lp-faq__accordion">
      {items.map((item, index) => (
        <FaqItem
          key={item.q}
          item={item}
          index={index}
          isOpen={openIndex === index}
          onToggle={() => setOpenIndex((current) => current === index ? null : index)}
        />
      ))}
    </div>
  );
}
