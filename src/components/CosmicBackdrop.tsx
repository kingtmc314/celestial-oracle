'use client';

import React, { useEffect, useRef } from 'react';

interface Star {
  x: number;
  y: number;
  r: number;
  a: number;
  ph: number;
  sp: number;
  d: number;
}

interface Shooter {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
}

/** Fullscreen twinkling starfield with mouse parallax, shooting stars and a personal aura nebula. */
export function CosmicBackdrop({ motionOn, tint }: { motionOn: boolean; tint: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const tintRef = useRef(tint);
  tintRef.current = tint;

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let w = 0;
    let h = 0;
    let raf = 0;
    let stars: Star[] = [];
    const shooters: Shooter[] = [];
    let mx = 0;
    let my = 0;
    let tx = 0;
    let ty = 0;
    let nextShoot = performance.now() + 2500;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.min(190, Math.floor((w * h) / 8500));
      stars = Array.from({ length: n }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        r: Math.random() * 1.3 + 0.25,
        a: Math.random() * 0.6 + 0.25,
        ph: Math.random() * 6.28,
        sp: Math.random() * 1.2 + 0.4,
        d: Math.random() * 0.9 + 0.1,
      }));
    };

    const draw = (t: number) => {
      ctx.clearRect(0, 0, w, h);

      // Personal aura nebula
      const g = ctx.createRadialGradient(w * 0.5, -h * 0.05, 0, w * 0.5, -h * 0.05, Math.max(w, h) * 0.7);
      g.addColorStop(0, `rgba(${tintRef.current},0.16)`);
      g.addColorStop(1, `rgba(${tintRef.current},0)`);
      ctx.globalAlpha = 1;
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);

      mx += (tx - mx) * 0.04;
      my += (ty - my) * 0.04;

      for (const s of stars) {
        const tw = motionOn ? 0.55 + 0.45 * Math.sin((t / 1000) * s.sp + s.ph) : 1;
        ctx.globalAlpha = s.a * tw;
        ctx.fillStyle = s.d > 0.7 ? '#f8e7bc' : '#cbd5e1';
        ctx.beginPath();
        ctx.arc(s.x + mx * s.d * 18, s.y + my * s.d * 18, s.r, 0, 6.283);
        ctx.fill();
      }

      if (motionOn) {
        if (t > nextShoot) {
          shooters.push({
            x: Math.random() * w * 0.8 + w * 0.2,
            y: Math.random() * h * 0.4,
            vx: -(6 + Math.random() * 4),
            vy: 3 + Math.random() * 2.5,
            life: 1,
          });
          nextShoot = t + 4500 + Math.random() * 6000;
        }
        for (let i = shooters.length - 1; i >= 0; i--) {
          const s = shooters[i];
          s.x += s.vx;
          s.y += s.vy;
          s.life -= 0.016;
          if (s.life <= 0) {
            shooters.splice(i, 1);
            continue;
          }
          const grad = ctx.createLinearGradient(s.x, s.y, s.x - s.vx * 9, s.y - s.vy * 9);
          grad.addColorStop(0, `rgba(248,231,188,${s.life})`);
          grad.addColorStop(1, 'rgba(248,231,188,0)');
          ctx.globalAlpha = 1;
          ctx.strokeStyle = grad;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(s.x, s.y);
          ctx.lineTo(s.x - s.vx * 9, s.y - s.vy * 9);
          ctx.stroke();
        }
      }
      ctx.globalAlpha = 1;
    };

    const loop = (t: number) => {
      if (!document.hidden) draw(t);
      raf = requestAnimationFrame(loop);
    };

    const onMove = (e: MouseEvent) => {
      tx = (e.clientX / Math.max(1, w) - 0.5) * 2;
      ty = (e.clientY / Math.max(1, h) - 0.5) * 2;
    };

    resize();
    window.addEventListener('resize', resize);
    if (motionOn) {
      window.addEventListener('mousemove', onMove, { passive: true });
      raf = requestAnimationFrame(loop);
    } else {
      draw(0);
    }

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', onMove);
    };
  }, [motionOn]);

  return <canvas ref={ref} aria-hidden className="no-print pointer-events-none fixed inset-0 z-0" />;
}
