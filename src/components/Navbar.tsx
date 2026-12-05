import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Menu, X } from 'lucide-react';

interface NavbarProps {
  brandName: string;
  activeSection: string;
  onOpenAdmin: () => void;
  onNavigateSection: (sectionId: string) => void;
}

const NAV_ITEMS = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'portfolio', label: 'Portfolio' },
  { id: 'contact', label: 'Contact' },
];

export function Navbar({
  brandName,
  activeSection,
  onOpenAdmin,
  onNavigateSection,
}: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleLinkClick = (id: string) => {
    setMobileOpen(false);
    onNavigateSection(id);
  };

  // Portfolio section uses a bright Gallery Pearl background; adapt Navbar cleanly when inside it
  const isLightBackdrop = scrolled && activeSection === 'portfolio';

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-40 transition-colors duration-300 ${
        isLightBackdrop
          ? 'bg-white/90 backdrop-blur-xl border-b border-slate-200/80 shadow-[0_4px_20px_rgba(15,23,42,0.04)]'
          : scrolled
            ? 'bg-[#070912]/85 backdrop-blur-xl border-b border-white/[0.08]'
            : 'bg-transparent border-b border-transparent'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-6">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleLinkClick('home')}
          className={`text-lg font-semibold tracking-tight whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-md px-1 transition-colors ${
            isLightBackdrop ? 'text-slate-900' : 'text-white'
          }`}
        >
          {brandName}
        </button>

        {/* Zone 2: Clean Single-Line Nav Links */}
        <nav
          aria-label="Navigasi utama"
          className="hidden md:flex items-center gap-8 text-sm font-medium"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleLinkClick(item.id)}
                className={`relative py-1.5 whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded ${
                  isLightBackdrop
                    ? isActive
                      ? 'text-blue-600'
                      : 'text-slate-600 hover:text-slate-900'
                    : isActive
                      ? 'text-white'
                      : 'text-zinc-400 hover:text-zinc-100'
                }`}
              >
                {item.label}
                {isActive && (
                  <motion.span
                    layoutId="nav-active-line"
                    className={`absolute left-0 right-0 -bottom-0.5 h-[2px] rounded-full ${
                      isLightBackdrop ? 'bg-blue-600' : 'bg-blue-500'
                    }`}
                    transition={{ type: 'spring', stiffness: 450, damping: 35 }}
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Primary Action + Mobile Hamburger */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenAdmin}
            className={`hidden md:inline-flex items-center justify-center rounded-lg border px-4 py-2 text-xs font-medium whitespace-nowrap shrink-0 transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
              isLightBackdrop
                ? 'border-slate-300 bg-slate-900 text-white hover:bg-blue-600 hover:border-blue-600'
                : 'border-white/15 bg-white/[0.05] text-white hover:border-blue-500/60 hover:bg-blue-600/20'
            }`}
          >
            Dashboard Admin
          </button>

          <button
            type="button"
            aria-label={mobileOpen ? 'Tutup menu' : 'Buka menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className={`inline-flex md:hidden h-11 w-11 items-center justify-center rounded-lg border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
              isLightBackdrop
                ? 'border-slate-200 bg-slate-100 text-slate-800 hover:bg-slate-200'
                : 'border-white/10 bg-white/[0.04] text-zinc-200 hover:bg-white/[0.08]'
            }`}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Animated Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className={`md:hidden border-b backdrop-blur-2xl px-6 py-5 ${
              isLightBackdrop
                ? 'border-slate-200 bg-white/95'
                : 'border-white/[0.08] bg-[#080b14]/95'
            }`}
          >
            <nav className="flex flex-col gap-2">
              {NAV_ITEMS.map((item, idx) => (
                <motion.button
                  key={item.id}
                  type="button"
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.04 }}
                  onClick={() => handleLinkClick(item.id)}
                  className={`flex items-center justify-between rounded-lg px-4 py-3 text-left text-base font-medium transition-colors ${
                    isLightBackdrop
                      ? activeSection === item.id
                        ? 'bg-blue-50 text-blue-700'
                        : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
                      : activeSection === item.id
                        ? 'bg-blue-600/15 text-white'
                        : 'text-zinc-300 hover:bg-white/[0.05] hover:text-white'
                  }`}
                >
                  <span>{item.label}</span>
                  {activeSection === item.id && (
                    <span className="h-1.5 w-1.5 rounded-full bg-blue-500" />
                  )}
                </motion.button>
              ))}
              <div
                className={`mt-3 pt-3 border-t ${
                  isLightBackdrop ? 'border-slate-200' : 'border-white/[0.08]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    onOpenAdmin();
                  }}
                  className="w-full rounded-lg bg-blue-600 px-4 py-3 text-sm font-medium text-white transition-colors hover:bg-blue-500"
                >
                  Dashboard Admin
                </button>
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
