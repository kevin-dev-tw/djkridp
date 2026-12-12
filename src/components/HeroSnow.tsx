import { useEffect, useRef } from 'react';

interface Flake {
  x: number;
  y: number;
  r: number;
  vy: number;
  vx: number;
  phase: number;
  sway: number;
  alpha: number;
  crystal: boolean;
  rot: number;
  vRot: number;
  accent: boolean;
}

function isLightTheme(): boolean {
  const attr = document.documentElement.getAttribute('data-theme');
  if (attr === 'light' || attr === 'dark') return attr === 'light';
  return window.matchMedia?.('(prefers-color-scheme: light)').matches ?? false;
}

function drawCrystal(ctx: CanvasRenderingContext2D, r: number) {
  ctx.beginPath();
  for (let i = 0; i < 3; i++) {
    const a = (i * Math.PI) / 3;
    const dx = Math.cos(a) * r;
    const dy = Math.sin(a) * r;
    ctx.moveTo(-dx, -dy);
    ctx.lineTo(dx, dy);
  }
  ctx.stroke();
}

/**
 * Lightweight December snowfall overlay confined to the Hero section.
 * Pauses automatically offscreen, in hidden tabs, and under reduced motion.
 */
export default function HeroSnow() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const parent = canvas?.parentElement;
    if (!canvas || !parent) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let width = 0;
    let height = 0;
    let dpr = 1;
    let flakes: Flake[] = [];
    let rafId = 0;
    let inView = true;
    let lastTime = 0;
    let light = isLightTheme();

    const makeFlake = (randomY: boolean): Flake => {
      const r = 1.4 + Math.random() * 3.4;
      const crystal = r >= 3.3 && Math.random() < 0.38;
      return {
        x: Math.random() * width,
        y: randomY ? Math.random() * height : -10 - Math.random() * 30,
        r,
        vy: 26 + r * 14 + Math.random() * 14,
        vx: (Math.random() - 0.5) * 10,
        phase: Math.random() * Math.PI * 2,
        sway: 10 + Math.random() * 18,
        alpha: 0.25 + Math.random() * 0.5,
        crystal,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.7,
        accent: Math.random() < 0.22,
      };
    };

    const resize = () => {
      const rect = parent.getBoundingClientRect();
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      const targetCount = Math.min(60, Math.max(24, Math.round((width * height) / 22000)));
      if (!flakes.length) {
        flakes = Array.from({ length: targetCount }, () => makeFlake(true));
      } else if (flakes.length < targetCount) {
        while (flakes.length < targetCount) flakes.push(makeFlake(true));
      } else if (flakes.length > targetCount) {
        flakes.length = targetCount;
      }
    };

    const renderFrame = (dt: number, elapsed: number) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      const baseRgb = light ? '120, 113, 108' : '244, 244, 240';
      const accentRgb = light ? '185, 28, 28' : '232, 196, 104';

      for (const f of flakes) {
        if (dt > 0) {
          f.y += f.vy * dt;
          f.x += (f.vx + Math.sin(elapsed * 0.9 + f.phase) * f.sway) * dt;
          f.rot += f.vRot * dt;

          if (f.y > height + 12) {
            f.y = -10;
            f.x = Math.random() * width;
          }
          if (f.x < -16) f.x = width + 12;
          else if (f.x > width + 16) f.x = -12;
        }

        const rgb = f.accent ? accentRgb : baseRgb;
        ctx.globalAlpha = f.alpha;

        if (f.crystal) {
          ctx.save();
          ctx.translate(f.x, f.y);
          ctx.rotate(f.rot);
          ctx.strokeStyle = `rgb(${rgb})`;
          ctx.lineWidth = 1.1;
          drawCrystal(ctx, f.r + 1.4);
          ctx.restore();
        } else {
          ctx.fillStyle = `rgb(${rgb})`;
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
    };

    const stop = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      lastTime = 0;
    };

    const loop = (now: number) => {
      if (!inView || document.hidden || reducedQuery.matches) {
        stop();
        return;
      }
      const dt = lastTime ? Math.min(0.05, (now - lastTime) / 1000) : 0.016;
      lastTime = now;
      renderFrame(dt, now / 1000);
      rafId = requestAnimationFrame(loop);
    };

    const start = () => {
      if (reducedQuery.matches) {
        renderFrame(0, 0);
        return;
      }
      if (!rafId && inView && !document.hidden) {
        lastTime = 0;
        rafId = requestAnimationFrame(loop);
      }
    };

    resize();
    start();

    const onTheme = () => {
      light = isLightTheme();
      if (reducedQuery.matches) renderFrame(0, 0);
    };
    const onVisibility = () => (document.hidden ? stop() : start());
    const onMotionChange = () => (reducedQuery.matches ? (stop(), renderFrame(0, 0)) : start());

    const io = new IntersectionObserver(entries => {
      inView = entries[0]?.isIntersecting ?? true;
      if (inView) start();
      else stop();
    }, { threshold: 0.01 });
    io.observe(parent);

    window.addEventListener('resize', resize, { passive: true });
    document.addEventListener('themechange', onTheme);
    document.addEventListener('visibilitychange', onVisibility);
    reducedQuery.addEventListener('change', onMotionChange);
    const schemeQuery = window.matchMedia('(prefers-color-scheme: light)');
    schemeQuery.addEventListener('change', onTheme);

    return () => {
      stop();
      io.disconnect();
      window.removeEventListener('resize', resize);
      document.removeEventListener('themechange', onTheme);
      document.removeEventListener('visibilitychange', onVisibility);
      reducedQuery.removeEventListener('change', onMotionChange);
      schemeQuery.removeEventListener('change', onTheme);
    };
  }, []);

  return <canvas ref={canvasRef} className="hero-snow" aria-hidden="true" />;
}
