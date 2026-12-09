import { useEffect, useRef } from 'react';
import { prefersReducedMotion } from '../hooks';

interface Node {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
}

interface Pulse {
  a: number;
  b: number;
  t: number;
  speed: number;
}

const ACCENT_RGB: Record<string, [number, number, number]> = {
  cobalt: [79, 140, 255],
  emerald: [16, 185, 129],
  violet: [139, 92, 246],
  amber: [245, 158, 11],
};

/** Lightweight ambient telemetry network canvas that reacts to pointer & theme/accent. */
export function AmbientNetwork() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;
    const isCoarse = window.matchMedia('(pointer: coarse)').matches;
    const count = isCoarse ? 22 : 42;
    const linkDist = isCoarse ? 130 : 165;

    const pointer = { x: -9999, y: -9999, active: false };
    const nodes: Node[] = [];
    const pulses: Pulse[] = [];

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const seed = () => {
      nodes.length = 0;
      for (let i = 0; i < count; i++) {
        nodes.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.36,
          vy: (Math.random() - 0.5) * 0.36,
          r: 1.4 + Math.random() * 1.4,
        });
      }
    };

    const onMove = (e: PointerEvent) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
    };
    const onLeave = () => {
      pointer.active = false;
    };

    resize();
    seed();
    window.addEventListener('resize', resize, { passive: true });
    if (!isCoarse) {
      window.addEventListener('pointermove', onMove, { passive: true });
      window.addEventListener('pointerleave', onLeave, { passive: true });
    }

    let frame = 0;
    const draw = () => {
      if (document.hidden) {
        raf = requestAnimationFrame(draw);
        return;
      }
      frame++;
      const root = document.documentElement;
      const isLight = root.dataset.theme === 'light';
      const [r, g, b] = ACCENT_RGB[root.dataset.accent || 'cobalt'] ?? ACCENT_RGB.cobalt;
      const baseAlpha = isLight ? 0.24 : 0.28;
      const nodeAlpha = isLight ? 0.34 : 0.42;

      ctx.clearRect(0, 0, width, height);

      for (const n of nodes) {
        if (pointer.active) {
          const dx = pointer.x - n.x;
          const dy = pointer.y - n.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 170 && dist > 1) {
            n.vx += (dx / dist) * 0.014;
            n.vy += (dy / dist) * 0.014;
          }
        }
        n.vx *= 0.992;
        n.vy *= 0.992;
        const speed = Math.hypot(n.vx, n.vy);
        if (speed < 0.12) {
          n.vx += (Math.random() - 0.5) * 0.04;
          n.vy += (Math.random() - 0.5) * 0.04;
        } else if (speed > 0.75) {
          n.vx = (n.vx / speed) * 0.75;
          n.vy = (n.vy / speed) * 0.75;
        }
        n.x += n.vx;
        n.y += n.vy;
        if (n.x < -20) n.x = width + 20;
        if (n.x > width + 20) n.x = -20;
        if (n.y < -20) n.y = height + 20;
        if (n.y > height + 20) n.y = -20;
      }

      const pairs: [number, number][] = [];
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const d = Math.hypot(nodes[i].x - nodes[j].x, nodes[i].y - nodes[j].y);
          if (d < linkDist) {
            const alpha = (1 - d / linkDist) * baseAlpha;
            ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(3)})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(nodes[i].x, nodes[i].y);
            ctx.lineTo(nodes[j].x, nodes[j].y);
            ctx.stroke();
            if (pairs.length < 40) pairs.push([i, j]);
          }
        }
      }

      if (frame % 48 === 0 && pairs.length > 0 && pulses.length < 4) {
        const [a, bIdx] = pairs[Math.floor(Math.random() * pairs.length)];
        pulses.push({ a, b: bIdx, t: 0, speed: 0.016 + Math.random() * 0.012 });
      }

      for (let i = pulses.length - 1; i >= 0; i--) {
        const p = pulses[i];
        p.t += p.speed;
        if (p.t >= 1) {
          pulses.splice(i, 1);
          continue;
        }
        const na = nodes[p.a];
        const nb = nodes[p.b];
        const px = na.x + (nb.x - na.x) * p.t;
        const py = na.y + (nb.y - na.y) * p.t;
        ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${isLight ? 0.72 : 0.9})`;
        ctx.beginPath();
        ctx.arc(px, py, 2.3, 0, Math.PI * 2);
        ctx.fill();
      }

      for (const n of nodes) {
        ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${nodeAlpha})`;
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fill();
      }

      raf = requestAnimationFrame(draw);
    };

    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      if (!isCoarse) {
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerleave', onLeave);
      }
    };
  }, []);

  return <canvas ref={canvasRef} className="ambient-network" aria-hidden="true" />;
}
