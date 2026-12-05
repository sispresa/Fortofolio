import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Zap } from 'lucide-react';

interface WelcomeSplashProps {
  ownerName: string;
  profession?: string;
  avatarUrl?: string;
  welcomeMessage?: string;
  onEnter: () => void;
}

interface BoltSegment {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  width: number;
  alpha: number;
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
}

function buildLightning(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  displace: number,
  depth: number,
  out: BoltSegment[],
  width = 2.2
) {
  if (depth === 0) {
    out.push({ x1, y1, x2, y2, width, alpha: 0.95 });
    return;
  }
  const midX = (x1 + x2) / 2 + (Math.random() - 0.5) * displace;
  const midY = (y1 + y2) / 2 + (Math.random() - 0.5) * displace;
  buildLightning(x1, y1, midX, midY, displace * 0.55, depth - 1, out, width);
  buildLightning(midX, midY, x2, y2, displace * 0.55, depth - 1, out, width);

  if (depth >= 2 && Math.random() > 0.42) {
    const angle = Math.atan2(y2 - y1, x2 - x1) + (Math.random() - 0.5) * 1.4;
    const len = 36 + Math.random() * 68;
    buildLightning(
      midX,
      midY,
      midX + Math.cos(angle) * len,
      midY + Math.sin(angle) * len,
      displace * 0.38,
      depth - 2,
      out,
      width * 0.55
    );
  }
}

