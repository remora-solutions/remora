"use client";

import { useEffect, useRef } from "react";

const STEP = 6, MAX = 40;

export default function Snow() {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas.getContext("2d");
    let w, h, pile, frame, ball = null;
    let bits = [];

    const resize = () => {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
      pile = Array(Math.ceil(w / STEP) + 1).fill(4);
    };
    resize();

    const flakes = Array.from({ length: 70 }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: 1 + Math.random() * 2,
      s: 0.3 + Math.random() * 0.6,
    }));

    const add = (x, amount) => {
      const i = Math.round(x / STEP);
      for (let k = -3; k <= 3; k++) {
        if (pile[i + k] !== undefined)
          pile[i + k] = Math.max(0, Math.min(MAX, pile[i + k] + amount * (1 - Math.abs(k) / 4)));
      }
    };
    const nearPile = (e) => e.clientY > h - (pile[Math.round(e.clientX / STEP)] || 0) - 15;

    const down = (e) => {
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      if (e.target.closest("a, button, input, textarea") || !nearPile(e)) return;
      e.preventDefault();
      add(e.clientX, -15);
      ball = { x: e.clientX, y: e.clientY, vx: 0, vy: 0, held: true };
    };
    const move = (e) => {
      if (ball?.held) {
        ball.vx = e.clientX - ball.x;
        ball.vy = e.clientY - ball.y;
        ball.x = e.clientX;
        ball.y = e.clientY;
      } else if (nearPile(e)) add(e.clientX, -3); // brush snow away
    };
    const up = () => ball && (ball.held = false);

    const burst = () => {
      for (let i = 0; i < 25; i++)
        bits.push({ x: ball.x, y: ball.y, vx: Math.random() * 8 - 4, vy: Math.random() * -6, life: 40 });
      add(ball.x, 8);
      ball = null;
    };

    const dot = (x, y, r, color) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    };

    const draw = () => {
      ctx.clearRect(0, 0, w, h);

      for (const f of flakes) {
        f.y += f.s;
        f.x += Math.sin(f.y / 40) * 0.3;
        if (f.y >= h - (pile[Math.round(f.x / STEP)] || 0)) {
          add(f.x, 0.6);
          f.y = -5;
          f.x = Math.random() * w;
        }
        dot(f.x, f.y, f.r, "rgba(130,170,220,0.7)");
      }

      ctx.beginPath();
      ctx.moveTo(0, h);
      pile.forEach((p, i) => ctx.lineTo(i * STEP, h - p));
      ctx.lineTo(w, h);
      ctx.fillStyle = "#e8f1fc";
      ctx.fill();

      if (ball) {
        if (!ball.held) {
          ball.vy += 0.5;
          ball.x += ball.vx;
          ball.y += ball.vy;
        }
        dot(ball.x, ball.y, 16, "#cfe0f5");
        dot(ball.x - 3, ball.y - 3, 12, "#f4f9ff");
        if (!ball.held && (ball.x < 0 || ball.x > w || ball.y > h - 10)) burst();
      }

      bits = bits.filter((b) => b.life-- > 0);
      for (const b of bits) {
        b.vy += 0.3;
        b.x += b.vx;
        b.y += b.vy;
        dot(b.x, b.y, 3, "#b9d0ee");
      }
      frame = requestAnimationFrame(draw);
    };
    draw();

    const events = { resize, pointerdown: down, pointermove: move, pointerup: up, pointercancel: up };
    for (const [name, fn] of Object.entries(events)) window.addEventListener(name, fn);

    return () => {
      cancelAnimationFrame(frame);
      for (const [name, fn] of Object.entries(events)) window.removeEventListener(name, fn);
    };
  }, []);

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex: 9999 }}
    />
  );
}
