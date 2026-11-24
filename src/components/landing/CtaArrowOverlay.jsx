"use client";

import { useEffect, useRef } from "react";

const MAX_ALPHA = 0.78;
const CLOSE_ALPHA = 0.6;
const POINTER_EASE = 0.28;
const OPACITY_EASE = 0.22;

function hexToRgbString(color) {
  const match = /^#([0-9a-f]{6})$/i.exec(color.trim());
  if (!match) return "17, 19, 24";

  const value = Number.parseInt(match[1], 16);
  return `${(value >> 16) & 255}, ${(value >> 8) & 255}, ${value & 255}`;
}

export function CtaArrowOverlay() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const section = canvas?.closest("[data-arrow-cta]");
    const target = section?.querySelector("[data-arrow-cta-target]");
    const context = canvas?.getContext("2d");
    if (!canvas || !section || !target || !context) return undefined;

    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    const inkRgb = hexToRgbString(getComputedStyle(section).getPropertyValue("--lp-ink"));
    let frameId = 0;
    let width = 0;
    let height = 0;
    let visible = false;
    let inside = false;
    let hasPointer = false;
    let pointerHasMoved = false;
    let opacity = 0;
    let opacityTarget = 0;
    const pointer = { x: 0, y: 0 };
    const rendered = { x: 0, y: 0 };
    const lastClient = { x: 0, y: 0, valid: false };

    const canDraw = () => finePointer.matches && visible;

    const clear = () => {
      if (!width || !height) return;
      context.clearRect(0, 0, width, height);
    };

    const releaseCanvas = () => {
      if (frameId) cancelAnimationFrame(frameId);
      frameId = 0;
      width = 0;
      height = 0;
      canvas.width = 0;
      canvas.height = 0;
      canvas.style.removeProperty("width");
      canvas.style.removeProperty("height");
      inside = false;
      hasPointer = false;
      opacity = 0;
      opacityTarget = 0;
    };

    const resizeCanvas = () => {
      if (!visible || !finePointer.matches) {
        releaseCanvas();
        return;
      }

      const rect = section.getBoundingClientRect();
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
    };

    const drawArrow = () => {
      clear();
      if (!hasPointer || opacity <= 0.01 || !canDraw()) return;

      const sectionRect = section.getBoundingClientRect();
      const targetRect = target.getBoundingClientRect();
      const buttonX = targetRect.left - sectionRect.left + targetRect.width / 2;
      const buttonY = targetRect.top - sectionRect.top + targetRect.height / 2;
      const approach = Math.atan2(buttonY - rendered.y, buttonX - rendered.x);
      const targetX = buttonX - Math.cos(approach) * (targetRect.width / 2 + 14);
      const targetY = buttonY - Math.sin(approach) * (targetRect.height / 2 + 14);
      const distance = Math.hypot(targetX - rendered.x, targetY - rendered.y);
      const distanceOpacity = Math.min(MAX_ALPHA, CLOSE_ALPHA + Math.min(MAX_ALPHA - CLOSE_ALPHA, distance / 1400));
      const alpha = distanceOpacity * opacity;
      if (alpha <= 0.01) return;

      const midpointX = (rendered.x + targetX) / 2;
      const midpointY = (rendered.y + targetY) / 2;
      const bend = Math.min(200, distance * 0.5);
      const verticalOffset = Math.max(-1, Math.min(1, (rendered.y - targetY) / 200));
      const controlX = midpointX;
      const controlY = midpointY + bend * verticalOffset;

      context.save();
      context.strokeStyle = `rgba(${inkRgb}, ${alpha})`;
      context.lineWidth = 1.5;
      context.lineCap = "round";
      context.setLineDash([10, 6]);
      context.beginPath();
      context.moveTo(rendered.x, rendered.y);
      context.quadraticCurveTo(controlX, controlY, targetX, targetY);
      context.stroke();

      const headAngle = Math.atan2(targetY - controlY, targetX - controlX);
      const headLength = 10;
      const spread = Math.PI / 6;
      context.setLineDash([]);
      context.beginPath();
      context.moveTo(targetX, targetY);
      context.lineTo(targetX - headLength * Math.cos(headAngle - spread), targetY - headLength * Math.sin(headAngle - spread));
      context.moveTo(targetX, targetY);
      context.lineTo(targetX - headLength * Math.cos(headAngle + spread), targetY - headLength * Math.sin(headAngle + spread));
      context.stroke();
      context.restore();
    };

    const queueDraw = () => {
      if (frameId || !canDraw()) return;
      frameId = requestAnimationFrame(function tick() {
        frameId = 0;
        const deltaX = pointer.x - rendered.x;
        const deltaY = pointer.y - rendered.y;
        rendered.x += deltaX * POINTER_EASE;
        rendered.y += deltaY * POINTER_EASE;
        opacity += (opacityTarget - opacity) * OPACITY_EASE;

        if (Math.abs(opacityTarget - opacity) < 0.005) opacity = opacityTarget;
        if (Math.abs(pointer.x - rendered.x) < 0.2) rendered.x = pointer.x;
        if (Math.abs(pointer.y - rendered.y) < 0.2) rendered.y = pointer.y;

        drawArrow();

        const stillMoving = inside || Math.abs(opacityTarget - opacity) > 0.005 || Math.abs(pointer.x - rendered.x) > 0.2 || Math.abs(pointer.y - rendered.y) > 0.2;
        if (stillMoving) frameId = requestAnimationFrame(tick);
      });
    };

    const showDefaultArrow = () => {
      if (!canDraw()) return;

      const sectionRect = section.getBoundingClientRect();
      const targetRect = target.getBoundingClientRect();
      pointer.x = Math.max(84, width * 0.12);
      pointer.y = targetRect.top - sectionRect.top + targetRect.height / 2 - 24;
      if (!hasPointer) {
        rendered.x = pointer.x;
        rendered.y = pointer.y;
        hasPointer = true;
      }
      inside = true;
      opacityTarget = 1;
      queueDraw();
    };

    const syncPointer = () => {
      if (!lastClient.valid) {
        if (!pointerHasMoved) showDefaultArrow();
        else if (inside) {
          inside = false;
          opacityTarget = 0;
          queueDraw();
        }
        return;
      }

      const rect = section.getBoundingClientRect();
      const x = lastClient.x - rect.left;
      const y = lastClient.y - rect.top;
      const inViewport = lastClient.x >= 0 && lastClient.x <= window.innerWidth && lastClient.y >= 0 && lastClient.y <= window.innerHeight;
      const overSection = canDraw() && inViewport && x >= 0 && x <= rect.width && y >= 0 && y <= rect.height;

      if (!overSection) {
        if (inside) {
          inside = false;
          opacityTarget = 0;
          queueDraw();
        }
        return;
      }

      pointer.x = x;
      pointer.y = y;
      if (!hasPointer) {
        rendered.x = x;
        rendered.y = y;
        hasPointer = true;
      }
      inside = true;
      opacityTarget = 1;
      queueDraw();
    };

    const handlePointerMove = (event) => {
      if (event.pointerType && event.pointerType !== "mouse" && event.pointerType !== "pen") return;

      lastClient.x = event.clientX;
      lastClient.y = event.clientY;
      lastClient.valid = true;
      pointerHasMoved = true;
      syncPointer();
    };

    const handlePointerLeave = () => {
      lastClient.valid = false;
      inside = false;
      opacityTarget = 0;
      queueDraw();
    };

    const handlePreferenceChange = () => {
      if (!canDraw()) {
        releaseCanvas();
      } else {
        resizeCanvas();
        syncPointer();
      }
    };

    const resizeObserver = new ResizeObserver(() => {
      if (!visible || !finePointer.matches) {
        releaseCanvas();
        return;
      }
      resizeCanvas();
      syncPointer();
    });
    resizeObserver.observe(section);
    resizeObserver.observe(target);

    const intersectionObserver = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (!visible) {
        releaseCanvas();
      } else {
        resizeCanvas();
        syncPointer();
      }
    });
    intersectionObserver.observe(section);

    releaseCanvas();
    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("scroll", syncPointer, { passive: true });
    document.addEventListener("pointerleave", handlePointerLeave);
    window.addEventListener("blur", handlePointerLeave);
    finePointer.addEventListener("change", handlePreferenceChange);

    return () => {
      if (frameId) cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("scroll", syncPointer);
      document.removeEventListener("pointerleave", handlePointerLeave);
      window.removeEventListener("blur", handlePointerLeave);
      finePointer.removeEventListener("change", handlePreferenceChange);
      clear();
    };
  }, []);

  return <canvas ref={canvasRef} width={0} height={0} className="lp-arrow-cta__canvas" aria-hidden="true" />;
}

export default CtaArrowOverlay;
