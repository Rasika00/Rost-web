"use client";

import React, { useEffect, useRef } from "react";

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  baseAlpha: number;
  pulsePhase: number;
  depth: number;
}

export function CanvasParticles({ className = "" }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;
    const context = ctx;

    const rootStyles = getComputedStyle(document.documentElement);
    const palette = {
      primary: rootStyles.getPropertyValue("--primary").trim() || "#ff6b00",
      accent: rootStyles.getPropertyValue("--accent").trim() || "#ff7a1a",
      darkOrange: rootStyles.getPropertyValue("--color-rost-orange-dark").trim() || "#cc5500",
      tactical: rootStyles.getPropertyValue("--color-rost-tactical").trim() || "#a3a3a3",
      grey: rootStyles.getPropertyValue("--color-rost-grey").trim() || "#8e8e8e",
    };

    let animationFrameId = 0;
    let isVisible = true;
    let width = canvas.parentElement?.clientWidth || window.innerWidth;
    let height = canvas.parentElement?.clientHeight || window.innerHeight;
    let dpr = 1;

    const mouse = {
      x: -1000,
      y: -1000,
      targetX: -1000,
      targetY: -1000,
      radius: 150,
    };

    const handleMouseMove = (event: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      mouse.targetX = event.clientX - rect.left;
      mouse.targetY = event.clientY - rect.top;
    };

    const handleMouseLeave = () => {
      mouse.targetX = -1000;
      mouse.targetY = -1000;
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    window.addEventListener("mouseout", handleMouseLeave, { passive: true });

    const isMobile = window.matchMedia("(max-width: 768px)").matches;
    const count = isMobile
      ? 20
      : Math.min(Math.max(Math.floor((width * height) / 24000), 34), 52);

    const resizeCanvas = () => {
      dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.25 : 1.5);
      width = canvas.parentElement?.clientWidth || window.innerWidth;
      height = canvas.parentElement?.clientHeight || window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    let particles: Particle[] = [];
    const initParticles = () => {
      particles = [];
      for (let i = 0; i < count; i++) {
        const depth = 0.35 + Math.random() * 0.65;
        const orangeRoll = Math.random();
        const color = orangeRoll > 0.62
          ? palette.primary
          : orangeRoll > 0.28
            ? palette.accent
            : i % 3 === 0
              ? palette.darkOrange
              : i % 2 === 0
                ? palette.tactical
                : palette.grey;

        particles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.22 * depth,
          vy: (Math.random() - 0.5) * 0.22 * depth - 0.025,
          size: (color === palette.tactical || color === palette.grey
            ? 1.2
            : 1.7) + Math.random() * 1.2 * depth,
          color,
          baseAlpha: color === palette.tactical || color === palette.grey ? 0.42 : 0.58,
          pulsePhase: Math.random() * Math.PI * 2,
          depth,
        });
      }
    };

    resizeCanvas();
    initParticles();
    canvas.dataset.particleCount = String(count);

    let resizeTimer: ReturnType<typeof setTimeout>;
    const handleResize = () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        resizeCanvas();
        initParticles();
      }, 150);
    };
    window.addEventListener("resize", handleResize, { passive: true });

    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
        if (isVisible) {
          cancelAnimationFrame(animationFrameId);
          render();
        }
      },
      { threshold: 0.05 }
    );
    observer.observe(canvas);

    let frame = 0;
    let lastFrameTime = 0;
    const maxDist = isMobile ? 105 : 170;

    function render(time = 0) {
      if (!isVisible) return;
      if (time - lastFrameTime < (isMobile ? 40 : 24)) {
        animationFrameId = requestAnimationFrame(render);
        return;
      }
      lastFrameTime = time;
      frame++;
      context.clearRect(0, 0, width, height);

      mouse.x += (mouse.targetX - mouse.x) * 0.025;
      mouse.y += (mouse.targetY - mouse.y) * 0.025;

      if (!isMobile) {
        const glow = context.createRadialGradient(
          width * 0.72 + (mouse.x - width * 0.5) * 0.015,
          height * 0.35 + (mouse.y - height * 0.5) * 0.015,
          0,
          width * 0.72,
          height * 0.35,
          Math.min(width, height) * 0.42
        );
        glow.addColorStop(0, "rgba(255, 107, 0, 0.12)");
        glow.addColorStop(0.45, "rgba(204, 85, 0, 0.04)");
        glow.addColorStop(1, "rgba(8, 8, 8, 0)");
        context.fillStyle = glow;
        context.fillRect(0, 0, width, height);
      }

      for (let i = 0; i < particles.length; i++) {
        const p1 = particles[i];
        p1.x += p1.vx;
        p1.y += p1.vy;

        if (p1.x < -4 || p1.x > width + 4) p1.vx *= -1;
        if (p1.y < -4 || p1.y > height + 4) p1.vy *= -1;

        if (mouse.x > 0) {
          const dxMouse = mouse.x - p1.x;
          const dyMouse = mouse.y - p1.y;
          if (Math.abs(dxMouse) < mouse.radius && Math.abs(dyMouse) < mouse.radius) {
            const distance = Math.sqrt(dxMouse * dxMouse + dyMouse * dyMouse);
            if (distance < mouse.radius) {
              const force = (1 - distance / mouse.radius) * 0.018 * p1.depth;
              p1.x -= dxMouse * force;
              p1.y -= dyMouse * force;
            }
          }
        }

        for (let j = i + 1; j < particles.length; j++) {
          const p2 = particles[j];
          const dx = p1.x - p2.x;
          const dy = p1.y - p2.y;
          if (Math.abs(dx) > maxDist || Math.abs(dy) > maxDist) continue;

          const distance = Math.sqrt(dx * dx + dy * dy);
          if (distance < maxDist) {
            const alpha = (1 - distance / maxDist) * 0.34 * Math.min(p1.depth, p2.depth);
            const isOrangeLine =
              (p1.color !== palette.tactical && p1.color !== palette.grey)
              || (p2.color !== palette.tactical && p2.color !== palette.grey);

            context.beginPath();
            context.strokeStyle = isOrangeLine
              ? `rgba(255, 122, 26, ${alpha})`
              : `rgba(163, 163, 163, ${alpha * 0.9})`;
            context.lineWidth = 0.85;
            context.moveTo(p1.x, p1.y);
            context.lineTo(p2.x, p2.y);
            context.stroke();
          }
        }

        const pulse = Math.sin(frame * 0.018 + p1.pulsePhase) * 0.16;
        const radius = p1.size + pulse;
        const isNeutral = p1.color === palette.tactical || p1.color === palette.grey;

        if (!isNeutral) {
          context.beginPath();
          context.arc(p1.x, p1.y, radius * 3.2, 0, Math.PI * 2);
          context.fillStyle = p1.color === palette.accent
            ? "rgba(255, 122, 26, 0.14)"
            : "rgba(255, 107, 0, 0.14)";
          context.fill();
        }

        context.beginPath();
        context.arc(p1.x, p1.y, radius, 0, Math.PI * 2);
        context.fillStyle = p1.color;
        context.globalAlpha = Math.max(0.28, p1.baseAlpha + pulse);
        context.fill();
        context.globalAlpha = 1;
      }

      animationFrameId = requestAnimationFrame(render);
    }

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
      observer.disconnect();
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseout", handleMouseLeave);
      window.removeEventListener("resize", handleResize);
      clearTimeout(resizeTimer);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
      style={{ opacity: 1 }}
      aria-hidden="true"
      data-rost-particle-network="true"
    />
  );
}
