import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { AdminDashboard } from './components/AdminDashboard';
import { AboutSection } from './components/AboutSection';
import { ContactSection } from './components/ContactSection';
import { CustomCursor } from './components/CustomCursor';
import { Footer } from './components/Footer';
import { HeroSection } from './components/HeroSection';
import { LightboxModal } from './components/LightboxModal';
import { Navbar } from './components/Navbar';
import { PortfolioSection } from './components/PortfolioSection';
import { WelcomeSplash } from './components/WelcomeSplash';
import { fetchPortfolio } from './lib/api';
import type { PortfolioProject, PortfolioPublicData } from './types/portfolio';

function isAdminRouteRequested(): boolean {
  if (typeof window === 'undefined') return false;
  const hash = window.location.hash.toLowerCase();
  const params = new URLSearchParams(window.location.search);
  return hash === '#admin' || params.get('admin') === '1';
}

export default function App() {
  const [portfolio, setPortfolio] = useState<PortfolioPublicData | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [showWelcome, setShowWelcome] = useState(() => !isAdminRouteRequested());

  const [viewMode, setViewMode] = useState<'public' | 'admin'>(() =>
    isAdminRouteRequested() ? 'admin' : 'public'
  );
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [selectedProject, setSelectedProject] = useState<PortfolioProject | null>(null);
  const [activeSection, setActiveSection] = useState<string>('home');

  const openHiddenAdmin = useCallback(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setShowWelcome(false);
    setViewMode('admin');
  }, []);

  const closeHiddenAdmin = useCallback(() => {
    setViewMode('public');
    if (window.location.hash.toLowerCase() === '#admin') {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
  }, []);

  const loadPortfolioData = useCallback(async () => {
    try {
      const data = await fetchPortfolio();
      setPortfolio(data);
      setLoadError(null);
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'Gagal memuat data portofolio.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPortfolioData();
  }, [loadPortfolioData]);

  // Listen for hidden admin triggers: #admin URL hash or Ctrl/Cmd + Shift + A
  useEffect(() => {
    const onHashChange = () => {
      if (isAdminRouteRequested()) {
        openHiddenAdmin();
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'a') {
        e.preventDefault();
        setViewMode((prev) => {
          if (prev === 'admin') return 'public';
          setShowWelcome(false);
          window.scrollTo({ top: 0, behavior: 'smooth' });
          return 'admin';
        });
      }
    };
    window.addEventListener('hashchange', onHashChange);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('hashchange', onHashChange);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [openHiddenAdmin]);

  // Track active section during scroll
  useEffect(() => {
    if (viewMode !== 'public' || !portfolio) return;
    const sectionIds = ['home', 'about', 'portfolio', 'contact'];
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        }
      },
      { rootMargin: '-35% 0px -55% 0px' }
    );

    sectionIds.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [viewMode, portfolio]);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#050507] flex flex-col items-center justify-center p-6 text-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="space-y-4"
        >
          <div className="mx-auto h-10 w-10 rounded-full border-2 border-blue-500/30 border-t-blue-500 animate-spin" />
          <p className="text-sm font-medium tracking-wide text-zinc-400">
            Menyiapkan ruang karya...
          </p>
        </motion.div>
      </div>
    );
  }

  if (loadError || !portfolio) {
    return (
      <div className="min-h-screen bg-[#050507] flex items-center justify-center p-6">
        <div className="max-w-md rounded-2xl border border-white/10 bg-[#0b0d12] p-8 text-center space-y-4">
          <h1 className="text-xl font-semibold text-white">Gagal Memuat Portofolio</h1>
          <p className="text-sm text-zinc-400">{loadError || 'Terjadi kesalahan koneksi.'}</p>
          <button
            type="button"
            onClick={() => {
              setLoading(true);
              loadPortfolioData();
            }}
            className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-500"
          >
            Coba Lagi
          </button>
        </div>
      </div>
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      <CustomCursor />

      <AnimatePresence>
        {showWelcome && viewMode === 'public' && (
          <WelcomeSplash
            key="welcome-splash"
            ownerName={portfolio.hero.ownerName}
            profession={portfolio.hero.profession}
            avatarUrl={portfolio.hero.avatarUrl}
            welcomeMessage={portfolio.hero.welcomeMessage}
            onEnter={() => setShowWelcome(false)}
          />
        )}
      </AnimatePresence>

      <AnimatePresence mode="wait">
        {viewMode === 'admin' ? (
          <motion.div
            key="admin-view"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
          >
            <AdminDashboard
              portfolio={portfolio}
              authToken={authToken}
              onAuthTokenChange={setAuthToken}
              onPortfolioUpdated={loadPortfolioData}
              onClose={closeHiddenAdmin}
            />
          </motion.div>
        ) : (
          <motion.div
            key="public-view"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="min-h-screen bg-[#050507] text-[#F4F5F7]"
          >
            <Navbar
              brandName={portfolio.hero.brandName}
              activeSection={activeSection}
              onNavigateSection={scrollToSection}
            />

            <main>
              <HeroSection
                hero={portfolio.hero}
                totalProjects={portfolio.projects.length}
                onExploreWork={() => scrollToSection('portfolio')}
                onContactMe={() => scrollToSection('contact')}
              />

              <AboutSection about={portfolio.about} social={portfolio.social} />

              <PortfolioSection
                projects={portfolio.projects}
                categories={portfolio.categories}
                onSelectProject={(proj) => setSelectedProject(proj)}
              />

              <ContactSection social={portfolio.social} />
            </main>

            <Footer
              brandName={portfolio.hero.brandName}
              onNavigateSection={scrollToSection}
              onSecretAdminTrigger={openHiddenAdmin}
            />

            <LightboxModal
              project={selectedProject}
              onClose={() => setSelectedProject(null)}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}
