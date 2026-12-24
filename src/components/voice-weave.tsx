"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

const GOLD = "#f2b42c";
const LEAF = "#2fa676";
const CLAY = "#e0603f";
const PALE = "#f7ecd0";

/** Which thread shows at a given column and distance from the centre row. */
function thread(col: number, ring: number) {
  const block = Math.floor(col / 4) % 4;
  const step = col % 4;
  if (block === 0) return ring % 2 ? GOLD : CLAY;
  if (block === 1) return (step + ring) % 2 ? LEAF : GOLD;
  if (block === 2) return ring % 3 === 0 ? PALE : GOLD;
  return (step + ring) % 3 === 0 ? CLAY : LEAF;
}

/** Kasa's voice meter: speech weaves a strip of kente, louder sound making a wider cloth. */
export function VoiceWeave({ level, rows = 9, cell = 12, idle = 0.12, className }: { level: () => number; rows?: number; cell?: number; idle?: number; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const levelRef = useRef(level);
  useEffect(() => {
    levelRef.current = level;
  }, [level]);

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d")!;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let history: number[] = [];
    let offset = 0;
    let frame = 0;
    let last = 0;

    const draw = () => {
      const width = canvas.clientWidth;
      const ratio = Math.min(2, devicePixelRatio);
      const height = rows * cell;
      if (canvas.width !== Math.round(width * ratio)) {
        canvas.width = Math.round(width * ratio);
        canvas.height = Math.round(height * ratio);
      }
      const cols = Math.ceil(width / cell);
      while (history.length < cols) history.unshift(idle + 0.28 * idle * Math.sin(history.length / 2));
      history = history.slice(-cols);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      ctx.clearRect(0, 0, width, height);
      const mid = (rows - 1) / 2;
      history.forEach((value, i) => {
        const reach = value * (mid + 0.5);
        for (let r = 0; r < rows; r++) {
          const ring = Math.abs(r - mid);
          const lit = ring <= reach;
          ctx.globalAlpha = lit ? 1 : 0.1;
          ctx.fillStyle = lit ? thread(i + offset, Math.round(ring)) : PALE;
          ctx.fillRect(i * cell, r * cell, cell - 2, cell - 2);
        }
      });
    };

    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      if (now - last < 55) return;
      last = now;
      const wave = idle * (1 + 0.6 * Math.sin(now / 420) * Math.sin(now / 1130));
      history.push(Math.max(wave, Math.min(1, levelRef.current())));
      offset = (offset + 1) % 4800;
      draw();
    };

    draw();
    const observer = new ResizeObserver(draw);
    observer.observe(canvas);
    if (!still) frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [rows, cell, idle]);

  return <canvas ref={ref} aria-hidden className={cn("block w-full", className)} style={{ height: rows * cell }} />;
}
