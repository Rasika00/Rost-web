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
}

export function HeroRoboticsAnimation({ className = "" }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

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
      mouse.targetX = e.clientX;
      mouse.targetY = e.clientY;
    };

    const handleMouseLeave = () => {
      mouse.targetX = -1000;
      mouse.targetY = -1000;
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    window.addEventListener("mouseout", handleMouseLeave, { passive: true });

    // Sizing: always use viewport dimensions to prevent oversized canvas textures
    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);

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
          };
        }
        accumulated += segLen;
      }
      return { x: points[points.length - 1].x, y: points[points.length - 1].y };
    };

    const initTraces = () => {
      traces = [];
      const isMobile = width < 768;

      const traceDefs = [
        // Top Left Main Bus
        [
          { x: 0, y: height * 0.16 },
          { x: width * 0.22, y: height * 0.16 },
          { x: width * 0.28, y: height * 0.22 },
          { x: width * 0.44, y: height * 0.22 },
        ],
        // Top Overhead Track
        [
          { x: width * 0.06, y: 0 },
          { x: width * 0.06, y: height * 0.1 },
          { x: width * 0.14, y: height * 0.18 },
          { x: width * 0.36, y: height * 0.18 },
          { x: width * 0.42, y: height * 0.12 },
          { x: width * 0.6, y: height * 0.12 },
        ],
        // Right Side Sensor Highway
        [
          { x: width, y: height * 0.26 },
          { x: width * 0.82, y: height * 0.26 },
          { x: width * 0.74, y: height * 0.34 },
          { x: width * 0.74, y: height * 0.58 },
          { x: width * 0.68, y: height * 0.64 },
          { x: width * 0.48, y: height * 0.64 },
        ],
        // Bottom-Right Line
        [
          { x: width, y: height * 0.75 },
          { x: width * 0.82, y: height * 0.75 },
          { x: width * 0.74, y: height * 0.82 },
          { x: width * 0.52, y: height * 0.82 },
        ],
        // Mid-Left Bus
        [
          { x: 0, y: height * 0.46 },
          { x: width * 0.18, y: height * 0.46 },
          { x: width * 0.24, y: height * 0.52 },
          { x: width * 0.38, y: height * 0.52 },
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
            speed: 65 + Math.random() * 50,
            length: 30 + Math.random() * 20,
            color: Math.random() > 0.4 ? "#ff6b00" : "#ffaa40",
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
        { angle: 0.45, distanceRatio: 0.36, label: "OBSTACLE_01", pingAlpha: 0 },
        { angle: 1.25, distanceRatio: 0.7, label: "ROVER_BEACON", pingAlpha: 0 },
        { angle: 2.4, distanceRatio: 0.5, label: "SONAR_ECHO", pingAlpha: 0 },
        { angle: 3.6, distanceRatio: 0.84, label: "TELEMETRY_TX", pingAlpha: 0 },
        { angle: 4.5, distanceRatio: 0.58, label: "WAYPOINT_A", pingAlpha: 0 },
        { angle: 5.7, distanceRatio: 0.76, label: "IMU_CALIB", pingAlpha: 0 },
      ];
    };

    initRadarTargets();

    let radarAngle = 0;
    const radarSpeed = 1.4; // rad/s

    // =========================================================================
    // 3. PERSPECTIVE TERRAIN GRID (AUTONOMOUS HORIZON)
    // =========================================================================
    let gridOffset = 0;
    const gridSpeed = 28;

    let lastTime = performance.now();

    const render = (currentTime: number) => {
      if (!isVisible) return;

      const dt = Math.min((currentTime - lastTime) / 1000, 0.1);
      lastTime = currentTime;

      // Mouse smooth interpolation
      mouse.x += (mouse.targetX - mouse.x) * 0.08;
      mouse.y += (mouse.targetY - mouse.y) * 0.08;

      ctx.clearRect(0, 0, width, height);

      const isMobile = width < 768;

      // Center radar on right side (desktop) or center-right (mobile)
      const radarCenterX = isMobile ? width * 0.8 : width * 0.74;
      const radarCenterY = height * 0.44;
      const radarRadius = Math.min(width, height) * (isMobile ? 0.36 : 0.38);

      // =======================================================================
      // A. PERSPECTIVE 3D GROUND HORIZON GRID
      // =======================================================================
      const horizonY = height * 0.6;
      const groundHeight = height - horizonY;

      if (groundHeight > 20) {
        gridOffset = (gridOffset + gridSpeed * dt) % 40;

        ctx.save();
        // Perspective Horizon Line (Vibrant Laser Orange)
        ctx.beginPath();
        const horizGlow = ctx.createLinearGradient(0, 0, width, 0);
        horizGlow.addColorStop(0, "rgba(255, 107, 0, 0.1)");
        horizGlow.addColorStop(0.3, "rgba(255, 107, 0, 0.75)");
        horizGlow.addColorStop(0.7, "rgba(255, 107, 0, 0.75)");
        horizGlow.addColorStop(1, "rgba(255, 107, 0, 0.1)");
        ctx.strokeStyle = horizGlow;
        ctx.lineWidth = 1.5;
        ctx.moveTo(0, horizonY);
        ctx.lineTo(width, horizonY);
        ctx.stroke();

        // Radiating Perspective Lines
        const vanishingX = width * 0.65;
        const lineCount = isMobile ? 12 : 22;
        ctx.strokeStyle = "rgba(255, 107, 0, 0.22)";
        ctx.lineWidth = 1;

        for (let i = 0; i <= lineCount; i++) {
          const bottomX = (width / lineCount) * i;
          ctx.beginPath();
          ctx.moveTo(vanishingX, horizonY);
          ctx.lineTo(bottomX, height);
          ctx.stroke();
        }

        // Horizontal Grid Bars advancing toward viewer
        const barSteps = isMobile ? 8 : 12;
        for (let i = 1; i <= barSteps; i++) {
          const progress = (i * 40 - gridOffset) / (barSteps * 40);
          if (progress <= 0) continue;
          const py = horizonY + Math.pow(progress, 2.1) * groundHeight;
          const alpha = Math.sin(progress * Math.PI) * 0.32;

          ctx.beginPath();
          ctx.strokeStyle = `rgba(255, 122, 26, ${alpha})`;
          ctx.lineWidth = 0.9 + progress * 1.2;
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

        // Draw circuit track (Vibrant, Visible)
        ctx.beginPath();
        ctx.strokeStyle = "rgba(255, 107, 0, 0.35)";
        ctx.lineWidth = 1.5;
        ctx.moveTo(pts[0].x, pts[0].y);
        for (let i = 1; i < pts.length; i++) {
          ctx.lineTo(pts[i].x, pts[i].y);
        }
        ctx.stroke();

        // Terminal solder pads at points
        pts.forEach((pt, idx) => {
          if (idx === 0 || idx === pts.length - 1) {
            ctx.beginPath();
            ctx.arc(pt.x, pt.y, 3.5, 0, Math.PI * 2);
            ctx.fillStyle = "rgba(255, 107, 0, 0.65)";
            ctx.fill();
            ctx.strokeStyle = "#ffffff";
            ctx.lineWidth = 1;
            ctx.stroke();
          } else {
            ctx.beginPath();
            ctx.arc(pt.x, pt.y, 2, 0, Math.PI * 2);
            ctx.fillStyle = "rgba(255, 107, 0, 0.4)";
            ctx.fill();
          }
        });

        // Animate data packets
        trace.packets.forEach((pkt) => {
          pkt.distance = (pkt.distance + pkt.speed * dt) % trace.totalLength;

          const head = getPointAlongPath(pts, pkt.distance);
          const tailDist = Math.max(0, pkt.distance - pkt.length);
          const tail = getPointAlongPath(pts, tailDist);

          // Energy packet laser line
          const grad = ctx.createLinearGradient(tail.x, tail.y, head.x, head.y);
          grad.addColorStop(0, "rgba(255, 107, 0, 0)");
          grad.addColorStop(0.6, pkt.color);
          grad.addColorStop(1, "#ffffff");

          ctx.beginPath();
          ctx.strokeStyle = grad;
          ctx.lineWidth = 3;
          ctx.lineCap = "round";
          ctx.moveTo(tail.x, tail.y);
          ctx.lineTo(head.x, head.y);
          ctx.stroke();

          // Packet head glow
          ctx.beginPath();
          ctx.arc(head.x, head.y, 3, 0, Math.PI * 2);
          ctx.fillStyle = "#ffffff";
          ctx.shadowColor = "#ff6b00";
          ctx.shadowBlur = 10;
          ctx.fill();
          ctx.shadowBlur = 0;
        });
      });
      ctx.restore();

      // =======================================================================
      // C. AUTONOMOUS 360° LIDAR RADAR SCANNER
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
          ? "rgba(255, 107, 0, 0.45)"
          : "rgba(255, 107, 0, 0.22)";
        ctx.lineWidth = idx === ringSteps.length - 1 ? 1.4 : 0.9;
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
      ctx.strokeStyle = "rgba(255, 107, 0, 0.3)";
      ctx.lineWidth = 1;
      ctx.moveTo(radarCenterX - radarRadius * 1.08, radarCenterY);
      ctx.lineTo(radarCenterX + radarRadius * 1.08, radarCenterY);
      ctx.moveTo(radarCenterX, radarCenterY - radarRadius * 1.08);
      ctx.lineTo(radarCenterX, radarCenterY + radarRadius * 1.08);
      ctx.stroke();

      // Cardinal Bearing Degree Ticks
      const cardinalAngles = [0, Math.PI * 0.5, Math.PI, Math.PI * 1.5];
      const cardinalLabels = ["090°", "180°", "270°", "000° [N]"];
      ctx.font = "10px ui-monospace, SFMono-Regular, Menlo, monospace";
      ctx.fillStyle = "rgba(255, 140, 26, 0.85)";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      cardinalAngles.forEach((ang, idx) => {
        const tx = radarCenterX + Math.cos(ang) * (radarRadius + 16);
        const ty = radarCenterY + Math.sin(ang) * (radarRadius + 16);
        ctx.fillText(cardinalLabels[idx], tx, ty);
      });

      // 360° Radar Rotating Sweep Cone
      const sweepArc = 0.55;
      const sweepGrad = ctx.createRadialGradient(
        radarCenterX,
        radarCenterY,
        0,
        radarCenterX,
        radarCenterY,
        radarRadius
      );
      sweepGrad.addColorStop(0, "rgba(255, 107, 0, 0.35)");
      sweepGrad.addColorStop(1, "rgba(255, 107, 0, 0.04)");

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
      beamGrad.addColorStop(0, "rgba(255, 255, 255, 0.95)");
      beamGrad.addColorStop(0.3, "rgba(255, 140, 26, 0.9)");
      beamGrad.addColorStop(1, "rgba(255, 107, 0, 0.2)");

      ctx.strokeStyle = beamGrad;
      ctx.lineWidth = 2;
      ctx.moveTo(radarCenterX, radarCenterY);
      ctx.lineTo(beamX, beamY);
      ctx.stroke();

      // Central Hub Node
      ctx.beginPath();
      ctx.arc(radarCenterX, radarCenterY, 5, 0, Math.PI * 2);
      ctx.fillStyle = "#ffffff";
      ctx.shadowColor = "#ff6b00";
      ctx.shadowBlur = 14;
      ctx.fill();
      ctx.shadowBlur = 0;

      // Radar Targets / Detected Obstacles
      radarTargets.forEach((target) => {
        const tx = radarCenterX + Math.cos(target.angle) * (radarRadius * target.distanceRatio);
        const ty = radarCenterY + Math.sin(target.angle) * (radarRadius * target.distanceRatio);

        const angleDiff = ((radarAngle - target.angle + Math.PI * 2) % (Math.PI * 2));
        if (angleDiff >= 0 && angleDiff < 0.14) {
          target.pingAlpha = 1.0;
        } else {
          target.pingAlpha = Math.max(0, target.pingAlpha - dt * 0.7);
        }

        const baseAlpha = 0.4 + target.pingAlpha * 0.6;
        ctx.beginPath();
        ctx.arc(tx, ty, 3.5, 0, Math.PI * 2);
        ctx.fillStyle = target.pingAlpha > 0.4
          ? `rgba(255, 255, 255, ${baseAlpha})`
          : `rgba(255, 122, 26, ${baseAlpha})`;
        ctx.fill();

        if (target.pingAlpha > 0.05) {
          const waveRadius = 4 + (1 - target.pingAlpha) * 26;
          ctx.beginPath();
          ctx.arc(tx, ty, waveRadius, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(255, 107, 0, ${target.pingAlpha * 0.85})`;
          ctx.lineWidth = 1.2;
          ctx.stroke();

          ctx.font = "9px ui-monospace, SFMono-Regular, Menlo, monospace";
          ctx.fillStyle = `rgba(255, 180, 64, ${target.pingAlpha})`;
          ctx.textAlign = "left";
          ctx.fillText(`+ ${target.label}`, tx + 9, ty - 4);
        }
      });
      ctx.restore();

      // =======================================================================
      // D. INTERACTIVE MOUSE TARGETING RETICLE
      // =======================================================================
      if (mouse.x > 0 && mouse.y > 0 && mouse.x < width && mouse.y < height) {
        ctx.save();
        const reticleRadius = 20;

        ctx.strokeStyle = "rgba(255, 140, 26, 0.7)";
        ctx.lineWidth = 1;
        ctx.setLineDash([3, 4]);
        ctx.beginPath();
        ctx.arc(mouse.x, mouse.y, reticleRadius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);

        // Tactical Corner Brackets
        const brk = 7;
        ctx.strokeStyle = "#ff6b00";
        ctx.lineWidth = 1.5;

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
        ctx.font = "9px ui-monospace, SFMono-Regular, Menlo, monospace";
        ctx.fillStyle = "rgba(255, 180, 64, 0.85)";
        ctx.textAlign = "left";
        ctx.fillText(
          `X:${Math.round(mouse.x)} Y:${Math.round(mouse.y)} [AIM_LOCK]`,
          mouse.x + reticleRadius + 7,
          mouse.y + 4
        );
        ctx.restore();
      }

      // =======================================================================
      // E. ROST TELEMETRY HUD LABELS (TOP RIGHT)
      // =======================================================================
      ctx.save();
      ctx.font = "10px ui-monospace, SFMono-Regular, Menlo, monospace";
      ctx.fillStyle = "rgba(255, 140, 26, 0.65)";

      if (!isMobile) {
        ctx.textAlign = "right";
        ctx.fillText("FACULTY OF TECHNOLOGY // RAJARATA UNIVERSITY", width - 24, 28);
        ctx.fillText("AUTONOMOUS SLAM TELEMETRY [ACTIVE]", width - 24, 44);
        ctx.fillText("GPS COORDS: 08°21'22\"N  80°30'15\"E", width - 24, 60);
      }
      ctx.restore();

      animationFrameId = requestAnimationFrame(render);
    };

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

    lastTime = performance.now();
    render(lastTime);

    return () => {
      cancelAnimationFrame(animationFrameId);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseout", handleMouseLeave);
      window.removeEventListener("resize", handleResize);
      clearTimeout(resizeTimer);
    };
  }, []);

  return (
    <div
      className={`fixed inset-0 w-full h-full pointer-events-none overflow-hidden select-none z-0 ${className}`}
      aria-hidden="true"
    >
      {/* Deep Obsidian Canvas Base */}
      <div className="absolute inset-0 bg-[#070707] -z-10" />

      {/* Ambient Radial Glowing Orbs */}
      <div className="absolute top-1/3 left-1/3 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-[radial-gradient(circle,rgba(255,107,0,0.18)_0%,rgba(204,85,0,0.05)_50%,transparent_75%)] rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-1/2 right-1/4 -translate-y-1/2 w-[550px] h-[550px] bg-[radial-gradient(circle,rgba(255,122,26,0.14)_0%,transparent_65%)] rounded-full blur-3xl pointer-events-none" />

      {/* Cybernetic Dot Matrix Grid */}
      <div
        className="absolute inset-0 opacity-20 mix-blend-screen pointer-events-none"
        style={{
          backgroundImage:
            "radial-gradient(rgba(255, 122, 26, 0.4) 1.5px, transparent 1.5px)",
          backgroundSize: "28px 28px",
        }}
      />

      {/* High-Performance Canvas Animation Layer */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full"
        style={{ transform: "translateZ(0)", willChange: "transform" }}
      />

      {/* Soft directional gradient for readability without killing background */}
      <div className="absolute inset-0 bg-gradient-to-r from-[#070707]/85 via-[#070707]/35 to-transparent pointer-events-none" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#070707]/90 via-transparent to-[#070707]/40 pointer-events-none" />
    </div>
  );
}
