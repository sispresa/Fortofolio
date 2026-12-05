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
  hue: 'blue' | 'cyan' | 'violet';
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
}

interface AmbientOrb {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  alpha: number;
  color: string;
}

function buildLightning(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  displace: number,
  depth: number,
  out: BoltSegment[],
  width = 2.2,
  hue: 'blue' | 'cyan' | 'violet' = 'blue'
) {
  if (depth === 0) {
    out.push({ x1, y1, x2, y2, width, alpha: 0.96, hue });
    return;
  }
  const midX = (x1 + x2) / 2 + (Math.random() - 0.5) * displace;
  const midY = (y1 + y2) / 2 + (Math.random() - 0.5) * displace;
  buildLightning(x1, y1, midX, midY, displace * 0.55, depth - 1, out, width, hue);
  buildLightning(midX, midY, x2, y2, displace * 0.55, depth - 1, out, width, hue);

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
      width * 0.55,
      hue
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

  // Sequence timeline: Phase 1 (Welcome + Lightning) -> Phase 2 (Name + Profile Photo) -> Auto-enter Homepage
  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const stageSwitchDelay = reducedMotion ? 900 : 1900;
    const totalDuration = reducedMotion ? 1900 : 3950;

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

  // Preload profile photo during Stage 1 so Stage 2 displays without any flash
  useEffect(() => {
    if (!avatarUrl) return;
    const img = new Image();
    img.referrerPolicy = 'no-referrer';
    img.src = avatarUrl;
  }, [avatarUrl]);

  // Fullscreen Retina Dynamic Aurora + Perspective Cyber Grid + Starlight Particles + Electric Lightning
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = 0;
    let height = 0;
    const ambientOrbs: AmbientOrb[] = [];

    const initOrbs = () => {
      ambientOrbs.length = 0;
      const palette = ['56, 189, 248', '96, 165, 250', '167, 139, 250'];
      for (let i = 0; i < 42; i++) {
        ambientOrbs.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.45,
          vy: -0.25 - Math.random() * 0.65,
          r: 1 + Math.random() * 2.4,
          alpha: 0.2 + Math.random() * 0.55,
          color: palette[i % palette.length],
        });
      }
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      initOrbs();
    };
    resize();
    window.addEventListener('resize', resize);

    let animId = 0;
    let frame = 0;
    let flashAlpha = 0.24;
    let activeBolts: BoltSegment[] = [];
    let nextStrikeFrame = 0;
    let lastStage: 'welcome' | 'identity' = 'welcome';
    const sparks: Spark[] = [];

    const spawnSparks = (cx: number, cy: number, count: number, color: string) => {
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 1.4 + Math.random() * 4.8;
        sparks.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 0,
          maxLife: 22 + Math.random() * 26,
          size: 1.1 + Math.random() * 2,
          color,
        });
      }
    };

    const triggerBolts = (currentStage: 'welcome' | 'identity') => {
      activeBolts = [];
      const cx = width * 0.5;
      const cy = currentStage === 'welcome' ? height * 0.48 : height * 0.42;
      const hues: ('blue' | 'cyan' | 'violet')[] = ['cyan', 'blue', 'violet'];

      if (currentStage === 'welcome') {
        const strikes = 3;
        for (let i = 0; i < strikes; i++) {
          const fromLeft = i % 2 === 0;
          const sx = fromLeft
            ? width * (0.04 + Math.random() * 0.28)
            : width * (0.68 + Math.random() * 0.28);
          const sy = Math.random() * height * 0.14;
          const ex = cx + (Math.random() - 0.5) * Math.min(width * 0.52, 380);
          const ey = cy + (Math.random() - 0.5) * 140;
          const hue = hues[i % hues.length];
          buildLightning(sx, sy, ex, ey, Math.min(width, height) * 0.14, 4, activeBolts, 2.3, hue);
          spawnSparks(ex, ey, 8, hue === 'violet' ? '216, 180, 254' : '165, 243, 252');
        }
        flashAlpha = 0.22;
      } else {
        const ringRadius = Math.min(width, height) < 640 ? 94 : 122;
        for (let i = 0; i < 3; i++) {
          const a1 = Math.random() * Math.PI * 2;
          const a2 = a1 + (0.65 + Math.random() * 0.8) * (Math.random() > 0.5 ? 1 : -1);
          const sx = cx + Math.cos(a1) * ringRadius;
          const sy = cy + Math.sin(a1) * ringRadius;
          const ex = cx + Math.cos(a2) * (ringRadius + 40 + Math.random() * 58);
          const ey = cy + Math.sin(a2) * (ringRadius + 40 + Math.random() * 58);
          const hue = hues[i % hues.length];
          buildLightning(sx, sy, ex, ey, 36, 3, activeBolts, 1.9, hue);
          spawnSparks(sx, sy, 5, '186, 230, 253');
        }
        flashAlpha = 0.15;
      }
    };

    const drawPerspectiveGrid = (t: number) => {
      const horizonY = height * 0.56;
      const cx = width * 0.5;
      ctx.save();
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.11)';
      ctx.lineWidth = 1;

      // Radial horizon rays
      for (let i = -8; i <= 8; i++) {
        ctx.beginPath();
        ctx.moveTo(cx + i * 24, horizonY);
        ctx.lineTo(cx + i * Math.max(width * 0.14, 130), height);
        ctx.stroke();
      }

      // Moving depth horizon lines
      const offset = (t * 0.7) % 32;
      for (let row = 0; row < 10; row++) {
        const progress = (row * 32 + offset) / 320;
        const y = horizonY + Math.pow(progress, 1.65) * (height - horizonY);
        ctx.strokeStyle = `rgba(96, 165, 250, ${0.04 + progress * 0.14})`;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }
      ctx.restore();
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
        nextStrikeFrame =
          frame + (currentStage === 'welcome' ? 12 + Math.floor(Math.random() * 12) : 10 + Math.floor(Math.random() * 10));
      }

      ctx.clearRect(0, 0, width, height);

      // 1. Subtle Futuristic Cyber Horizon Grid
      drawPerspectiveGrid(frame);

      // 2. Pulsing Concentric Orbital Rings behind center
      const cx = width * 0.5;
      const cy = currentStage === 'welcome' ? height * 0.48 : height * 0.42;
      ctx.save();
      const baseR = Math.min(width, height) < 640 ? 110 : 155;
      for (let rIdx = 0; rIdx < 3; rIdx++) {
        const radius = baseR + rIdx * 48 + Math.sin(frame * 0.03 + rIdx) * 6;
        ctx.strokeStyle =
          rIdx === 1
            ? 'rgba(139, 92, 246, 0.16)'
            : 'rgba(56, 189, 248, 0.14)';
        ctx.lineWidth = 1;
        ctx.setLineDash(rIdx % 2 === 0 ? [8, 12] : []);
        ctx.beginPath();
        ctx.arc(cx, cy, radius, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();

      // 3. Drifting Cosmic Starlight Orbs
      for (const orb of ambientOrbs) {
        if (!reducedMotion) {
          orb.x += orb.vx;
          orb.y += orb.vy;
          if (orb.y < -10) {
            orb.y = height + 10;
            orb.x = Math.random() * width;
          }
          if (orb.x < -10) orb.x = width + 10;
          if (orb.x > width + 10) orb.x = -10;
        }
        ctx.fillStyle = `rgba(${orb.color}, ${orb.alpha})`;
        ctx.beginPath();
        ctx.arc(orb.x, orb.y, orb.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // 4. Center Plasma Surge Glow
      const glow = ctx.createRadialGradient(cx, cy, 12, cx, cy, Math.max(width, height) * 0.55);
      glow.addColorStop(0, `rgba(56, 189, 248, ${0.22 + flashAlpha * 0.45})`);
      glow.addColorStop(0.35, `rgba(124, 58, 237, ${0.16 + flashAlpha * 0.25})`);
      glow.addColorStop(1, 'rgba(5, 8, 22, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, width, height);

      // Brief flash wash
      if (flashAlpha > 0.005) {
        ctx.fillStyle = `rgba(186, 230, 253, ${flashAlpha * 0.3})`;
        ctx.fillRect(0, 0, width, height);
        flashAlpha *= 0.86;
      }

      // 5. Electric Lightning Bolts
      if (!reducedMotion && activeBolts.length > 0) {
        ctx.save();
        ctx.lineCap = 'round';
        for (const seg of activeBolts) {
          const outer =
            seg.hue === 'cyan'
              ? `rgba(6, 182, 212, ${seg.alpha * 0.7})`
              : seg.hue === 'violet'
                ? `rgba(139, 92, 246, ${seg.alpha * 0.7})`
                : `rgba(59, 130, 246, ${seg.alpha * 0.7})`;
          ctx.strokeStyle = outer;
          ctx.shadowColor = outer;
          ctx.shadowBlur = 18;
          ctx.lineWidth = seg.width * 2.5;
          ctx.beginPath();
          ctx.moveTo(seg.x1, seg.y1);
          ctx.lineTo(seg.x2, seg.y2);
          ctx.stroke();

          ctx.strokeStyle = `rgba(240, 249, 255, ${seg.alpha})`;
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

      // 6. Electric Sparks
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
        ctx.fillStyle = `rgba(${s.color}, ${opacity})`;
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
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-[#060919] via-[#0c1638] to-[#190e36] px-6 text-center"
    >
      {/* Animated Aurora Gradient Orbs in Background */}
      <motion.div
        aria-hidden="true"
        animate={{ x: [0, 35, -20, 0], y: [0, -25, 18, 0], scale: [1, 1.1, 0.95, 1] }}
        transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute -top-24 -left-24 h-[380px] w-[380px] rounded-full bg-cyan-500/20 blur-[120px]"
      />
      <motion.div
        aria-hidden="true"
        animate={{ x: [0, -30, 25, 0], y: [0, 28, -18, 0], scale: [1, 0.94, 1.12, 1] }}
        transition={{ duration: 11, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute -bottom-24 -right-24 h-[420px] w-[420px] rounded-full bg-violet-600/25 blur-[130px]"
      />

      {/* Dynamic Cyber Grid, Particles & Electric Lightning Canvas */}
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
                className="inline-flex items-center gap-1.5 text-xs font-medium tracking-[0.22em] text-cyan-300 uppercase"
              >
                <Zap className="h-3.5 w-3.5 text-cyan-300" />
                <span>{welcomeMessage}</span>
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
                className="text-balance text-3xl sm:text-5xl font-semibold tracking-tight text-white drop-shadow-[0_0_28px_rgba(56,189,248,0.55)]"
              >
                Welcome to My Portfolio
              </motion.h1>

              <motion.div
                initial={{ scaleX: 0, opacity: 0 }}
                animate={{ scaleX: 1, opacity: 1 }}
                transition={{ duration: 0.65, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
                className="mx-auto h-[2px] w-36 bg-gradient-to-r from-cyan-400 via-blue-400 to-violet-400"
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
              {/* Profile Photo with Cosmic Electric Ring */}
              <motion.div
                initial={{ scale: 0.78, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                className="relative"
              >
                <div
                  aria-hidden="true"
                  className="absolute -inset-3 rounded-full bg-gradient-to-tr from-cyan-400/40 via-blue-500/35 to-violet-500/40 blur-xl animate-pulse"
                />
                <div className="relative h-28 w-28 sm:h-36 sm:w-36 overflow-hidden rounded-full border-2 border-cyan-300/80 bg-[#0b0e18] shadow-[0_0_45px_rgba(56,189,248,0.5)]">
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
                      <span className="text-3xl font-semibold text-cyan-300">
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
                  className="text-xs sm:text-sm font-medium text-cyan-200/90"
                >
                  {profession}
                </motion.p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Automatic Progress Indicator */}
      <div className="relative z-10 mt-10 flex flex-col items-center">
        <div className="h-[2px] w-44 overflow-hidden rounded-full bg-white/15">
          <motion.div
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 3.75, ease: 'linear' }}
            style={{ transformOrigin: 'left' }}
            className="h-full w-full bg-gradient-to-r from-cyan-400 via-blue-400 to-violet-400"
          />
        </div>
      </div>
    </motion.div>
  );
}
