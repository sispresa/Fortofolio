import { useEffect, useMemo, useRef, useState } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';
import { ArrowUpRight, Search, X } from 'lucide-react';
import type { PortfolioProject } from '../types/portfolio';

interface PortfolioSectionProps {
  projects: PortfolioProject[];
  categories: string[];
  onSelectProject: (project: PortfolioProject) => void;
}

const PAGE_SIZE = 6;

interface ProjectCardProps {
  project: PortfolioProject;
  index: number;
  featured: boolean;
  onSelect: (project: PortfolioProject) => void;
}

function ProjectCard({ project, index, featured, onSelect }: ProjectCardProps) {
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [project.coverImage]);

  const year = project.date ? project.date.slice(0, 4) : '';
  const photoCount = project.images.length;

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{
        duration: 0.5,
        delay: Math.min((index % 6) * 0.06, 0.3),
        ease: [0.16, 1, 0.3, 1],
      }}
      className={featured ? 'md:col-span-2' : 'md:col-span-1'}
    >
      <button
        type="button"
        data-cursor="view"
        onClick={() => onSelect(project)}
        className="group relative flex w-full flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white text-left shadow-[0_10px_30px_rgba(15,23,42,0.05)] transition-all duration-200 hover:border-blue-500/60 hover:shadow-[0_18px_40px_rgba(37,99,235,0.12)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
      >
        <div
          className={`relative w-full overflow-hidden bg-slate-100 ${
            featured ? 'aspect-[16/10]' : 'aspect-[4/3]'
          }`}
        >
          {!imgError && project.coverImage ? (
            <motion.img
              src={project.coverImage}
              alt={project.title}
              loading="lazy"
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="h-full w-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-slate-100 via-blue-50 to-slate-200 p-6 text-center">
              <span className="font-display text-2xl font-semibold text-blue-600/80">
                {project.title.slice(0, 2).toUpperCase()}
              </span>
              <span className="mt-2 text-xs text-slate-600">{project.title}</span>
            </div>
          )}

          {/* Measured Subtle Edge Scrim */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/35 via-transparent to-transparent opacity-60 transition-opacity duration-200 group-hover:opacity-80"
          />

          <div className="absolute top-4 right-4 flex h-9 w-9 items-center justify-center rounded-full border border-white/40 bg-slate-950/65 text-white backdrop-blur-md opacity-0 translate-y-1 transition-all duration-200 group-hover:opacity-100 group-hover:translate-y-0">
            <ArrowUpRight className="h-4 w-4" />
          </div>
        </div>

        <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
          <div>
            {/* Zero-Pill Unboxed Metadata Line */}
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span className="font-semibold text-blue-600">{project.category}</span>
              {year && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">{year}</span>
                </>
              )}
              {photoCount > 1 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">{photoCount} Foto</span>
                </>
              )}
            </div>

            <h3 className="mt-2 text-lg sm:text-xl font-semibold tracking-tight text-slate-900 transition-colors group-hover:text-blue-700">
              {project.title}
            </h3>

            <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-slate-600">
              {project.description}
            </p>
          </div>
        </div>
      </button>
    </motion.article>
  );
}

