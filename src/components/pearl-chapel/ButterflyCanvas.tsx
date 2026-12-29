"use client";

import { useEffect, useRef } from "react";

interface ButterflyAgent {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  phase: number;
  flapSpeed: number;
  angle: number;
  targetAngle: number;
  opacity: number;
  perching: boolean;
  perchTimer: number;
  perchCooldown: number;
  perchEl: Element | null;
  perchOffsetX: number;
  perchOffsetY: number;
  isBurst: boolean;
}

/**
 * 60fps Canvas 2D butterfly flock rendered with our watercolor butterfly.webp.
 * - Splits the image along its midline so left & right wings flap smoothly in 3D
 *   foreshortening with a soft cast shadow underneath.
 * - Reacts to scroll velocity with gentle upward lift.
 * - Occasionally perches delicately on `[data-perch="name"]` couple names.
 * - Emits a celebratory flutter burst when `burstTrigger` increments at farewell.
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

    let rafId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let lastScrollY = window.scrollY;
    let scrollBoost = 0;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const makeAgent = (isBurst = false): ButterflyAgent => {
      const originX = isBurst ? width * 0.5 + (Math.random() - 0.5) * 140 : Math.random() * width;
      const originY = isBurst
        ? height * 0.55 + (Math.random() - 0.5) * 80
        : Math.random() * height;
      const speed = isBurst ? 1.4 + Math.random() * 2.2 : 0.4 + Math.random() * 0.65;
      const dir = isBurst ? Math.random() * Math.PI * 2 : Math.random() * Math.PI * 2;
      return {
        x: originX,
        y: originY,
        vx: Math.cos(dir) * speed,
        vy: Math.sin(dir) * speed - (isBurst ? 1.1 : 0.15),
        size: (isBurst ? 22 : 24) + Math.random() * (isBurst ? 16 : 18),
        phase: Math.random() * Math.PI * 2,
        flapSpeed: isBurst ? 0.28 + Math.random() * 0.14 : 0.14 + Math.random() * 0.1,
        angle: dir + Math.PI / 2,
        targetAngle: dir + Math.PI / 2,
        opacity: isBurst ? 0.95 : 0.72 + Math.random() * 0.24,
        perching: false,
        perchTimer: 0,
        perchCooldown: 240 + Math.random() * 360,
        perchEl: null,
        perchOffsetX: 0,
        perchOffsetY: 0,
        isBurst,
      };
    };

    const count = width < 640 ? 6 : 9;
    const flock: ButterflyAgent[] = Array.from({ length: count }, () => makeAgent(false));

    spawnBurstRef.current = () => {
      for (let i = 0; i < 8; i++) {
        flock.push(makeAgent(true));
      }
      if (flock.length > 22) {
        flock.splice(0, flock.length - 22);
      }
    };

    const onScroll = () => {
      const delta = Math.abs(window.scrollY - lastScrollY);
      lastScrollY = window.scrollY;
      scrollBoost = Math.min(3.2, scrollBoost + delta * 0.015);
    };

    window.addEventListener("resize", resize);
    window.addEventListener("scroll", onScroll, { passive: true });

    let lastTime = performance.now();

    const drawButterfly = (b: ButterflyAgent, ready: boolean) => {
      if (!ready) return;
      const flap = b.perching
        ? 0.42 + Math.sin(b.phase * 0.25) * 0.24
        : 0.2 + Math.abs(Math.sin(b.phase)) * 0.8;
      const aspect = img.naturalHeight / (img.naturalWidth || 1);
      const drawW = b.size;
      const drawH = drawW * aspect;
      const halfSrcW = img.naturalWidth / 2;

      ctx.save();
      ctx.globalAlpha = b.opacity;

      // Soft drop shadow floating slightly below butterfly
      ctx.save();
      ctx.translate(b.x + 6, b.y + (b.perching ? 3 : 10));
      ctx.rotate(b.angle);
      ctx.scale(flap * 0.92, 0.92);
      ctx.fillStyle = "rgba(39, 67, 95, 0.14)";
      ctx.beginPath();
      ctx.ellipse(0, 0, drawW * 0.46, drawH * 0.4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Main left & right wing halves flapping around the center thorax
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

    const tick = (now: number) => {
      const dt = Math.min(2, (now - lastTime) / 16.67);
      lastTime = now;
      scrollBoost *= Math.pow(0.92, dt);

      ctx.clearRect(0, 0, width, height);
      const ready = img.complete && img.naturalWidth > 0;

      const perchCandidates = ready ? document.querySelectorAll('[data-perch="name"]') : null;

      for (let i = flock.length - 1; i >= 0; i--) {
        const b = flock[i];
        if (!b) continue;

        if (b.perching && b.perchEl) {
          const rect = b.perchEl.getBoundingClientRect();
          if (rect.top < -40 || rect.bottom > height + 40) {
            b.perching = false;
            b.perchEl = null;
          } else {
            b.x = rect.left + b.perchOffsetX;
            b.y = rect.top + b.perchOffsetY;
            b.phase += b.flapSpeed * dt;
            b.perchTimer -= dt;
            if (b.perchTimer <= 0 || scrollBoost > 0.8) {
              b.perching = false;
              b.perchEl = null;
              b.perchCooldown = 360 + Math.random() * 480;
              b.vy = -1.2 - Math.random() * 0.8;
              b.vx = (Math.random() - 0.5) * 1.4;
            }
          }
        } else {
          b.phase += (b.flapSpeed + scrollBoost * 0.06) * dt;
          b.vx += Math.sin(b.phase * 0.22 + i) * 0.03 * dt;
          b.vy += (Math.cos(b.phase * 0.17 + i) * 0.025 - scrollBoost * 0.04) * dt;

          const speed = Math.hypot(b.vx, b.vy);
          const maxSpd = b.isBurst ? 3.2 : 1.35 + scrollBoost * 0.4;
          if (speed > maxSpd) {
            b.vx = (b.vx / speed) * maxSpd;
            b.vy = (b.vy / speed) * maxSpd;
          }

          b.x += b.vx * dt;
          b.y += b.vy * dt;

          if (b.isBurst) {
            b.opacity -= 0.004 * dt;
            if (b.opacity <= 0.02 || b.y < -60) {
              flock.splice(i, 1);
              continue;
            }
          } else {
            if (b.x < -40) b.x = width + 36;
            if (b.x > width + 40) b.x = -36;
            if (b.y < -40) b.y = height + 36;
            if (b.y > height + 40) b.y = -36;
          }

          b.targetAngle = Math.atan2(b.vy, b.vx) + Math.PI / 2;
          let diff = b.targetAngle - b.angle;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          b.angle += diff * 0.12 * dt;

          b.perchCooldown -= dt;
          if (!b.isBurst && b.perchCooldown <= 0 && perchCandidates && perchCandidates.length > 0) {
            for (const el of perchCandidates) {
              const r = el.getBoundingClientRect();
              if (r.top > 90 && r.bottom < height - 90 && r.width > 80) {
                const dist = Math.hypot(b.x - (r.left + r.width * 0.5), b.y - (r.top + r.height * 0.4));
                if (dist < 140) {
                  b.perching = true;
                  b.perchEl = el;
                  b.perchOffsetX = r.width * (0.18 + Math.random() * 0.64);
                  b.perchOffsetY = r.height * (0.15 + Math.random() * 0.42);
                  b.perchTimer = 180 + Math.random() * 180;
                  break;
                }
              }
            }
          }
        }

        drawButterfly(b, ready);
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("scroll", onScroll);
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
