"use client";

import { useEffect, useRef } from "react";

const SIZE = 48;

export default function Snowball() {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    let x = 24, y = window.innerHeight - SIZE - 24;
    let vx = 0, vy = 0, angle = 0, held = false, frame;

    const down = (e) => {
      held = true;
      vx = vy = 0;
      el.setPointerCapture(e.pointerId);
    };
    const move = (e) => {
      if (!held) return;
      const nx = e.clientX - SIZE / 2;
      const ny = e.clientY - SIZE / 2;
      vx = nx - x;
      vy = ny - y;
      x = nx;
      y = ny;
    };
    const up = () => (held = false);

    const tick = () => {
      const maxX = document.documentElement.clientWidth - SIZE;
      const maxY = window.innerHeight - SIZE - 8;

      if (!held) {
        vy += 0.6; // gravity
        x += vx;
        y += vy;
        if (x < 0 || x > maxX) vx *= -0.7;
        if (y > maxY) {
          vy *= -0.6;
          vx *= 0.97;
        }
        angle += vx * 2;
      }
      x = Math.max(0, Math.min(x, maxX));
      y = Math.max(0, Math.min(y, maxY));
      el.style.transform = `translate(${x}px, ${y}px) rotate(${angle}deg)`;
      frame = requestAnimationFrame(tick);
    };

    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    tick();

    return () => {
      cancelAnimationFrame(frame);
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
    };
  }, []);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        width: SIZE,
        height: SIZE,
        borderRadius: "50%",
        background: "radial-gradient(circle at 35% 30%, #fff, #dbeafe 60%, #93b4dc)",
        boxShadow: "0 4px 12px rgba(60, 100, 160, 0.3)",
        cursor: "grab",
        touchAction: "none",
        zIndex: 10000,
      }}
    />
  );
}