export function PortfolioSection({
  projects,
  categories,
  onSelectProject,
}: PortfolioSectionProps) {
  const [activeCategory, setActiveCategory] = useState<string>('Semua');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [visibleCount, setVisibleCount] = useState<number>(PAGE_SIZE);

  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });
  const headerParallaxY = useTransform(scrollYProgress, [0, 1], [16, -16]);

  const allCategories = useMemo(() => {
    const unique = new Set<string>(categories);
    projects.forEach((p) => {
      if (p.category) unique.add(p.category);
    });
    return ['Semua', ...Array.from(unique)];
  }, [categories, projects]);

  const filteredProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return projects.filter((project) => {
      const matchesCat =
        activeCategory === 'Semua' ||
        project.category.toLowerCase() === activeCategory.toLowerCase();
      const matchesSearch =
        !q ||
        project.title.toLowerCase().includes(q) ||
        project.description.toLowerCase().includes(q) ||
        project.category.toLowerCase().includes(q);
      return matchesCat && matchesSearch;
    });
  }, [projects, activeCategory, searchQuery]);

  // Reset pagination when filter/search changes
  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [activeCategory, searchQuery]);

  const visibleProjects = filteredProjects.slice(0, visibleCount);
  const hasMore = visibleProjects.length < filteredProjects.length;

  return (
    <section
      ref={sectionRef}
      id="portfolio"
      className="relative py-16 lg:py-24 bg-[#f4f6fb] text-slate-900 border-b border-slate-200/80"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-6">
        {/* Section Header with Subtle Parallax */}
        <motion.div
          style={{ y: headerParallaxY }}
          className="flex flex-col md:flex-row md:items-end justify-between gap-4"
        >
          <div className="space-y-2 max-w-xl">
            <p className="text-xs font-semibold text-blue-600">Galeri Karya</p>
            <h2 className="text-balance text-2xl sm:text-4xl font-semibold tracking-tight text-slate-900">
              Karya Pilihan
            </h2>
            <p className="text-sm text-slate-600">
              Ketuk karya untuk melihat detail foto dalam layar penuh.
            </p>
          </div>

          <p className="font-mono text-xs text-slate-500 tabular-nums shrink-0">
            {visibleProjects.length} / {filteredProjects.length} karya
          </p>
        </motion.div>

        {/* Filter Bar & Search Input */}
        <div className="mt-10 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div
            role="tablist"
            aria-label="Filter kategori karya"
            className="flex items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0"
          >
            {allCategories.map((cat) => {
              const active = activeCategory === cat;
              return (
                <button
                  key={cat}
                  role="tab"
                  aria-selected={active}
                  type="button"
                  onClick={() => setActiveCategory(cat)}
                  className={`rounded-lg px-4 py-2 text-xs font-medium whitespace-nowrap shrink-0 transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                    active
                      ? 'bg-blue-600 text-white shadow-[0_6px_18px_rgba(37,99,235,0.28)]'
                      : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          <div className="relative w-full lg:w-72 shrink-0">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari judul karya..."
              aria-label="Cari karya berdasarkan judul"
              className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-9 text-sm text-slate-900 placeholder:text-slate-400 shadow-sm focus:border-blue-600 focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                aria-label="Bersihkan pencarian"
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-slate-700"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Portfolio Grid */}
        {visibleProjects.length === 0 ? (
          <div className="mt-14 rounded-2xl border border-slate-200 bg-white p-12 text-center shadow-sm">
            <p className="text-base font-medium text-slate-800">
              Tidak ada karya yang sesuai dengan pencarian Anda.
            </p>
            <p className="mt-2 text-sm text-slate-500">
              Coba kata kunci lain atau pilih kategori Semua.
            </p>
            <button
              type="button"
              onClick={() => {
                setActiveCategory('Semua');
                setSearchQuery('');
              }}
              className="mt-5 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-blue-600"
            >
              Reset Filter
            </button>
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {visibleProjects.map((project, idx) => (
              <ProjectCard
                key={project.id}
                project={project}
                index={idx}
                featured={idx === 0 && activeCategory === 'Semua' && !searchQuery}
                onSelect={onSelectProject}
              />
            ))}
          </div>
        )}

        {/* Pagination / Load More */}
        {hasMore && (
          <div className="mt-12 flex justify-center">
            <button
              type="button"
              onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
              className="rounded-xl border border-slate-300 bg-white px-7 py-3 text-sm font-medium text-slate-800 shadow-sm transition-all duration-150 hover:border-blue-600 hover:text-blue-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            >
              Muat Lebih Banyak ({filteredProjects.length - visibleProjects.length} tersisa)
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
