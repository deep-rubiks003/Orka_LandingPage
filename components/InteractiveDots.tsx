"use client";

import { useEffect, useRef } from "react";

interface Dot {
  x: number;
  y: number;
  baseX: number;
  baseY: number;
  vx: number;
  vy: number;
}

export default function InteractiveDots() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const dotsRef = useRef<Dot[]>([]);
  const mouseRef = useRef<{ x: number; y: number; active: boolean }>({
    x: -1000,
    y: -1000,
    active: false,
  });
  const animationFrameRef = useRef<number | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const spacing = 14; // Slightly increased density (spacing down from 18)
    const dotRadius = 1.25; // Matching the original design's subtle dots
    const forceRadius = 130; // Radius of cursor influence
    const forceStrength = 5.5; // Acceleration push away from cursor
    const springStiffness = 0.045; // Smooth returning spring factor
    const damping = 0.86; // Friction to prevent infinite oscillations

    const resize = () => {
      const dpr = window.devicePixelRatio || 1;
      const width = window.innerWidth;
      const height = window.innerHeight;

      // Set physical dimensions of the canvas
      canvas.width = width * dpr;
      canvas.height = height * dpr;

      // Set display size of the canvas
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      // Scale context once for high-DPI screens
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // (Re)initialize the grid of dots
      const newDots: Dot[] = [];
      for (let x = spacing / 2; x < width + spacing / 2; x += spacing) {
        for (let y = spacing / 2; y < height + spacing / 2; y += spacing) {
          newDots.push({
            x,
            y,
            baseX: x,
            baseY: y,
            vx: 0,
            vy: 0,
          });
        }
      }
      dotsRef.current = newDots;
    };

    const handleMouseMove = (e: MouseEvent) => {
      mouseRef.current.x = e.clientX;
      mouseRef.current.y = e.clientY;
      mouseRef.current.active = true;
    };

    const handleMouseLeave = () => {
      mouseRef.current.x = -1000;
      mouseRef.current.y = -1000;
      mouseRef.current.active = false;
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        mouseRef.current.x = e.touches[0].clientX;
        mouseRef.current.y = e.touches[0].clientY;
        mouseRef.current.active = true;
      }
    };

    const handleTouchEnd = () => {
      mouseRef.current.x = -1000;
      mouseRef.current.y = -1000;
      mouseRef.current.active = false;
    };

    // Attach events to window since canvas is pointer-events: none
    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseleave", handleMouseLeave);
    window.addEventListener("touchmove", handleTouchMove, { passive: true });
    window.addEventListener("touchstart", handleTouchMove, { passive: true });
    window.addEventListener("touchend", handleTouchEnd);
    window.addEventListener("touchcancel", handleTouchEnd);
    window.addEventListener("resize", resize);

    // Initial setup
    resize();

    const tick = () => {
      const dpr = window.devicePixelRatio || 1;
      const width = canvas.width / dpr;
      const height = canvas.height / dpr;

      ctx.clearRect(0, 0, width, height);

      const mouse = mouseRef.current;
      const dots = dotsRef.current;

      // Batch draw path calls for highly-optimized rendering performance
      ctx.beginPath();
      ctx.fillStyle = "rgba(117, 171, 195, 0.28)"; // Premium light blue/teal matching theme (80% opacity adjustment)

      for (let i = 0; i < dots.length; i++) {
        const dot = dots[i];

        // Physics: Cursor repulsion
        const dx = dot.x - mouse.x;
        const dy = dot.y - mouse.y;
        const distSq = dx * dx + dy * dy;

        if (distSq < forceRadius * forceRadius && distSq > 0.01) {
          const dist = Math.sqrt(distSq);
          const force = (forceRadius - dist) / forceRadius; // 1 at center, 0 at edge
          const push = force * forceStrength;

          dot.vx += (dx / dist) * push;
          dot.vy += (dy / dist) * push;
        }

        // Physics: Spring returning force
        const springX = (dot.baseX - dot.x) * springStiffness;
        const springY = (dot.baseY - dot.y) * springStiffness;

        // Apply forces, damping and update position
        dot.vx = (dot.vx + springX) * damping;
        dot.vy = (dot.vy + springY) * damping;

        dot.x += dot.vx;
        dot.y += dot.vy;

        // Frustum culling check (only draw if visible on screen)
        if (
          dot.x >= -dotRadius &&
          dot.x <= width + dotRadius &&
          dot.y >= -dotRadius &&
          dot.y <= height + dotRadius
        ) {
          // Draw arc (using moveTo to prevent line strokes connecting dots)
          ctx.moveTo(dot.x + dotRadius, dot.y);
          ctx.arc(dot.x, dot.y, dotRadius, 0, Math.PI * 2);
        }
      }

      ctx.fill();

      animationFrameRef.current = requestAnimationFrame(tick);
    };

    // Start frame loop
    animationFrameRef.current = requestAnimationFrame(tick);

    // Cleanup on unmount
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseleave", handleMouseLeave);
      window.removeEventListener("touchmove", handleTouchMove);
      window.removeEventListener("touchstart", handleTouchMove);
      window.removeEventListener("touchend", handleTouchEnd);
      window.removeEventListener("touchcancel", handleTouchEnd);
      window.removeEventListener("resize", resize);

      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, []);

  return <canvas ref={canvasRef} className="dotted-overlay" />;
}
