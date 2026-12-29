"use client";

import { useEffect, useRef } from "react";

interface Butterfly {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  depth: number;
  speed: number;
  beat: number;
  phase: number;
  angle: number;
  wait: number;
  resting: boolean;
  isBurst: boolean;
  isGuest: boolean;
}

/**
 * Column-clipped 60fps Canvas 2D butterfly flock faithfully tuned to the Pearl Chapel
 * motion model:
 * - 5 wandering butterflies (12% chance of 1.6x close-up depth) + 1 guide butterfly
 * - Pre-baked soft slate-blue blurred drop shadow sheet
 * - Scroll-velocity lift (`-lift * depth * 0.55`)
 * - Graceful perching on `#pc-hero-names`, `#pc-couple`, `#pc-venue-window`, `#pc-farewell-names`
 * - 26-butterfly celebratory rising burst triggered at farewell
 */
export function ButterflyCanvas({
  active,
  burstTrigger,
}: {
  active: boolean;
  burstTrigger: number;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const lastBurstRef = useRef(0);
  const spawnBurstRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    if (!active) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const img = new Image();
    img.src = "/pearl-chapel/butterfly.webp";

    // Pre-baked soft cast-shadow canvas (created once image loads)
    let shadowCanvas: HTMLCanvasElement | null = null;
    const buildShadow = () => {
      if (!img.naturalWidth) return;
      const pad = 26;
      const sc = document.createElement("canvas");
      sc.width = img.naturalWidth + pad * 2;
      sc.height = img.naturalHeight + pad * 2;
      const sctx = sc.getContext("2d");
      if (!sctx) return;
      sctx.shadowColor = "rgba(40,70,100,0.34)";
      sctx.shadowBlur = 22;
      sctx.shadowOffsetX = 0;
      sctx.shadowOffsetY = 0;
      sctx.drawImage(img, pad, pad);
      // Convert original silhouette into pure soft blue shadow
      sctx.globalCompositeOperation = "source-in";
      sctx.fillStyle = "rgba(40,70,100,0.34)";
      sctx.fillRect(0, 0, sc.width, sc.height);
      shadowCanvas = sc;
    };

    let width = canvas.clientWidth || 440;
    let height = window.innerHeight;
    let dpr = Math.min(2, window.devicePixelRatio || 1);

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(300, rect.width || 440);
      height = window.innerHeight;
      dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const rand = (a: number, b: number) => a + Math.random() * (b - a);

    const makeWander = (delay: number, isGuest = false): Butterfly => {
      const depth = isGuest ? 1 : Math.random() < 0.12 ? 1.6 : rand(0.55, 1.05);
      const fromLeft = Math.random() < 0.5;
      const startX = isGuest ? width * 0.78 : fromLeft ? -40 : width + 40;
      const startY = isGuest ? height * 0.62 : rand(height * 0.15, height * 0.85);
      const ang = fromLeft ? rand(-0.4, 0.4) : Math.PI + rand(-0.4, 0.4);
      const v = isGuest ? 72 : rand(40, 66) * (0.7 + depth * 0.4);
      return {
        x: startX,
        y: startY,
        vx: Math.cos(ang) * v,
        vy: Math.sin(ang) * v - 14,
        size: isGuest ? 48 : 46 * depth,
        depth,
        speed: v,
        beat: rand(8, 11),
        phase: Math.random() * 6.28,
        angle: ang + Math.PI / 2,
        wait: delay,
        resting: false,
        isBurst: false,
        isGuest,
      };
    };

    const flock: Butterfly[] = [
      ...Array.from({ length: 5 }, (_, i) => makeWander(0.8 + i * 0.9, false)),
      makeWander(0.3, true),
    ];

    spawnBurstRef.current = () => {
      for (let i = 0; i < 26; i++) {
        const depth = rand(0.65, 1.45);
        const speed = rand(95, 165);
        flock.push({
          x: rand(width * 0.08, width * 0.92),
          y: height + 40,
          vx: rand(-28, 28),
          vy: -speed,
          size: rand(34, 74),
          depth,
          speed,
          beat: rand(9, 13),
          phase: Math.random() * 6.28,
          angle: rand(-0.35, 0.35),
          wait: i * 0.12,
          resting: false,
          isBurst: true,
          isGuest: false,
        });
      }
    };

    let lastScrollY = window.scrollY;
    let rafId = 0;
    let prev = performance.now();
    let elapsed = 0;

    const getPerchTarget = (canvasLeft: number) => {
      const selectors: Array<{ sel: string; px: number; py: number }> =
        window.scrollY < 60
          ? [{ sel: "#pc-hero-names", px: 0.88, py: 0.28 }]
          : [
              { sel: "#pc-couple", px: 0.9, py: 0.24 },
              { sel: "#pc-venue-window", px: 0.93, py: 0.12 },
              { sel: "#pc-farewell-names", px: 0.82, py: 0.35 },
            ];
      for (const s of selectors) {
        const el = document.querySelector(s.sel);
        if (!el) continue;
        const r = el.getBoundingClientRect();
        if (r.top > height * 0.08 && r.top < height * 0.86) {
          return {
            x: r.left - canvasLeft + r.width * s.px,
            y: r.top + r.height * s.py,
          };
        }
      }
      return null;
    };

    const drawOne = (b: Butterfly, aspect: number) => {
      const flap = b.resting
        ? 0.66 + 0.34 * Math.sin(elapsed * 1.9 + b.phase)
        : 0.62 + 0.38 * Math.sin(elapsed * b.beat + b.phase);
      const drawW = b.size;
      const drawH = drawW * aspect;
      const halfSrcW = img.naturalWidth / 2;

      // Soft cast shadow
      if (shadowCanvas) {
        ctx.save();
        ctx.translate(b.x + (b.resting ? 3 : 8), b.y + (b.resting ? 4 : 14));
        ctx.rotate(b.angle);
        ctx.scale(flap * 0.95, 0.95);
        ctx.drawImage(shadowCanvas, -drawW * 0.62, -drawH * 0.62, drawW * 1.24, drawH * 1.24);
        ctx.restore();
      }

      // Main left & right wing halves flapping around thorax
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.rotate(b.angle);

      ctx.save();
      ctx.scale(flap, 1);
      ctx.drawImage(img, 0, 0, halfSrcW, img.naturalHeight, -drawW / 2, -drawH / 2, drawW / 2, drawH);
      ctx.restore();

      ctx.save();
      ctx.scale(flap, 1);
      ctx.drawImage(
        img,
        halfSrcW,
        0,
        halfSrcW,
        img.naturalHeight,
        0,
        -drawH / 2,
        drawW / 2,
        drawH,
      );
      ctx.restore();

      ctx.restore();
    };

    const loop = (now: number) => {
      const deltaMs = now - prev;
      if (deltaMs < 12) {
        rafId = requestAnimationFrame(loop);
        return;
      }
      prev = now;
      const dt = Math.min(0.05, deltaMs / 1000);
      elapsed += dt;

      const curScroll = window.scrollY;
      const lift = curScroll - lastScrollY;
      lastScrollY = curScroll;

      if (img.complete && img.naturalWidth > 0 && !shadowCanvas) {
        buildShadow();
      }

      const canvasLeft = canvas.getBoundingClientRect().left;
      const perch = getPerchTarget(canvasLeft);

      ctx.clearRect(0, 0, width, height);
      const ready = img.complete && img.naturalWidth > 0;
      const aspect = ready ? img.naturalHeight / img.naturalWidth : 0.7;

      for (let i = flock.length - 1; i >= 0; i--) {
        const b = flock[i];
        if (!b) continue;

        if (b.wait > 0) {
          if (!b.isBurst && Math.abs(lift) > 6) {
            b.wait = Math.min(b.wait, rand(0, 0.6));
          }
          b.wait -= dt;
          continue;
        }

        if (b.isGuest && perch) {
          const dx = perch.x - b.x;
          const dy = perch.y - b.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 3 || (b.resting && dist < 26)) {
            b.resting = true;
            b.x += dx * Math.min(1, dt * 14);
            b.y += dy * Math.min(1, dt * 14);
            b.angle += (0.28 - b.angle) * Math.min(1, dt * 8);
          } else {
            b.resting = false;
            const step = Math.min(dist, b.speed * 2.1 * dt);
            b.x += (dx / dist) * step;
            b.y += (dy / dist) * step;
            const targetA = Math.atan2(dy, dx) + Math.PI / 2;
            let diff = targetA - b.angle;
            while (diff > Math.PI) diff -= Math.PI * 2;
            while (diff < -Math.PI) diff += Math.PI * 2;
            b.angle += diff * Math.min(1, dt * 6);
          }
        } else if (b.isBurst) {
          b.x += (b.vx + Math.sin(elapsed * 2.4 + b.phase) * 26) * dt;
          b.y += b.vy * dt - lift * b.depth * 0.25;
          b.angle = Math.atan2(b.vy, b.vx + Math.sin(elapsed * 2.4 + b.phase) * 26) + Math.PI / 2;
          if (b.y < -90) {
            flock.splice(i, 1);
            continue;
          }
        } else {
          b.resting = false;
          const wobble = Math.sin(elapsed * 1.4 + b.phase) * 34;
          b.x += (b.vx + wobble * 0.25) * dt;
          b.y += b.vy * dt + Math.cos(elapsed * 1.1 + b.phase) * 16 * dt - lift * b.depth * 0.55;
          if (b.x < -70) b.x = width + 60;
          if (b.x > width + 70) b.x = -60;
          if (b.y < -70) b.y = height + 60;
          if (b.y > height + 70) b.y = -60;
          const targetA = Math.atan2(b.vy, b.vx + wobble * 0.25) + Math.PI / 2;
          let diff = targetA - b.angle;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          b.angle += diff * Math.min(1, dt * 5);
        }

        if (ready) drawOne(b, aspect);
      }

      rafId = requestAnimationFrame(loop);
    };

    window.addEventListener("resize", resize);
    rafId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      spawnBurstRef.current = null;
    };
  }, [active]);

  useEffect(() => {
    if (!active || burstTrigger === 0 || burstTrigger === lastBurstRef.current) return;
    lastBurstRef.current = burstTrigger;
    spawnBurstRef.current?.();
  }, [active, burstTrigger]);

  if (!active) return null;

  return <canvas id="pc-sky" ref={canvasRef} className="pc-sky-canvas" aria-hidden="true" />;
}
