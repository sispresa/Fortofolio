import { motion } from 'motion/react';

export function AuroraCanvas() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {/* Calm, low-noise ambient aurora gradient blooms */}
      <motion.div
        animate={{
          x: [0, 28, -18, 0],
          y: [0, -20, 14, 0],
          scale: [1, 1.05, 0.97, 1],
        }}
        transition={{ duration: 22, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute -top-48 -left-32 h-[540px] w-[540px] rounded-full bg-blue-600/[0.12] blur-[150px]"
      />
      <motion.div
        animate={{
          x: [0, -28, 20, 0],
          y: [0, 22, -20, 0],
          scale: [1, 0.96, 1.05, 1],
        }}
        transition={{ duration: 26, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute top-1/3 -right-40 h-[480px] w-[480px] rounded-full bg-indigo-600/[0.09] blur-[150px]"
      />
      <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[#050507] to-transparent" />
    </div>
  );
}