export function WelcomeSplash({
  ownerName,
  profession = 'Fotografi · Desain · Web Developer',
  avatarUrl,
  welcomeMessage = 'Selamat Datang',
  onEnter,
}: WelcomeSplashProps) {
  const [stage, setStage] = useState<'welcome' | 'identity'>('welcome');
  const [imgFailed, setImgFailed] = useState(false);
  const stageRef = useRef<'welcome' | 'identity'>('welcome');
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    stageRef.current = stage;
  }, [stage]);

  useEffect(() => {
    setImgFailed(false);
  }, [avatarUrl]);

  // Sequence timeline: Phase 1 (Welcome + Lightning) -> Phase 2 (Name + Profile Photo) -> Enter Homepage
  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const stageSwitchDelay = reducedMotion ? 900 : 1850;
    const totalDuration = reducedMotion ? 1900 : 3900;

    const stageTimer = setTimeout(() => {
      setStage('identity');
    }, stageSwitchDelay);

    const exitTimer = setTimeout(() => {
      onEnter();
    }, totalDuration);

    return () => {
      clearTimeout(stageTimer);
      clearTimeout(exitTimer);
    };
  }, [onEnter]);

  // Preload profile photo during Stage 1 so Stage 2 appears instantaneously
  useEffect(() => {
    if (!avatarUrl) return;
    const img = new Image();
    img.referrerPolicy = 'no-referrer';
    img.src = avatarUrl;
  }, [avatarUrl]);

  // Fullscreen Retina Electric Lightning Canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = 0;
    let height = 0;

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
    resize();
    window.addEventListener('resize', resize);

    let animId = 0;
    let frame = 0;
    let flashAlpha = 0.22;
    let activeBolts: BoltSegment[] = [];
    let nextStrikeFrame = 0;
    let lastStage: 'welcome' | 'identity' = 'welcome';
    const sparks: Spark[] = [];

    const spawnSparks = (cx: number, cy: number, count: number) => {
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 1.2 + Math.random() * 4.5;
        sparks.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 0,
          maxLife: 20 + Math.random() * 24,
          size: 1 + Math.random() * 1.8,
        });
      }
    };

    const triggerBolts = (currentStage: 'welcome' | 'identity') => {
      activeBolts = [];
      const cx = width * 0.5;
      const cy = currentStage === 'welcome' ? height * 0.48 : height * 0.42;

      if (currentStage === 'welcome') {
        // Dramatic diagonal lightning strikes converging around the Welcome headline
        const strikes = 2 + Math.floor(Math.random() * 2);
        for (let i = 0; i < strikes; i++) {
          const fromLeft = i % 2 === 0;
          const sx = fromLeft ? width * (0.05 + Math.random() * 0.25) : width * (0.7 + Math.random() * 0.25);
          const sy = Math.random() * height * 0.14;
          const ex = cx + (Math.random() - 0.5) * Math.min(width * 0.48, 360);
          const ey = cy + (Math.random() - 0.5) * 140;
          buildLightning(sx, sy, ex, ey, Math.min(width, height) * 0.14, 4, activeBolts, 2.2);
          spawnSparks(ex, ey, 7);
        }
        flashAlpha = 0.22;
      } else {
        // Focused electric arcs orbiting the profile photo & name medallion
        const ringRadius = Math.min(width, height) < 640 ? 92 : 120;
        const arcs = 3;
        for (let i = 0; i < arcs; i++) {
          const a1 = Math.random() * Math.PI * 2;
          const a2 = a1 + (0.65 + Math.random() * 0.8) * (Math.random() > 0.5 ? 1 : -1);
          const sx = cx + Math.cos(a1) * ringRadius;
          const sy = cy + Math.sin(a1) * ringRadius;
          const ex = cx + Math.cos(a2) * (ringRadius + 38 + Math.random() * 55);
          const ey = cy + Math.sin(a2) * (ringRadius + 38 + Math.random() * 55);
          buildLightning(sx, sy, ex, ey, 36, 3, activeBolts, 1.8);
          spawnSparks(sx, sy, 4);
        }
        flashAlpha = 0.14;
      }
    };

    const render = () => {
      frame += 1;
      const currentStage = stageRef.current;

      if (currentStage !== lastStage) {
        lastStage = currentStage;
        triggerBolts(currentStage);
        flashAlpha = 0.34;
        nextStrikeFrame = frame + 10;
      }

      if (!reducedMotion && frame >= nextStrikeFrame) {
        triggerBolts(currentStage);
        nextStrikeFrame = frame + (currentStage === 'welcome' ? 12 + Math.floor(Math.random() * 12) : 10 + Math.floor(Math.random() * 10));
      }

      ctx.clearRect(0, 0, width, height);

      // Ambient deep electric glow
      const cx = width * 0.5;
      const cy = currentStage === 'welcome' ? height * 0.5 : height * 0.43;
      const glow = ctx.createRadialGradient(cx, cy, 10, cx, cy, Math.max(width, height) * 0.55);
      glow.addColorStop(0, `rgba(37, 99, 235, ${0.18 + flashAlpha * 0.55})`);
      glow.addColorStop(0.45, 'rgba(15, 23, 42, 0.25)');
      glow.addColorStop(1, 'rgba(5, 5, 7, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, width, height);

      // Brief atmospheric flash decay
      if (flashAlpha > 0.005) {
        ctx.fillStyle = `rgba(147, 197, 253, ${flashAlpha * 0.35})`;
        ctx.fillRect(0, 0, width, height);
        flashAlpha *= 0.86;
      }

      // Draw active lightning bolts
      if (!reducedMotion && activeBolts.length > 0) {
        ctx.save();
        ctx.lineCap = 'round';
        for (const seg of activeBolts) {
          // Outer cobalt plasma aura
          ctx.strokeStyle = `rgba(59, 130, 246, ${seg.alpha * 0.65})`;
          ctx.shadowColor = 'rgba(96, 165, 250, 0.95)';
          ctx.shadowBlur = 18;
          ctx.lineWidth = seg.width * 2.5;
          ctx.beginPath();
          ctx.moveTo(seg.x1, seg.y1);
          ctx.lineTo(seg.x2, seg.y2);
          ctx.stroke();

          // Bright white-blue electric core
          ctx.strokeStyle = `rgba(239, 246, 255, ${seg.alpha})`;
          ctx.shadowBlur = 6;
          ctx.lineWidth = seg.width * 0.8;
          ctx.beginPath();
          ctx.moveTo(seg.x1, seg.y1);
          ctx.lineTo(seg.x2, seg.y2);
          ctx.stroke();

          seg.alpha *= 0.91;
        }
        ctx.restore();
      }

      // Update & render floating electric sparks
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.x += s.vx;
        s.y += s.vy;
        s.vx *= 0.96;
        s.vy *= 0.96;
        s.life += 1;
        if (s.life >= s.maxLife) {
          sparks.splice(i, 1);
          continue;
        }
        const opacity = 1 - s.life / s.maxLife;
        ctx.fillStyle = `rgba(191, 219, 254, ${opacity})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!reducedMotion) {
        animId = requestAnimationFrame(render);
      }
    };

    render();

    return () => {
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(animId);
    };
  }, []);

  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.03 }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden bg-[#050507] px-6 text-center"
    >
      {/* Dynamic Electric Lightning Backdrop */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
      />

      {/* Foreground Two-Stage Sequence */}
      <div className="relative z-10 w-full max-w-lg">
        <AnimatePresence mode="wait">
          {stage === 'welcome' ? (
            <motion.div
              key="stage-welcome"
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.06, filter: 'blur(6px)' }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="space-y-4"
            >
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35 }}
                className="inline-flex items-center gap-1.5 text-xs font-medium tracking-[0.22em] text-blue-400 uppercase"
              >
                <Zap className="h-3.5 w-3.5 text-blue-400" />
                <span>{welcomeMessage}</span>
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
                className="text-balance text-3xl sm:text-5xl font-semibold tracking-tight text-white drop-shadow-[0_0_24px_rgba(59,130,246,0.45)]"
              >
                Welcome to My Portfolio
              </motion.h1>

              <motion.div
                initial={{ scaleX: 0, opacity: 0 }}
                animate={{ scaleX: 1, opacity: 1 }}
                transition={{ duration: 0.65, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
                className="mx-auto h-[2px] w-32 bg-gradient-to-r from-transparent via-blue-400 to-transparent"
              />
            </motion.div>
          ) : (
            <motion.div
              key="stage-identity"
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-col items-center space-y-5"
            >
              {/* Profile Photo with Electric Halo Ring */}
              <motion.div
                initial={{ scale: 0.78, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                className="relative"
              >
                <div
                  aria-hidden="true"
                  className="absolute -inset-2 rounded-full bg-blue-500/25 blur-xl animate-pulse"
                />
                <div className="relative h-28 w-28 sm:h-36 sm:w-36 overflow-hidden rounded-full border-2 border-blue-400/80 bg-[#0b0e18] shadow-[0_0_40px_rgba(59,130,246,0.45)]">
                  {avatarUrl && !imgFailed ? (
                    <img
                      src={avatarUrl}
                      alt={ownerName}
                      referrerPolicy="no-referrer"
                      onError={() => setImgFailed(true)}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-blue-900/50 to-zinc-950">
                      <span className="text-3xl font-semibold text-blue-300">
                        {ownerName.slice(0, 2).toUpperCase()}
                      </span>
                    </div>
                  )}
                </div>
              </motion.div>

              {/* Owner Name & Core Specialties */}
              <div className="space-y-1.5">
                <motion.h2
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45, delay: 0.12 }}
                  className="text-balance text-2xl sm:text-4xl font-semibold tracking-tight text-white"
                >
                  {ownerName}
                </motion.h2>
                <motion.p
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: 0.22 }}
                  className="text-xs sm:text-sm font-medium text-blue-300/90"
                >
                  {profession}
                </motion.p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Bottom Progress Indicator (Automatic Transition) */}
      <div className="relative z-10 mt-10 flex flex-col items-center">
        <div className="h-[2px] w-44 overflow-hidden rounded-full bg-white/10">
          <motion.div
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 3.7, ease: 'linear' }}
            style={{ transformOrigin: 'left' }}
            className="h-full w-full bg-gradient-to-r from-blue-500 via-sky-300 to-blue-400"
          />
        </div>
      </div>
    </motion.div>
  );
}
