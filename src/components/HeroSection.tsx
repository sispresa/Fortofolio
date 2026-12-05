import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowDownRight, ArrowUpRight, Zap } from 'lucide-react';
import type { HeroContent } from '../types/portfolio';
import { AuroraCanvas } from './AuroraCanvas';
import { MagneticButton } from './MagneticButton';
import { SpiderAlterEgoArt } from './SpiderAlterEgoArt';

interface HeroSectionProps {
  hero: HeroContent;
  totalProjects: number;
  onExploreWork: () => void;
  onContactMe: () => void;
}

export function HeroSection({
  hero,
  totalProjects,
  onExploreWork,
  onContactMe,
}: HeroSectionProps) {
  const roles = hero.rotatingRoles.length > 0 ? hero.rotatingRoles : ['Web Developer'];
  const [roleIndex, setRoleIndex] = useState(0);
  const [imgFailed, setImgFailed] = useState(false);
  const [hoverImgFailed, setHoverImgFailed] = useState(false);

  const cardRef = useRef<HTMLDivElement>(null);
  const [isSpiderActive, setIsSpiderActive] = useState(false);
  const [originPct, setOriginPct] = useState<{ x: number; y: number }>({ x: 50, y: 42 });
  const [tilt, setTilt] = useState<{ rx: number; ry: number }>({ rx: 0, ry: 0 });

  useEffect(() => {
    setImgFailed(false);
  }, [hero.avatarUrl]);

  useEffect(() => {
    setHoverImgFailed(false);
  }, [hero.hoverAvatarUrl]);

  useEffect(() => {
    if (roles.length <= 1) return;
    const interval = setInterval(() => {
      setRoleIndex((prev) => (prev + 1) % roles.length);
    }, 2600);
    return () => clearInterval(interval);
  }, [roles.length]);

  const updatePointerCoords = (e: MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const xPct = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
    const yPct = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
    setOriginPct({ x: xPct, y: yPct });
    setTilt({
      rx: ((yPct - 50) / 50) * -6,
      ry: ((xPct - 50) / 50) * 6,
    });
  };

  const handleMouseEnter = (e: MouseEvent<HTMLDivElement>) => {
    updatePointerCoords(e);
    setIsSpiderActive(true);
  };

  const handleMouseLeave = () => {
    setIsSpiderActive(false);
    setTilt({ rx: 0, ry: 0 });
  };

  const currentRole = roles[roleIndex % roles.length];
  const hasCustomHoverImage = Boolean(hero.hoverAvatarUrl && !hoverImgFailed);

  return (
    <section
      id="home"
      className="relative flex min-h-[86vh] items-center pt-20 pb-12 sm:pt-24 sm:pb-16 overflow-hidden border-b border-white/[0.06]"
    >
      <AuroraCanvas />

      <div className="relative z-10 mx-auto w-full max-w-6xl px-5 sm:px-6 py-4 sm:py-8">
        <div className="grid w-full grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Portrait Card: Compact & centered on Mobile (order-first), right-aligned on Desktop */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.65, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="order-first lg:order-last lg:col-span-5 flex flex-col items-center justify-center"
          >
            <motion.div
              ref={cardRef}
              data-cursor="spider"
              role="button"
              tabIndex={0}
              aria-label="Arahkan kursor atau ketuk foto profil untuk transformasi Spider-Man 3D"
              aria-pressed={isSpiderActive}
              onMouseEnter={handleMouseEnter}
              onMouseMove={updatePointerCoords}
              onMouseLeave={handleMouseLeave}
              onClick={() => setIsSpiderActive((prev) => !prev)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setIsSpiderActive((prev) => !prev);
                }
              }}
              animate={{
                y: isSpiderActive ? -4 : [0, -6, 0],
                rotateX: tilt.rx,
                rotateY: tilt.ry,
              }}
              transition={
                isSpiderActive
                  ? { duration: 0.18, ease: [0.16, 1, 0.3, 1] }
                  : { y: { duration: 5.5, repeat: Infinity, ease: 'easeInOut' } }
              }
              style={{ transformPerspective: 850 }}
              className="group relative w-[200px] sm:w-[250px] lg:w-full lg:max-w-[340px] aspect-[4/5] cursor-pointer select-none rounded-2xl overflow-hidden border border-white/10 bg-[#0b0d13] shadow-[0_20px_60px_rgba(0,0,0,0.65)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
            >
              {/* Layer 1: Normal Portrait */}
              {!imgFailed && hero.avatarUrl ? (
                <img
                  src={hero.avatarUrl}
                  alt={hero.ownerName}
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed(true)}
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]"
                />
              ) : (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-br from-zinc-900 via-[#0e1424] to-zinc-950 p-6 text-center">
                  <span className="font-display text-4xl font-semibold text-blue-400/80">
                    {hero.ownerName.slice(0, 2).toUpperCase()}
                  </span>
                </div>
              )}

              {/* Layer 2: 3D Spider-Man + Lightning Reveal */}
              <div
                aria-hidden={!isSpiderActive}
                className="absolute inset-0 z-10 overflow-hidden transition-[clip-path,opacity] duration-450 ease-[cubic-bezier(0.16,1,0.3,1)]"
                style={{
                  clipPath: isSpiderActive
                    ? `circle(150% at ${originPct.x}% ${originPct.y}%)`
                    : `circle(0% at ${originPct.x}% ${originPct.y}%)`,
                  opacity: isSpiderActive ? 1 : 0,
                }}
              >
                {hasCustomHoverImage ? (
                  <img
                    src={hero.hoverAvatarUrl}
                    alt={`${hero.ownerName} alter-ego`}
                    referrerPolicy="no-referrer"
                    onError={() => setHoverImgFailed(true)}
                    className="h-full w-full object-cover scale-[1.03]"
                  />
                ) : (
                  <SpiderAlterEgoArt
                    glowX={originPct.x}
                    glowY={originPct.y}
                    active={isSpiderActive}
                  />
                )}
              </div>

              {/* Electric Ring Edge */}
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute inset-0 z-20 rounded-2xl transition-all duration-300 ${
                  isSpiderActive
                    ? 'ring-1 ring-inset ring-blue-400/60 shadow-[inset_0_0_36px_rgba(59,130,246,0.3)]'
                    : 'ring-1 ring-inset ring-white/10'
                }`}
              />

              {/* Subtle Bottom Scrim & Hint */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-20 bg-gradient-to-t from-[#050507]/90 via-[#050507]/35 to-transparent"
              />
              <div className="absolute bottom-3 left-3.5 right-3.5 z-30 flex items-center justify-between text-[11px]">
                <span className="font-medium text-white truncate">
                  {isSpiderActive ? 'Spider-Man 3D' : hero.ownerName}
                </span>
                <span className="inline-flex items-center gap-1 text-blue-300/90 shrink-0">
                  <Zap className="h-3 w-3" />
                  <span className="hidden sm:inline">
                    {isSpiderActive ? 'Aktif' : 'Arahkan kursor'}
                  </span>
                  <span className="sm:hidden">{isSpiderActive ? 'Aktif' : 'Ketuk'}</span>
                </span>
              </div>
            </motion.div>
          </motion.div>

          {/* Typographic Intro: Centered cleanly on Mobile, Left-aligned on Desktop */}
          <div className="lg:col-span-7 flex flex-col items-center text-center lg:items-start lg:text-left">
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              className="mb-2.5 text-xs sm:text-sm font-medium text-blue-400"
            >
              {hero.welcomeMessage || 'Selamat Datang'}
            </motion.p>

            <motion.h1
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
              className="text-balance text-[clamp(2rem,4.5vw,3.75rem)] font-semibold leading-[1.08] tracking-tight text-white"
            >
              {hero.ownerName}
            </motion.h1>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
              className="mt-3 flex items-center justify-center lg:justify-start gap-2 text-base sm:text-lg text-zinc-300"
            >
              <span className="text-zinc-400">Keahlian:</span>
              <span className="relative inline-flex h-7 min-w-[140px] items-center justify-center lg:justify-start overflow-hidden">
                <AnimatePresence mode="wait">
                  <motion.span
                    key={currentRole}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                    className="font-semibold text-blue-400"
                  >
                    {currentRole}
                  </motion.span>
                </AnimatePresence>
              </span>
            </motion.div>

            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.18, ease: [0.16, 1, 0.3, 1] }}
              className="mt-4 max-w-md text-sm sm:text-base leading-relaxed text-zinc-300"
            >
              {hero.shortBio}
            </motion.p>

            {/* Clean Compact CTAs */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.24, ease: [0.16, 1, 0.3, 1] }}
              className="mt-7 flex flex-wrap items-center justify-center lg:justify-start gap-3"
            >
              <MagneticButton
                onClick={onExploreWork}
                className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-[0_8px_24px_rgba(37,99,235,0.28)] transition-all duration-150 hover:bg-blue-500 whitespace-nowrap shrink-0"
              >
                <span>{hero.primaryCtaLabel || 'Lihat Karya'}</span>
                <ArrowDownRight className="h-4 w-4" />
              </MagneticButton>

              <MagneticButton
                onClick={onContactMe}
                className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-5 py-3 text-sm font-medium text-zinc-100 backdrop-blur-md transition-all duration-150 hover:border-white/30 hover:bg-white/[0.08] whitespace-nowrap shrink-0"
              >
                <span>{hero.secondaryCtaLabel || 'Hubungi Saya'}</span>
                <ArrowUpRight className="h-4 w-4 text-zinc-400" />
              </MagneticButton>
            </motion.div>

            {/* Minimal Single-Row Stats */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="mt-8 pt-6 border-t border-white/[0.08] flex items-center justify-center lg:justify-start gap-8 text-left"
            >
              <div>
                <p className="font-mono text-xl font-semibold text-white tabular-nums">
                  {String(totalProjects).padStart(2, '0')}
                </p>
                <p className="text-[11px] text-zinc-400">Karya</p>
              </div>
              <div>
                <p className="font-mono text-xl font-semibold text-white tabular-nums">03</p>
                <p className="text-[11px] text-zinc-400">Keahlian Inti</p>
              </div>
              <div>
                <p className="font-mono text-xl font-semibold text-white tabular-nums">100%</p>
                <p className="text-[11px] text-zinc-400">Dedikasi</p>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
