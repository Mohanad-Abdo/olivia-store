import React, { useEffect, useRef } from 'react';

interface HexCell {
  cx: number;
  cy: number;
  phase: number;
  speed: number;
  tint: number;
}

interface Mote {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  alpha: number;
  phase: number;
}

export const AmbientBackground: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const hexRadius = 38;
    const hexWidth = Math.sqrt(3) * hexRadius;
    const hexRowHeight = hexRadius * 1.5;

    let cells: HexCell[] = [];
    const buildCells = () => {
      cells = [];
      const cols = Math.ceil(width / hexWidth) + 2;
      const rows = Math.ceil(height / hexRowHeight) + 2;
      for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
          const cx = col * hexWidth + (row % 2 === 1 ? hexWidth / 2 : 0);
          const cy = row * hexRowHeight;
          cells.push({
            cx,
            cy,
            phase: (row * 0.55 + col * 0.35) + Math.random() * 1.8,
            speed: 0.001 + Math.random() * 0.0008,
            tint: Math.random(),
          });
        }
      }
    };
    buildCells();

    const moteCount = Math.min(34, Math.max(16, Math.floor(width / 48)));
    const motes: Mote[] = Array.from({ length: moteCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 1.4 + Math.random() * 2.6,
      vx: (Math.random() - 0.5) * 0.22,
      vy: -(0.16 + Math.random() * 0.32),
      alpha: 0.2 + Math.random() * 0.38,
      phase: Math.random() * Math.PI * 2,
    }));

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
      buildCells();
    };
    window.addEventListener('resize', handleResize);

    const traceHex = (cx: number, cy: number, r: number) => {
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const angle = (Math.PI / 3) * i - Math.PI / 6;
        const x = cx + r * Math.cos(angle);
        const y = cy + r * Math.sin(angle);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
    };

    const render = (time: number) => {
      ctx.clearRect(0, 0, width, height);

      // 1. Animated golden honeycomb cells gently breathing in waves
      for (const cell of cells) {
        const wave =
          0.5 + 0.5 * Math.sin(time * cell.speed + cell.phase + cell.cx * 0.004 - cell.cy * 0.003);

        if (wave > 0.35) {
          const fillAlpha = (wave - 0.35) * 0.14;
          const strokeAlpha = 0.06 + wave * 0.13;
          traceHex(cell.cx, cell.cy, hexRadius - 1.5);
          ctx.fillStyle =
            cell.tint > 0.5
              ? `rgba(245, 183, 49, ${fillAlpha})`
              : `rgba(217, 130, 10, ${fillAlpha * 0.85})`;
          ctx.fill();
          ctx.strokeStyle = `rgba(180, 104, 8, ${strokeAlpha})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }

      // 2. Floating golden pollen & honey-sunlight motes
      for (const m of motes) {
        m.x += m.vx + Math.sin(time * 0.0006 + m.phase) * 0.16;
        m.y += m.vy;

        if (m.y < -12) {
          m.y = height + 12;
          m.x = Math.random() * width;
        }
        if (m.x < -12) m.x = width + 12;
        if (m.x > width + 12) m.x = -12;

        const glow = ctx.createRadialGradient(m.x, m.y, 0, m.x, m.y, m.r * 3.8);
        glow.addColorStop(0, `rgba(245, 183, 49, ${m.alpha})`);
        glow.addColorStop(0.45, `rgba(217, 130, 10, ${m.alpha * 0.5})`);
        glow.addColorStop(1, 'rgba(217, 130, 10, 0)');

        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r * 3.8, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!document.hidden) {
        animId = window.requestAnimationFrame(render);
      } else {
        setTimeout(() => {
          animId = window.requestAnimationFrame(render);
        }, 400);
      }
    };

    animId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {/* Base delicate honeycomb lattice visible even under reduced-motion */}
      <div
        className="olivia-honeycomb-bg absolute inset-0 opacity-85"
        style={{
          maskImage: 'radial-gradient(ellipse 95% 85% at 50% 35%, black 40%, transparent 100%)',
          WebkitMaskImage:
            'radial-gradient(ellipse 95% 85% at 50% 35%, black 40%, transparent 100%)',
        }}
      />
      {/* Animated shimmering honeycomb cells & golden pollen motes */}
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
    </div>
  );
};
