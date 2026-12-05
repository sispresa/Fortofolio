import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronLeft, ChevronRight, X, ZoomIn, ZoomOut } from 'lucide-react';
import type { PortfolioProject } from '../types/portfolio';

interface LightboxModalProps {
  project: PortfolioProject | null;
  onClose: () => void;
}

export function LightboxModal({ project, onClose }: LightboxModalProps) {
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [zoomed, setZoomed] = useState(false);

  useEffect(() => {
    setActiveImageIdx(0);
    setZoomed(false);
  }, [project?.id]);

  const images = project
    ? project.images.length > 0
      ? project.images
      : [{ id: 'cover', url: project.coverImage, caption: '' }]
    : [];

  useEffect(() => {
    if (!project) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowRight' && images.length > 1) {
        setActiveImageIdx((prev) => (prev + 1) % images.length);
        setZoomed(false);
      } else if (e.key === 'ArrowLeft' && images.length > 1) {
        setActiveImageIdx((prev) => (prev - 1 + images.length) % images.length);
        setZoomed(false);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [project, images.length, onClose]);

  const activeImage = images[activeImageIdx] || images[0];

  return (
    <AnimatePresence>
      {project && activeImage && (
        <motion.div
          key="lightbox-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex flex-col bg-[#040406]/95 backdrop-blur-2xl"
          role="dialog"
          aria-modal="true"
          aria-label={project.title}
        >
        {/* Top Bar inside Lightbox */}
        <div className="flex items-center justify-between gap-4 border-b border-white/[0.08] px-5 py-3.5 sm:px-8">
          <div className="flex items-center gap-2 text-xs text-zinc-400 truncate">
            <span className="font-medium text-blue-400">{project.category}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">{project.date}</span>
            {images.length > 1 && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">
                  {activeImageIdx + 1} / {images.length}
                </span>
              </>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setZoomed((z) => !z)}
              aria-label={zoomed ? 'Perkecil gambar' : 'Perbesar gambar'}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-zinc-200 transition-colors hover:bg-white/[0.1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
            >
              {zoomed ? <ZoomOut className="h-4 w-4" /> : <ZoomIn className="h-4 w-4" />}
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup lightbox"
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/15 bg-white/[0.06] text-white transition-colors hover:bg-white/[0.15] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Main Content Grid */}
        <div className="flex-1 overflow-y-auto lg:overflow-hidden grid grid-cols-1 lg:grid-cols-12">
          {/* Media Stage */}
          <div className="relative lg:col-span-8 flex flex-col items-center justify-center bg-[#020203] p-4 sm:p-8 min-h-[48vh] lg:min-h-0">
            <div className="relative flex w-full h-full max-h-[70vh] items-center justify-center overflow-hidden">
              <AnimatePresence mode="wait">
                <motion.img
                  key={activeImage.url}
                  src={activeImage.url}
                  alt={activeImage.caption || project.title}
                  referrerPolicy="no-referrer"
                  initial={{ opacity: 0, scale: 0.97 }}
                  animate={{ opacity: 1, scale: zoomed ? 1.35 : 1 }}
                  exit={{ opacity: 0, scale: 0.97 }}
                  transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                  onClick={() => setZoomed((z) => !z)}
                  className={`max-h-[68vh] w-auto max-w-full rounded-xl object-contain transition-transform duration-300 ${
                    zoomed ? 'cursor-zoom-out' : 'cursor-zoom-in'
                  }`}
                />
              </AnimatePresence>

              {images.length > 1 && (
                <>
                  <button
                    type="button"
                    aria-label="Foto sebelumnya"
                    onClick={() => {
                      setActiveImageIdx((prev) => (prev - 1 + images.length) % images.length);
                      setZoomed(false);
                    }}
                    className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-black/60 text-white backdrop-blur-md transition-colors hover:bg-blue-600/80"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    aria-label="Foto berikutnya"
                    onClick={() => {
                      setActiveImageIdx((prev) => (prev + 1) % images.length);
                      setZoomed(false);
                    }}
                    className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-black/60 text-white backdrop-blur-md transition-colors hover:bg-blue-600/80"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </>
              )}
            </div>

            {activeImage.caption && (
              <p className="mt-4 text-center text-xs sm:text-sm text-zinc-400 max-w-xl">
                {activeImage.caption}
              </p>
            )}

            {/* Thumbnail strip for multi-image projects */}
            {images.length > 1 && (
              <div className="mt-5 flex items-center gap-2.5 overflow-x-auto max-w-full pb-1">
                {images.map((img, idx) => (
                  <button
                    key={img.id || idx}
                    type="button"
                    onClick={() => {
                      setActiveImageIdx(idx);
                      setZoomed(false);
                    }}
                    className={`relative h-14 w-20 shrink-0 overflow-hidden rounded-lg border transition-all ${
                      idx === activeImageIdx
                        ? 'border-blue-500 ring-2 ring-blue-500/40 opacity-100'
                        : 'border-white/10 opacity-50 hover:opacity-85'
                    }`}
                  >
                    <img
                      src={img.url}
                      alt={`Thumbnail ${idx + 1}`}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right Editorial Metadata Panel */}
          <aside className="lg:col-span-4 border-t lg:border-t-0 lg:border-l border-white/[0.08] bg-[#08090d] p-6 sm:p-8 lg:overflow-y-auto">
            <div className="space-y-6">
              <div>
                <p className="text-xs font-medium text-blue-400">{project.category}</p>
                <h2 className="mt-2 text-2xl sm:text-3xl font-semibold tracking-tight text-white">
                  {project.title}
                </h2>
              </div>

              <div className="grid grid-cols-2 gap-4 py-4 border-y border-white/[0.08] text-sm">
                <div>
                  <p className="text-xs text-zinc-500">Tanggal</p>
                  <p className="mt-1 font-mono text-zinc-200 tabular-nums">{project.date}</p>
                </div>
                {project.client && (
                  <div>
                    <p className="text-xs text-zinc-500">Klien</p>
                    <p className="mt-1 font-medium text-zinc-200">{project.client}</p>
                  </div>
                )}
              </div>

              <div>
                <p className="text-xs text-zinc-500 mb-2">Deskripsi Karya</p>
                <p className="text-sm sm:text-[15px] leading-relaxed text-zinc-300 whitespace-pre-line">
                  {project.description}
                </p>
              </div>
            </div>
          </aside>
        </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
