"use client";

// Ported from the hero experiment. Additions: renders nothing under
// prefers-reduced-motion, and the draw loop pauses while the tab is hidden
// or the canvas is scrolled out of view.
import { useEffect, useRef, useState, type MutableRefObject } from "react";

type Petal = {
  kind: "petal" | "stamen";
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rot: number;
  spin: number;
  sway: number;
  swaySpeed: number;
  alpha: number;
  hue: string;
};

const COLORS = ["#e50914", "#ff1f26", "#b8000b", "#7a000b", "#e50914", "#f2ece4"];

/** Drifting spider-lily petals and long stamens on a 2D canvas layer. */
export default function PetalField({
  className = "",
  density = 1,
  surgeRef,
}: {
  className?: string;
  density?: number;
  surgeRef?: MutableRefObject<number>;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  // null until mounted (the server can't know the motion preference)
  const [motionOk, setMotionOk] = useState<boolean | null>(null);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setMotionOk(!mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    if (!motionOk) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = 1;
    let height = 1;
    let dpr = 1;
    let petals: Petal[] = [];

    const build = () => {
      const rect = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      const count = Math.round(Math.min(64, Math.max(14, (width * height) / 30000)) * density);
      petals = Array.from({ length: count }, (_, index) => {
        const random = (seed: number) => {
          const value = Math.sin((index + 1) * seed * 12.9898) * 43758.5453;
          return value - Math.floor(value);
        };
        const stamen = random(3.1) > 0.62;
        return {
          kind: stamen ? "stamen" : "petal",
          x: random(1.3) * width,
          y: random(2.7) * height,
          vx: (random(4.4) - 0.5) * 0.35,
          vy: 0.25 + random(5.9) * 0.75,
          size: stamen ? 16 + random(7.7) * 26 : 5 + random(8.3) * 8,
          rot: random(9.1) * Math.PI * 2,
          spin: (random(6.6) - 0.5) * 0.014,
          sway: random(11.3) * Math.PI * 2,
          swaySpeed: 0.006 + random(12.7) * 0.012,
          alpha: 0.3 + random(13.9) * 0.55,
          hue: COLORS[Math.floor(random(15.2) * COLORS.length)],
        };
      });
    };
    build();
    window.addEventListener("resize", build);

    let raf = 0;
    let inView = true;
    const running = () => inView && !document.hidden;

    const draw = () => {
      raf = 0;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);
      const surge = surgeRef ? surgeRef.current : 0;
      for (const petal of petals) {
        petal.sway += petal.swaySpeed;
        petal.x += petal.vx + Math.sin(petal.sway) * 0.45 + surge * (petal.x - width / 2) * 0.02;
        petal.y += petal.vy * (1 + surge * 6) - surge * 2.4;
        petal.rot += petal.spin * (1 + surge * 5);
        if (petal.y > height + 40) {
          petal.y = -30;
          petal.x = (petal.x + width * 0.37) % width;
        }
        if (petal.y < -60) petal.y = height + 20;
        if (petal.x > width + 40) petal.x = -30;
        if (petal.x < -40) petal.x = width + 30;
        ctx.save();
        ctx.translate(petal.x, petal.y);
        ctx.rotate(petal.rot);
        ctx.globalAlpha = Math.min(1, petal.alpha + surge * 0.4);
        if (petal.kind === "petal") {
          ctx.fillStyle = petal.hue;
          ctx.beginPath();
          ctx.moveTo(0, -petal.size);
          ctx.quadraticCurveTo(petal.size * 0.62, -petal.size * 0.1, 0, petal.size);
          ctx.quadraticCurveTo(-petal.size * 0.62, petal.size * 0.1, 0, -petal.size);
          ctx.fill();
        } else {
          ctx.strokeStyle = petal.hue;
          ctx.lineWidth = 1;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.quadraticCurveTo(petal.size * 0.35, -petal.size * 0.35, petal.size, -petal.size * 0.82);
          ctx.stroke();
          ctx.fillStyle = petal.hue;
          ctx.beginPath();
          ctx.arc(petal.size, -petal.size * 0.82, 1.7, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
      if (running()) raf = window.requestAnimationFrame(draw);
    };
    const resume = () => {
      if (!raf && running()) raf = window.requestAnimationFrame(draw);
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
        resume();
      },
      { threshold: 0.01 }
    );
    observer.observe(canvas);
    document.addEventListener("visibilitychange", resume);
    resume();

    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      observer.disconnect();
      document.removeEventListener("visibilitychange", resume);
      window.removeEventListener("resize", build);
    };
  }, [motionOk, density, surgeRef]);

  if (!motionOk) return null;
  return <canvas ref={canvasRef} className={`petal-field ${className}`} aria-hidden="true" />;
}
