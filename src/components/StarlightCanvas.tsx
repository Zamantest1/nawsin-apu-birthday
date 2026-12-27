import { useEffect, useRef } from 'react';

interface Firefly {
  x: number;
  y: number;
  r: number;
  baseAlpha: number;
  phase: number;
  speedY: number;
  driftX: number;
  depth: number;
}

/**
 * Lightweight 60fps atmospheric bokeh & golden firefly canvas with subtle
 * pointer reactivity and scroll parallax.
 */
export function StarlightCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let pointerX = width * 0.5;
    let pointerY = height * 0.35;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const count = width < 640 ? 28 : 52;
    const motes: Firefly[] = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 1.2 + Math.random() * 2.8,
      baseAlpha: 0.16 + Math.random() * 0.45,
      phase: Math.random() * Math.PI * 2,
      speedY: 0.14 + Math.random() * 0.34,
      driftX: (Math.random() - 0.5) * 0.25,
      depth: 0.4 + Math.random() * 0.8,
    }));

    const onMove = (e: PointerEvent) => {
      pointerX = e.clientX;
      pointerY = e.clientY;
    };

    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onMove, { passive: true });

    let raf = 0;
    let t = 0;

    const render = () => {
      t += 0.016;
      ctx.clearRect(0, 0, width, height);

      const scrollOffset = window.scrollY * 0.06;

      for (const m of motes) {
        m.y -= m.speedY;
        m.x += m.driftX + Math.sin(t * 0.8 + m.phase) * 0.16;

        if (m.y < -20) {
          m.y = height + 20;
          m.x = Math.random() * width;
        }
        if (m.x < -20) m.x = width + 20;
        if (m.x > width + 20) m.x = -20;

        // Subtle pointer attraction/repulsion shimmer
        const drawY = ((m.y - scrollOffset * m.depth) % (height + 40) + (height + 40)) % (height + 40) - 20;
        const dx = pointerX - m.x;
        const dy = pointerY - drawY;
        const dist = Math.hypot(dx, dy);
        const proximityBoost = dist < 180 ? (1 - dist / 180) * 0.45 : 0;

        const twinkle = 0.55 + 0.45 * Math.sin(t * 1.9 + m.phase);
        const alpha = Math.min(0.95, m.baseAlpha * twinkle + proximityBoost);

        const glowRadius = m.r * (3.4 + proximityBoost * 3);
        const grad = ctx.createRadialGradient(
          m.x,
          drawY,
          0,
          m.x,
          drawY,
          glowRadius
        );
        grad.addColorStop(0, `rgba(246, 232, 194, ${alpha})`);
        grad.addColorStop(0.45, `rgba(207, 169, 104, ${alpha * 0.45})`);
        grad.addColorStop(1, 'rgba(207, 169, 104, 0)');

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(m.x, drawY, glowRadius, 0, Math.PI * 2);
        ctx.fill();
      }

      raf = window.requestAnimationFrame(render);
    };

    raf = window.requestAnimationFrame(render);
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onMove);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className="fixed inset-0 z-[1] pointer-events-none"
    />
  );
}
