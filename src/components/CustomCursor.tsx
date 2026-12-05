import { useEffect, useState } from 'react';
import { motion, useMotionValue, useSpring } from 'motion/react';

export function CustomCursor() {
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [variant, setVariant] = useState<'default' | 'pointer' | 'view' | 'hidden'>('default');

  const cursorX = useMotionValue(-100);
  const cursorY = useMotionValue(-100);

  const springX = useSpring(cursorX, { stiffness: 520, damping: 40, mass: 0.35 });
  const springY = useSpring(cursorY, { stiffness: 520, damping: 40, mass: 0.35 });

  useEffect(() => {
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!finePointer || reducedMotion) return;

    setEnabled(true);

    const handleMove = (e: MouseEvent) => {
      cursorX.set(e.clientX);
      cursorY.set(e.clientY);
      setVisible(true);

      const target = e.target as HTMLElement | null;
      if (!target) return;

      if (target.closest('input, textarea, select')) {
        setVariant('hidden');
        return;
      }

      if (target.closest('[data-cursor="spider"]')) {
        setVariant('pointer');
        return;
      }

      if (target.closest('[data-cursor="view"]')) {
        setVariant('view');
        return;
      }

      if (target.closest('a, button, [role="button"]')) {
        setVariant('pointer');
        return;
      }

      setVariant('default');
    };

    const handleLeave = () => setVisible(false);

    window.addEventListener('mousemove', handleMove, { passive: true });
    document.addEventListener('mouseleave', handleLeave);

    return () => {
      window.removeEventListener('mousemove', handleMove);
      document.removeEventListener('mouseleave', handleLeave);
    };
  }, [cursorX, cursorY]);

  if (!enabled) return null;

  const size = variant === 'view' ? 52 : variant === 'pointer' ? 30 : 12;

  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none fixed top-0 left-0 z-[9999] hidden md:flex items-center justify-center rounded-full mix-blend-difference"
      style={{
        x: springX,
        y: springY,
        translateX: '-50%',
        translateY: '-50%',
      }}
      animate={{
        width: size,
        height: size,
        opacity: visible && variant !== 'hidden' ? 1 : 0,
        borderWidth: variant === 'default' ? 0 : 1.5,
        backgroundColor:
          variant === 'default'
            ? 'rgba(255, 255, 255, 0.9)'
            : variant === 'view'
            ? 'rgba(37, 99, 235, 0.95)'
            : 'rgba(255, 255, 255, 0.12)',
        borderColor: 'rgba(255, 255, 255, 0.7)',
      }}
      transition={{ duration: 0.15, ease: [0.16, 1, 0.3, 1] }}
    >
      {variant === 'view' && (
        <span className="text-[10px] font-semibold tracking-wider text-white">LIHAT</span>
      )}
    </motion.div>
  );
}
