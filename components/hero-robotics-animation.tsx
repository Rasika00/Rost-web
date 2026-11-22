"use client";

import React, { useEffect, useRef } from "react";

interface CircuitTrace {
  points: { x: number; y: number }[];
  packets: {
    distance: number;
    speed: number;
    length: number;
    color: string;
  }[];
  totalLength: number;
}

interface RadarTarget {
  angle: number;
  distanceRatio: number;
  label: string;
  pingAlpha: number;
  pingTime: number;
}

export function HeroRoboticsAnimation({ className = "" }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Check reduced motion preference
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    let animationFrameId = 0;
    let isVisible = true;
    let width = 0;
    let height = 0;
    let dpr = 1;

    // Mouse coordinates (interpolated for smooth trailing)
    const mouse = {
      x: -1000,
      y: -1000,
      targetX: -1000,
      targetY: -1000,
    };

    const handleMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      mouse.targetX = e.clientX - rect.left;
      mouse.targetY = e.clientY - rect.top;
    };

    const handleMouseLeave = () => {
      mouse.targetX = -1000;
      mouse.targetY = -1000;
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    window.addEventListener("mouseout", handleMouseLeave, { passive: true });

    // Sizing & DPI handling
    const resize = () => {
      const parent = canvas.parentElement;
      width = parent?.clientWidth || window.innerWidth;
      height = parent?.clientHeight || window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();

    let resizeTimer: ReturnType<typeof setTimeout>;
    const handleResize = () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        resize();
        initTraces();
        initRadarTargets();
      }, 150);
    };
    window.addEventListener("resize", handleResize, { passive: true });

    // IntersectionObserver to pause loop when hero is out of view
    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
        if (isVisible) {
          cancelAnimationFrame(animationFrameId);
          lastTime = performance.now();
          render(lastTime);
        }
      },
      { threshold: 0.05 }
    );
    observer.observe(canvas);

    // =========================================================================
    // 1. PCB CIRCUIT TRACES & DATA PACKETS
    // =========================================================================
    let traces: CircuitTrace[] = [];

    const getPathLength = (points: { x: number; y: number }[]) => {
      let len = 0;
      for (let i = 0; i < points.length - 1; i++) {
        const dx = points[i + 1].x - points[i].x;
        const dy = points[i + 1].y - points[i].y;
        len += Math.sqrt(dx * dx + dy * dy);
      }
      return len;
    };

    const getPointAlongPath = (points: { x: number; y: number }[], dist: number) => {
      let accumulated = 0;
      for (let i = 0; i < points.length - 1; i++) {
        const p1 = points[i];
        const p2 = points[i + 1];
        const segLen = Math.sqrt(
          (p2.x - p1.x) * (p2.x - p1.x) + (p2.y - p1.y) * (p2.y - p1.y)
        );

        if (accumulated + segLen >= dist && segLen > 0) {
          const ratio = (dist - accumulated) / segLen;
          return {
            x: p1.x + (p2.x - p1.x) * ratio,
            y: p1.y + (p2.y - p1.y) * ratio,
            dx: (p2.x - p1.x) / segLen,
            dy: (p2.y - p1.y) / segLen,
          };
        }
        accumulated += segLen;
      }
      return { x: points[points.length - 1].x, y: points[points.length - 1].y, dx: 0, dy: 0 };
    };

    const initTraces = () => {
      traces = [];
      const isMobile = width < 768;

      // Define responsive geometric circuit routes
      const traceDefs = [
        // Top Left Logic Bus
        [
          { x: 0, y: height * 0.18 },
          { x: width * 0.22, y: height * 0.18 },
          { x: width * 0.28, y: height * 0.24 },
          { x: width * 0.44, y: height * 0.24 },
        ],
        // Top Secondary Bus
        [
          { x: width * 0.08, y: 0 },
          { x: width * 0.08, y: height * 0.12 },
          { x: width * 0.14, y: height * 0.18 },
          { x: width * 0.32, y: height * 0.18 },
          { x: width * 0.38, y: height * 0.12 },
          { x: width * 0.52, y: height * 0.12 },
        ],
        // Right Side Sensor Highway
        [
          { x: width, y: height * 0.28 },
          { x: width * 0.78, y: height * 0.28 },
          { x: width * 0.72, y: height * 0.34 },
          { x: width * 0.72, y: height * 0.58 },
          { x: width * 0.66, y: height * 0.64 },
          { x: width * 0.52, y: height * 0.64 },
        ],
        // Bottom-Right Motor Control Line
        [
          { x: width, y: height * 0.72 },
          { x: width * 0.82, y: height * 0.72 },
          { x: width * 0.76, y: height * 0.78 },
          { x: width * 0.58, y: height * 0.78 },
        ],
        // Left Mid Embedded Bus
        [
          { x: 0, y: height * 0.48 },
          { x: width * 0.16, y: height * 0.48 },
          { x: width * 0.22, y: height * 0.54 },
          { x: width * 0.36, y: height * 0.54 },
        ],
      ];

      traceDefs.forEach((pts) => {
        const totalLength = getPathLength(pts);
        if (totalLength <= 0) return;

        const packetCount = isMobile ? 1 : 2;
        const packets = [];
        for (let k = 0; k < packetCount; k++) {
          packets.push({
            distance: (totalLength / packetCount) * k + Math.random() * 40,
            speed: 55 + Math.random() * 45, // px per second
            length: 24 + Math.random() * 18,
            color: Math.random() > 0.3 ? "#ff6b00" : "#ffaa40",
          });
        }

        traces.push({
          points: pts,
          packets,
          totalLength,
        });
      });
    };

    initTraces();

    // =========================================================================
    // 2. AUTONOMOUS 360° LIDAR RADAR SCANNER
    // =========================================================================
    let radarTargets: RadarTarget[] = [];

    const initRadarTargets = () => {
      radarTargets = [
        { angle: 0.42, distanceRatio: 0.35, label: "OBSTACLE_01", pingAlpha: 0, pingTime: 0 },
        { angle: 1.18, distanceRatio: 0.68, label: "ROVER_BEACON", pingAlpha: 0, pingTime: 0 },
        { angle: 2.35, distanceRatio: 0.48, label: "SONAR_ECHO", pingAlpha: 0, pingTime: 0 },
        { angle: 3.54, distanceRatio: 0.82, label: "TELEMETRY_TX", pingAlpha: 0, pingTime: 0 },
        { angle: 4.45, distanceRatio: 0.55, label: "WAYPOINT_A", pingAlpha: 0, pingTime: 0 },
        { angle: 5.62, distanceRatio: 0.74, label: "IMU_CALIBRATED", pingAlpha: 0, pingTime: 0 },
      ];
    };

    initRadarTargets();

    let radarAngle = 0;
    const radarSpeed = 1.35; // radians per second

    // =========================================================================
    // 3. PERSPECTIVE TERRAIN GRID (AUTONOMOUS HORIZON)
    // =========================================================================
    let gridOffset = 0;
    const gridSpeed = 24; // px per second

    // Main animation loop with delta-time
    let lastTime = performance.now();

    const render = (currentTime: number) => {
      if (!isVisible) return;

      const dt = Math.min((currentTime - lastTime) / 1000, 0.1);
      lastTime = currentTime;

      // Mouse smooth interpolation
      mouse.x += (mouse.targetX - mouse.x) * 0.05;
      mouse.y += (mouse.targetY - mouse.y) * 0.05;

      ctx.clearRect(0, 0, width, height);

      const isMobile = width < 768;

      // Radar center configuration
      const radarCenterX = isMobile ? width * 0.78 : width * 0.72;
      const radarCenterY = height * 0.42;
      const radarRadius = Math.min(width, height) * (isMobile ? 0.38 : 0.36);

      // =======================================================================
      // A. PERSPECTIVE 3D GROUND GRID (TERRAIN / ROVER RUNWAY)
      // =======================================================================
      const horizonY = height * 0.62;
      const groundHeight = height - horizonY;

      if (groundHeight > 20) {
        gridOffset = (gridOffset + gridSpeed * dt) % 40;

        ctx.save();
        // Fading mask for perspective ground
        const groundGrad = ctx.createLinearGradient(0, horizonY, 0, height);
        groundGrad.addColorStop(0, "rgba(255, 107, 0, 0)");
        groundGrad.addColorStop(0.15, "rgba(255, 107, 0, 0.04)");
        groundGrad.addColorStop(0.65, "rgba(255, 107, 0, 0.08)");
        groundGrad.addColorStop(1, "rgba(8, 8, 8, 0.95)");

        ctx.fillStyle = groundGrad;
        ctx.fillRect(0, horizonY, width, groundHeight);

        // Horizon hairline glow
        ctx.beginPath();
        const horizGlow = ctx.createLinearGradient(0, 0, width, 0);
        horizGlow.addColorStop(0, "rgba(255, 107, 0, 0)");
        horizGlow.addColorStop(0.3, "rgba(255, 107, 0, 0.35)");
        horizGlow.addColorStop(0.7, "rgba(255, 107, 0, 0.35)");
        horizGlow.addColorStop(1, "rgba(255, 107, 0, 0)");
        ctx.strokeStyle = horizGlow;
        ctx.lineWidth = 1;
        ctx.moveTo(0, horizonY);
        ctx.lineTo(width, horizonY);
        ctx.stroke();

        // Radiating Perspective Lines
        const vanishingX = width * 0.65;
        const lineCount = isMobile ? 12 : 22;
        ctx.strokeStyle = "rgba(255, 107, 0, 0.07)";
        ctx.lineWidth = 0.8;

        for (let i = 0; i <= lineCount; i++) {
          const bottomX = (width / lineCount) * i;
          ctx.beginPath();
          ctx.moveTo(vanishingX, horizonY);
          ctx.lineTo(bottomX, height);
          ctx.stroke();
        }

        // Horizontal Grid Bars advancing toward viewer
        const barSteps = isMobile ? 7 : 12;
        for (let i = 1; i <= barSteps; i++) {
          const progress = (i * 40 - gridOffset) / (barSteps * 40);
          if (progress <= 0) continue;
          // Exponential spacing for realistic 3D perspective
          const py = horizonY + Math.pow(progress, 2.2) * groundHeight;
          const alpha = Math.sin(progress * Math.PI) * 0.12;

          ctx.beginPath();
          ctx.strokeStyle = `rgba(255, 122, 26, ${alpha})`;
          ctx.lineWidth = 0.8 + progress * 0.8;
          ctx.moveTo(0, py);
          ctx.lineTo(width, py);
          ctx.stroke();
        }
        ctx.restore();
      }

      // =======================================================================
      // B. PCB CIRCUIT TRACES & TRAVELING DATA PACKETS
      // =======================================================================
      ctx.save();
      traces.forEach((trace) => {
        const pts = trace.points;

        // Draw circuit track
        ctx.beginPath();
        ctx.strokeStyle = "rgba(255, 107, 0, 0.14)";
        ctx.lineWidth = 1.2;
        ctx.moveTo(pts[0].x, pts[0].y);
        for (let i = 1; i < pts.length; i++) {
          ctx.lineTo(pts[i].x, pts[i].y);
        }
        ctx.stroke();

        // Terminal solder pads at points
        pts.forEach((pt, idx) => {
          if (idx === 0 || idx === pts.length - 1) {
            ctx.beginPath();
            ctx.arc(pt.x, pt.y, 3, 0, Math.PI * 2);
            ctx.fillStyle = "rgba(255, 107, 0, 0.4)";
            ctx.fill();
            ctx.strokeStyle = "rgba(255, 107, 0, 0.8)";
            ctx.lineWidth = 1;
            ctx.stroke();
          } else {
            ctx.beginPath();
            ctx.arc(pt.x, pt.y, 1.8, 0, Math.PI * 2);
            ctx.fillStyle = "rgba(255, 107, 0, 0.25)";
            ctx.fill();
          }
        });

        // Animate data packets
        trace.packets.forEach((pkt) => {
          pkt.distance = (pkt.distance + pkt.speed * dt) % trace.totalLength;

          // Compute packet head position
          const head = getPointAlongPath(pts, pkt.distance);
          const tailDist = Math.max(0, pkt.distance - pkt.length);
          const tail = getPointAlongPath(pts, tailDist);

          // Draw energy packet beam
          const grad = ctx.createLinearGradient(tail.x, tail.y, head.x, head.y);
          grad.addColorStop(0, "rgba(255, 107, 0, 0)");
          grad.addColorStop(0.7, pkt.color);
          grad.addColorStop(1, "#ffffff");

          ctx.beginPath();
          ctx.strokeStyle = grad;
          ctx.lineWidth = 2.4;
          ctx.lineCap = "round";
          ctx.moveTo(tail.x, tail.y);
          ctx.lineTo(head.x, head.y);
          ctx.stroke();

          // Packet head glow
          ctx.beginPath();
          ctx.arc(head.x, head.y, 2.5, 0, Math.PI * 2);
          ctx.fillStyle = "#ffffff";
          ctx.shadowColor = "#ff6b00";
          ctx.shadowBlur = 8;
          ctx.fill();
          ctx.shadowBlur = 0;
        });
      });
      ctx.restore();

      // =======================================================================
      // C. AUTONOMOUS 360° LIDAR RADAR SCANNER & TARGET DETECTION
      // =======================================================================
      ctx.save();
      radarAngle = (radarAngle + radarSpeed * dt) % (Math.PI * 2);

      // Concentric Radar Rings
      const ringSteps = [0.25, 0.5, 0.75, 1.0];
      ringSteps.forEach((step, idx) => {
        const r = radarRadius * step;
        ctx.beginPath();
        ctx.arc(radarCenterX, radarCenterY, r, 0, Math.PI * 2);
        ctx.strokeStyle = idx === ringSteps.length - 1
          ? "rgba(255, 107, 0, 0.25)"
          : "rgba(255, 107, 0, 0.1)";
        ctx.lineWidth = idx === ringSteps.length - 1 ? 1.2 : 0.8;
        if (idx % 2 === 1) {
          ctx.setLineDash([4, 6]);
        } else {
          ctx.setLineDash([]);
        }
        ctx.stroke();
      });
      ctx.setLineDash([]);

      // Tactical Crosshairs
      ctx.beginPath();
      ctx.strokeStyle = "rgba(255, 107, 0, 0.14)";
      ctx.lineWidth = 0.8;
      // Horizontal
      ctx.moveTo(radarCenterX - radarRadius * 1.08, radarCenterY);
      ctx.lineTo(radarCenterX + radarRadius * 1.08, radarCenterY);
      // Vertical
      ctx.moveTo(radarCenterX, radarCenterY - radarRadius * 1.08);
      ctx.lineTo(radarCenterX, radarCenterY + radarRadius * 1.08);
      ctx.stroke();

      // Cardinal Bearing Degree Ticks
      const cardinalAngles = [0, Math.PI * 0.5, Math.PI, Math.PI * 1.5];
      const cardinalLabels = ["090°", "180°", "270°", "000° [N]"];
      ctx.font = "9px ui-monospace, SFMono-Regular, Menlo, monospace";
      ctx.fillStyle = "rgba(255, 122, 26, 0.55)";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      cardinalAngles.forEach((ang, idx) => {
        const tx = radarCenterX + Math.cos(ang) * (radarRadius + 14);
        const ty = radarCenterY + Math.sin(ang) * (radarRadius + 14);
        ctx.fillText(cardinalLabels[idx], tx, ty);
      });

      // 360° Radar Rotating Sweep Cone
      const sweepArc = 0.55; // radians of gradient trail
      const sweepGrad = ctx.createRadialGradient(
        radarCenterX,
        radarCenterY,
        0,
        radarCenterX,
        radarCenterY,
        radarRadius
      );
      sweepGrad.addColorStop(0, "rgba(255, 107, 0, 0.22)");
      sweepGrad.addColorStop(1, "rgba(255, 107, 0, 0.02)");

      ctx.beginPath();
      ctx.moveTo(radarCenterX, radarCenterY);
      ctx.arc(
        radarCenterX,
        radarCenterY,
        radarRadius,
        radarAngle - sweepArc,
        radarAngle,
        false
      );
      ctx.closePath();
      ctx.fillStyle = sweepGrad;
      ctx.fill();

      // Sharp Leading Radar Beam Line
      const beamX = radarCenterX + Math.cos(radarAngle) * radarRadius;
      const beamY = radarCenterY + Math.sin(radarAngle) * radarRadius;

      ctx.beginPath();
      const beamGrad = ctx.createLinearGradient(radarCenterX, radarCenterY, beamX, beamY);
      beamGrad.addColorStop(0, "rgba(255, 255, 255, 0.85)");
      beamGrad.addColorStop(0.3, "rgba(255, 122, 26, 0.75)");
      beamGrad.addColorStop(1, "rgba(255, 107, 0, 0.1)");

      ctx.strokeStyle = beamGrad;
      ctx.lineWidth = 1.6;
      ctx.moveTo(radarCenterX, radarCenterY);
      ctx.lineTo(beamX, beamY);
      ctx.stroke();

      // Central Hub Glowing Node
      ctx.beginPath();
      ctx.arc(radarCenterX, radarCenterY, 4, 0, Math.PI * 2);
      ctx.fillStyle = "#ff6b00";
      ctx.shadowColor = "#ff6b00";
      ctx.shadowBlur = 12;
      ctx.fill();
      ctx.shadowBlur = 0;

      // Radar Targets / Detected Obstacles
      radarTargets.forEach((target) => {
        const tx = radarCenterX + Math.cos(target.angle) * (radarRadius * target.distanceRatio);
        const ty = radarCenterY + Math.sin(target.angle) * (radarRadius * target.distanceRatio);

        // Check if radar beam just crossed this target
        const angleDiff = ((radarAngle - target.angle + Math.PI * 2) % (Math.PI * 2));
        if (angleDiff >= 0 && angleDiff < 0.12) {
          target.pingAlpha = 1.0;
        } else {
          target.pingAlpha = Math.max(0, target.pingAlpha - dt * 0.7);
        }

        // Draw Target Beacon
        const baseAlpha = 0.25 + target.pingAlpha * 0.75;
        ctx.beginPath();
        ctx.arc(tx, ty, 2.5, 0, Math.PI * 2);
        ctx.fillStyle = target.pingAlpha > 0.4
          ? `rgba(255, 255, 255, ${baseAlpha})`
          : `rgba(255, 122, 26, ${baseAlpha})`;
        ctx.fill();

        // Expanding Ping Halo Wave
        if (target.pingAlpha > 0.05) {
          const waveRadius = 4 + (1 - target.pingAlpha) * 22;
          ctx.beginPath();
          ctx.arc(tx, ty, waveRadius, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(255, 107, 0, ${target.pingAlpha * 0.65})`;
          ctx.lineWidth = 1;
          ctx.stroke();

          // Target Label on Ping
          ctx.font = "8px ui-monospace, SFMono-Regular, Menlo, monospace";
          ctx.fillStyle = `rgba(255, 170, 64, ${target.pingAlpha * 0.85})`;
          ctx.textAlign = "left";
          ctx.fillText(`+ ${target.label}`, tx + 8, ty - 4);
        }
      });
      ctx.restore();

      // =======================================================================
      // D. INTERACTIVE MOUSE TARGETING RETICLE & MAGNETIC NODE
      // =======================================================================
      if (mouse.x > 0 && mouse.y > 0 && mouse.x < width && mouse.y < height) {
        ctx.save();
        const reticleRadius = 18;

        // Subtle crosshair around cursor
        ctx.strokeStyle = "rgba(255, 122, 26, 0.45)";
        ctx.lineWidth = 1;
        ctx.setLineDash([3, 4]);
        ctx.beginPath();
        ctx.arc(mouse.x, mouse.y, reticleRadius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);

        // Tactical Corner Brackets around cursor
        const brk = 6;
        ctx.strokeStyle = "rgba(255, 107, 0, 0.75)";
        ctx.lineWidth = 1.2;

        // Top-Left
        ctx.beginPath();
        ctx.moveTo(mouse.x - reticleRadius, mouse.y - reticleRadius + brk);
        ctx.lineTo(mouse.x - reticleRadius, mouse.y - reticleRadius);
        ctx.lineTo(mouse.x - reticleRadius + brk, mouse.y - reticleRadius);
        ctx.stroke();

        // Bottom-Right
        ctx.beginPath();
        ctx.moveTo(mouse.x + reticleRadius, mouse.y + reticleRadius - brk);
        ctx.lineTo(mouse.x + reticleRadius, mouse.y + reticleRadius);
        ctx.lineTo(mouse.x + reticleRadius - brk, mouse.y + reticleRadius);
        ctx.stroke();

        // Cursor coordinates readout
        ctx.font = "8px ui-monospace, SFMono-Regular, Menlo, monospace";
        ctx.fillStyle = "rgba(255, 170, 64, 0.65)";
        ctx.textAlign = "left";
        ctx.fillText(
          `X:${Math.round(mouse.x)} Y:${Math.round(mouse.y)} [AIM_LOCK]`,
          mouse.x + reticleRadius + 6,
          mouse.y + 4
        );
        ctx.restore();
      }

      // =======================================================================
      // E. AUTHENTIC ROST TELEMETRY HUD LABELS
      // =======================================================================
      ctx.save();
      ctx.font = "9px ui-monospace, SFMono-Regular, Menlo, monospace";
      ctx.fillStyle = "rgba(255, 122, 26, 0.35)";

      // Top Right Telemetry
      if (!isMobile) {
        ctx.textAlign = "right";
        ctx.fillText("FACULTY OF TECHNOLOGY // RAJARATA UNIVERSITY", width - 24, 28);
        ctx.fillText("AUTONOMOUS SLAM TELEMETRY [ACTIVE]", width - 24, 42);
        ctx.fillText("GPS COORDS: 08°21'22\"N  80°30'15\"E", width - 24, 56);
      }

      ctx.restore();

      animationFrameId = requestAnimationFrame(render);
    };

    lastTime = performance.now();
    render(lastTime);

    const handleVisibilityChange = () => {
      if (document.hidden) {
        isVisible = false;
        cancelAnimationFrame(animationFrameId);
      } else {
        isVisible = true;
        cancelAnimationFrame(animationFrameId);
        lastTime = performance.now();
        render(lastTime);
      }
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      cancelAnimationFrame(animationFrameId);
      observer.disconnect();
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseout", handleMouseLeave);
      window.removeEventListener("resize", handleResize);
      clearTimeout(resizeTimer);
    };
  }, []);

  return (
    <div
      className={`pointer-events-none absolute inset-0 w-full h-full overflow-hidden select-none ${className}`}
      aria-hidden="true"
    >
      {/* Deep Obsidian Canvas Background Gradient */}
      <div className="absolute inset-0 bg-[#070707] z-0" />

      {/* Ambient Radial Glowing Orbs for Depth */}
      <div className="absolute top-1/3 left-1/3 -translate-x-1/2 -translate-y-1/2 w-[550px] sm:w-[700px] h-[550px] sm:h-[700px] bg-[radial-gradient(circle,rgba(255,107,0,0.12)_0%,rgba(204,85,0,0.03)_50%,transparent_75%)] rounded-full blur-2xl pointer-events-none z-0" />
      <div className="absolute top-1/2 right-1/4 -translate-y-1/2 w-[480px] sm:w-[620px] h-[480px] sm:h-[620px] bg-[radial-gradient(circle,rgba(255,122,26,0.08)_0%,transparent_65%)] rounded-full blur-2xl pointer-events-none z-0" />

      {/* Cybernetic Dot Matrix Grid */}
      <div
        className="absolute inset-0 opacity-12 mix-blend-screen pointer-events-none z-0"
        style={{
          backgroundImage:
            "radial-gradient(rgba(255, 122, 26, 0.3) 1px, transparent 1px)",
          backgroundSize: "28px 28px",
        }}
      />

      {/* High-Performance Canvas Animation Layer */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full z-10"
        style={{ transform: "translateZ(0)", willChange: "transform" }}
      />

      {/* Directional Vignette Gradient to ensure 100% Text Readability */}
      <div className="absolute inset-0 bg-gradient-to-r from-[#070707]/95 via-[#070707]/75 to-[#070707]/35 z-20 pointer-events-none" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#070707] via-transparent to-[#070707]/60 z-20 pointer-events-none" />
    </div>
  );
}
