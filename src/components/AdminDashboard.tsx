import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
  type FormEvent,
} from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Check,
  CloudUpload,
  Download,
  Edit3,
  ExternalLink,
  ImagePlus,
  LayoutGrid,
  Lock,
  LogOut,
  Mail,
  Plus,
  RefreshCw,
  Save,
  Sparkles,
  Trash2,
  Upload,
  User,
  X,
} from 'lucide-react';
import {
  addCategory,
  createProject,
  deleteMessage,
  deleteProject,
  fetchAdminOverview,
  fetchAuthStatus,
  loginAdmin,
  logoutAdmin,
  markMessageRead,
  removeCategory,
  reorderProjects,
  setupAdminPassword,
  updateAboutProfile,
  updateHeroProfile,
  updateProject,
  updateSocialProfile,
  uploadImagesWithProgress,
} from '../lib/api';
import { downloadPortfolioJson, publishPortfolioToGitHub } from '../lib/githubSync';
import { hasPendingStaticChanges, markStaticStoreSynced } from '../lib/staticFallback';
import type {
  AboutContent,
  AdminStats,
  AuthStatusResponse,
  ContactMessage,
  HeroContent,
  PortfolioProject,
  PortfolioPublicData,
  ProjectImage,
  SocialLinks,
} from '../types/portfolio';
import { SpiderAlterEgoArt } from './SpiderAlterEgoArt';

interface AdminDashboardProps {
  portfolio: PortfolioPublicData;
  authToken: string | null;
  onAuthTokenChange: (token: string | null) => void;
  onPortfolioUpdated: () => Promise<void>;
  onClose: () => void;
}

type AdminTab = 'projects' | 'hero' | 'about' | 'messages' | 'github';

export function AdminDashboard({
  portfolio,
  authToken,
  onAuthTokenChange,
  onPortfolioUpdated,
  onClose,
}: AdminDashboardProps) {
  const [authStatus, setAuthStatus] = useState<AuthStatusResponse | null>(null);
  const [passwordInput, setPasswordInput] = useState('');
  const [confirmPasswordInput, setConfirmPasswordInput] = useState('');
  const [authLoading, setAuthLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<AdminTab>('projects');
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Project Editor State
  const [editingProjectId, setEditingProjectId] = useState<string | null>(null);
  const [projTitle, setProjTitle] = useState('');
  const [projDescription, setProjDescription] = useState('');
  const [projCategory, setProjCategory] = useState(portfolio.categories[0] || 'Photography');
  const [projDate, setProjDate] = useState(new Date().toISOString().slice(0, 10));
  const [projClient, setProjClient] = useState('');
  const [projImages, setProjImages] = useState<ProjectImage[]>([]);
  const [projCoverImage, setProjCoverImage] = useState('');
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [savingProject, setSavingProject] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // New Category Input
  const [newCategoryName, setNewCategoryName] = useState('');

  // Hero Form State
  const [heroForm, setHeroForm] = useState<HeroContent>(portfolio.hero);
  const [newRoleText, setNewRoleText] = useState('');
  const [heroUploadProgress, setHeroUploadProgress] = useState<number | null>(null);
  const [savingHero, setSavingHero] = useState(false);

  // About & Social Form State
  const [aboutForm, setAboutForm] = useState<AboutContent>(portfolio.about);
  const [socialForm, setSocialForm] = useState<SocialLinks>(portfolio.social);
  const [newSkillText, setNewSkillText] = useState('');
  const [newHobbyText, setNewHobbyText] = useState('');
  const [aboutUploadProgress, setAboutUploadProgress] = useState<number | null>(null);
  const [savingAbout, setSavingAbout] = useState(false);

  // GitHub Direct Publish State (Token stays in React memory only)
  const [ghOwner, setGhOwner] = useState('sispresa');
  const [ghRepo, setGhRepo] = useState('Fortofolio');
  const [ghBranch, setGhBranch] = useState('main');
  const [ghToken, setGhToken] = useState('');
  const [ghPublishing, setGhPublishing] = useState(false);
  const [ghStatus, setGhStatus] = useState<string | null>(null);
  const [ghCommitUrl, setGhCommitUrl] = useState<string | null>(null);
  const [pendingGitHubSync, setPendingGitHubSync] = useState(() => hasPendingStaticChanges());

  const multiFileInputRef = useRef<HTMLInputElement>(null);
  const singleFileInputRef = useRef<HTMLInputElement>(null);
  const replaceFileInputRef = useRef<HTMLInputElement>(null);
  const [replacingImageIdx, setReplacingImageIdx] = useState<number | null>(null);

  const showToast = (type: 'success' | 'error', text: string) => {
    setToast({ type, text });
    setTimeout(() => {
      setToast((prev) => (prev?.text === text ? null : prev));
    }, 3500);
  };

  useEffect(() => {
    setHeroForm(portfolio.hero);
    setAboutForm(portfolio.about);
    setSocialForm(portfolio.social);
    if (!projCategory && portfolio.categories.length > 0) {
      setProjCategory(portfolio.categories[0]);
    }
  }, [portfolio]);

  const loadAuthAndOverview = async (token: string | null) => {
    setAuthLoading(true);
    try {
      const status = await fetchAuthStatus(token);
      setAuthStatus(status);
      if (status.authenticated && token) {
        const overview = await fetchAdminOverview(token);
        setStats(overview.stats);
        setMessages(overview.messages);
      } else if (!status.authenticated && token) {
        onAuthTokenChange(null);
      }
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Gagal memeriksa status admin.');
    } finally {
      setAuthLoading(false);
    }
  };

  useEffect(() => {
    loadAuthAndOverview(authToken);
  }, [authToken]);

  const handleAuthSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    if (authStatus?.needsSetup) {
      if (passwordInput.length < 6) {
        setAuthError('Password minimal 6 karakter.');
        return;
      }
      if (passwordInput !== confirmPasswordInput) {
        setAuthError('Konfirmasi password tidak cocok.');
        return;
      }
      try {
        const { token } = await setupAdminPassword(passwordInput);
        setPasswordInput('');
        setConfirmPasswordInput('');
        onAuthTokenChange(token);
        showToast('success', 'Password admin berhasil dibuat dan login aktif.');
      } catch (err) {
        setAuthError(err instanceof Error ? err.message : 'Gagal menyimpan password admin.');
      }
      return;
    }

    try {
      const { token } = await loginAdmin(passwordInput);
      setPasswordInput('');
      onAuthTokenChange(token);
      showToast('success', 'Berhasil masuk ke Dashboard Admin.');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Password salah.');
    }
  };

  const handleLogout = async () => {
    await logoutAdmin(authToken);
    onAuthTokenChange(null);
    setStats(null);
    setMessages([]);
    showToast('success', 'Anda telah keluar dari sesi admin.');
  };

  const refreshAll = async () => {
    await onPortfolioUpdated();
    setPendingGitHubSync(hasPendingStaticChanges());
    if (authToken) {
      const overview = await fetchAdminOverview(authToken);
      setStats(overview.stats);
      setMessages(overview.messages);
    }
  };

  const handlePublishToGitHub = async (e: FormEvent) => {
    e.preventDefault();
    setGhPublishing(true);
    setGhCommitUrl(null);
    setGhStatus('Memulai publikasi...');
    try {
      const result = await publishPortfolioToGitHub({
        owner: ghOwner,
        repo: ghRepo,
        branch: ghBranch,
        token: ghToken,
        portfolio,
        onStatus: (msg) => setGhStatus(msg),
      });
      markStaticStoreSynced(result.publishedPortfolio);
      setPendingGitHubSync(false);
      setGhCommitUrl(result.commitUrl);
      await onPortfolioUpdated();
      showToast(
        'success',
        `Berhasil dikirim ke GitHub (${result.uploadedCount} foto baru)! Tunggu ~1 menit agar tampil di semua perangkat.`
      );
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Gagal mempublikasikan ke GitHub.';
      setGhStatus(null);
      showToast('error', message);
    } finally {
      setGhPublishing(false);
    }
  };

  // ========================
  // PROJECT IMAGE UPLOADS
  // ========================
  const handleProjectFilesUpload = async (fileList: FileList | null) => {
    if (!fileList || !fileList.length || !authToken) return;
    const files = Array.from(fileList);
    setUploadProgress(0);
    try {
      const uploaded = await uploadImagesWithProgress(files, authToken, (pct) =>
        setUploadProgress(pct)
      );
      const nextImgs: ProjectImage[] = uploaded.map((u) => ({
        id: u.id,
        url: u.url,
        caption: '',
      }));
      setProjImages((prev) => {
        const merged = [...prev, ...nextImgs];
        if (!projCoverImage && merged.length > 0) {
          setProjCoverImage(merged[0].url);
        }
        return merged;
      });
      showToast('success', `${uploaded.length} foto berhasil diunggah.`);
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Gagal mengunggah foto.');
    } finally {
      setTimeout(() => setUploadProgress(null), 600);
    }
  };

  const handleReplaceSingleImage = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || replacingImageIdx === null || !authToken) return;
    setUploadProgress(0);
    try {
      const uploaded = await uploadImagesWithProgress([file], authToken, (pct) =>
        setUploadProgress(pct)
      );
      if (uploaded[0]) {
        const oldUrl = projImages[replacingImageIdx]?.url;
        const newUrl = uploaded[0].url;
        setProjImages((prev) =>
          prev.map((img, i) => (i === replacingImageIdx ? { ...img, id: uploaded[0].id, url: newUrl } : img))
        );
        if (projCoverImage === oldUrl) {
          setProjCoverImage(newUrl);
        }
        showToast('success', 'Foto berhasil diganti.');
      }
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Gagal mengganti foto.');
    } finally {
      setReplacingImageIdx(null);
      e.target.value = '';
      setTimeout(() => setUploadProgress(null), 600);
    }
  };

  const resetProjectForm = () => {
    setEditingProjectId(null);
    setProjTitle('');
    setProjDescription('');
    setProjCategory(portfolio.categories[0] || 'Photography');
    setProjDate(new Date().toISOString().slice(0, 10));
    setProjClient('');
    setProjImages([]);
    setProjCoverImage('');
  };

  const startEditProject = (project: PortfolioProject) => {
    setEditingProjectId(project.id);
    setProjTitle(project.title);
    setProjDescription(project.description);
    setProjCategory(project.category);
    setProjDate(project.date);
    setProjClient(project.client || '');
    setProjImages(project.images);
    setProjCoverImage(project.coverImage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSaveProject = async (e: FormEvent) => {
    e.preventDefault();
    if (!authToken) return;
    if (projImages.length === 0) {
      showToast('error', 'Unggah minimal 1 foto terlebih dahulu.');
      return;
    }
    setSavingProject(true);
    try {
      const payload = {
        title: projTitle,
        description: projDescription,
        category: projCategory,
        date: projDate,
        client: projClient,
        coverImage: projCoverImage || projImages[0].url,
        images: projImages,
      };
      if (editingProjectId) {
        await updateProject(authToken, editingProjectId, payload);
        showToast('success', 'Karya berhasil diperbarui.');
      } else {
        await createProject(authToken, payload);
        showToast('success', 'Karya baru berhasil dipublikasikan ke portofolio.');
      }
      resetProjectForm();
      await refreshAll();
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Gagal menyimpan karya.');
    } finally {
      setSavingProject(false);
    }
  };

  const handleDeleteProject = async (id: string) => {
    if (!authToken) return;
    try {
      await deleteProject(authToken, id);
      setConfirmDeleteId(null);
      if (editingProjectId === id) resetProjectForm();
      await refreshAll();
      showToast('success', 'Karya berhasil dihapus.');
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Gagal menghapus karya.');
    }
  };

  const handleMoveProject = async (index: number, direction: -1 | 1) => {
    if (!authToken) return;
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= portfolio.projects.length) return;
    const ids = portfolio.projects.map((p) => p.id);
    const [moved] = ids.splice(index, 1);
    ids.splice(targetIdx, 0, moved);
    try {
      await reorderProjects(authToken, ids);
      await refreshAll();
      showToast('success', 'Urutan karya diperbarui.');
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Gagal mengatur urutan.');
    }
  };

  const handleAddCategory = async () => {
    if (!authToken || !newCategoryName.trim()) return;
    try {
      await addCategory(authToken, newCategoryName.trim());
      setProjCategory(newCategoryName.trim());
      setNewCategoryName('');
      await refreshAll();
      showToast('success', 'Kategori baru ditambahkan.');
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Gagal menambah kategori.');
    }
  };

  const handleDeleteCategory = async (name: string) => {
    if (!authToken) return;
    try {
      await removeCategory(authToken, name);
      await refreshAll();
      showToast('success', `Kategori "${name}" dihapus.`);
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Gagal menghapus kategori.');
    }
  };

  // ========================
  // HERO & ABOUT HANDLERS
  // ========================
  const handleHeroAvatarUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !authToken) return;
    setHeroUploadProgress(0);
    try {
      const uploaded = await uploadImagesWithProgress([file], authToken, (pct) =>
        setHeroUploadProgress(pct)
      );
      if (uploaded[0]) {
        setHeroForm((prev) => ({ ...prev, avatarUrl: uploaded[0].url }));
        showToast('success', 'Foto profil Hero berhasil diunggah. Klik Simpan untuk menerapkan.');
      }
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Gagal mengunggah foto profil.');
    } finally {
      e.target.value = '';
      setTimeout(() => setHeroUploadProgress(null), 600);
    }
  };

  const handleHeroHoverAvatarUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !authToken) return;
    setHeroUploadProgress(0);
    try {
      const uploaded = await uploadImagesWithProgress([file], authToken, (pct) =>
        setHeroUploadProgress(pct)
      );
      if (uploaded[0]) {
        setHeroForm((prev) => ({ ...prev, hoverAvatarUrl: uploaded[0].url }));
        showToast('success', 'Foto Alter-Ego berhasil diunggah. Klik Simpan Konten Hero.');
      }
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Gagal mengunggah foto Alter-Ego.');
    } finally {
      e.target.value = '';
      setTimeout(() => setHeroUploadProgress(null), 600);
    }
  };

  const handleSaveHero = async (e: FormEvent) => {
    e.preventDefault();
    if (!authToken) return;
    setSavingHero(true);
    try {
      await updateHeroProfile(authToken, heroForm);
      await refreshAll();
      showToast('success', 'Konten Hero Section berhasil disimpan.');
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Gagal menyimpan Hero.');
    } finally {
      setSavingHero(false);
    }
  };

  const handleAboutAvatarUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !authToken) return;
    setAboutUploadProgress(0);
    try {
      const uploaded = await uploadImagesWithProgress([file], authToken, (pct) =>
        setAboutUploadProgress(pct)
      );
      if (uploaded[0]) {
        setAboutForm((prev) => ({ ...prev, profileImageUrl: uploaded[0].url }));
        showToast('success', 'Foto profil About Me diunggah. Klik Simpan Perubahan.');
      }
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Gagal mengunggah foto.');
    } finally {
      e.target.value = '';
      setTimeout(() => setAboutUploadProgress(null), 600);
    }
  };

  const handleSaveAboutAndSocial = async (e: FormEvent) => {
    e.preventDefault();
    if (!authToken) return;
    setSavingAbout(true);
    try {
      await Promise.all([
        updateAboutProfile(authToken, aboutForm),
        updateSocialProfile(authToken, socialForm),
      ]);
      await refreshAll();
      showToast('success', 'Informasi About Me dan Social Media berhasil disimpan.');
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Gagal menyimpan profil.');
    } finally {
      setSavingAbout(false);
    }
  };

  const onDropFiles = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    handleProjectFilesUpload(e.dataTransfer.files);
  };

  // ========================
  // RENDER LOGIN / SETUP GATE
  // ========================
  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#050507] flex items-center justify-center p-6">
        <div className="flex items-center gap-3 text-sm text-zinc-400">
          <RefreshCw className="h-4 w-4 animate-spin text-blue-500" />
          <span>Memeriksa sesi admin...</span>
        </div>
      </div>
    );
  }

  if (!authToken || !authStatus?.authenticated) {
    const needsSetup = Boolean(authStatus?.needsSetup);
    return (
      <div className="min-h-screen bg-[#050507] text-white flex flex-col">
        <header className="border-b border-white/[0.08] px-6 py-4 flex items-center justify-between">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-2 text-sm font-medium text-zinc-300 hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Kembali ke Portofolio</span>
          </button>
          <span className="text-sm font-semibold text-white">Dashboard Admin</span>
        </header>

        <div className="flex-1 flex items-center justify-center p-6">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="w-full max-w-md rounded-2xl border border-white/[0.08] bg-[#0b0d12] p-7 sm:p-8 shadow-2xl"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600/15 border border-blue-500/30 text-blue-400 mb-5">
              <Lock className="h-5 w-5" />
            </div>

            <h1 className="text-2xl font-semibold tracking-tight text-white">
              {needsSetup ? 'Atur Password Admin' : 'Masuk Dashboard Admin'}
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-zinc-400">
              {needsSetup
                ? 'Buat password admin pertama kali untuk mengamankan pengelolaan karya, foto, dan profil portofolio Anda.'
                : 'Masukkan password admin untuk mengelola karya, mengunggah foto, dan memperbarui konten portofolio.'}
            </p>

            <form onSubmit={handleAuthSubmit} className="mt-6 space-y-4">
              <div>
                <label htmlFor="admin-pw" className="block text-xs font-medium text-zinc-300 mb-2">
                  {needsSetup ? 'Password Baru (min. 6 karakter)' : 'Password Admin'}
                </label>
                <input
                  id="admin-pw"
                  type="password"
                  required
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-white/[0.1] bg-[#050507] px-4 py-3 text-sm text-white placeholder:text-zinc-600 focus:border-blue-500 focus:outline-none"
                />
              </div>

              {needsSetup && (
                <div>
                  <label
                    htmlFor="admin-pw-confirm"
                    className="block text-xs font-medium text-zinc-300 mb-2"
                  >
                    Konfirmasi Password
                  </label>
                  <input
                    id="admin-pw-confirm"
                    type="password"
                    required
                    value={confirmPasswordInput}
                    onChange={(e) => setConfirmPasswordInput(e.target.value)}
                    placeholder="Ulangi password"
                    className="w-full rounded-xl border border-white/[0.1] bg-[#050507] px-4 py-3 text-sm text-white placeholder:text-zinc-600 focus:border-blue-500 focus:outline-none"
                  />
                </div>
              )}

              {authError && (
                <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs text-red-300">
                  {authError}
                </div>
              )}

              <button
                type="submit"
                className="w-full rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
              >
                {needsSetup ? 'Simpan Password & Masuk' : 'Masuk ke Dashboard'}
              </button>
            </form>
          </motion.div>
        </div>
      </div>
    );
  }

  // ========================
  // AUTHENTICATED ADMIN DASHBOARD
  // ========================
  return (
    <div className="min-h-screen bg-[#050507] text-[#F4F5F7]">
      {/* Top Admin Header */}
      <header className="sticky top-0 z-30 border-b border-white/[0.08] bg-[#050507]/85 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-6">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2 text-xs font-medium text-zinc-200 hover:bg-white/[0.08] whitespace-nowrap"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Lihat Website</span>
            </button>
            <span className="hidden sm:inline text-sm font-semibold text-white">
              Admin Studio
            </span>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.04] px-3.5 py-2 text-xs font-medium text-zinc-300 hover:border-red-500/40 hover:bg-red-500/10 hover:text-red-200 whitespace-nowrap"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Keluar</span>
          </button>
        </div>
      </header>

      {/* Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            className={`fixed top-20 right-6 z-50 flex items-center gap-2.5 rounded-xl border px-4 py-3 text-sm shadow-2xl backdrop-blur-xl ${
              toast.type === 'success'
                ? 'border-emerald-500/30 bg-emerald-950/90 text-emerald-200'
                : 'border-red-500/30 bg-red-950/90 text-red-200'
            }`}
          >
            {toast.type === 'success' ? (
              <Check className="h-4 w-4 text-emerald-400 shrink-0" />
            ) : (
              <X className="h-4 w-4 text-red-400 shrink-0" />
            )}
            <span>{toast.text}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <main className="mx-auto max-w-6xl px-6 py-8 space-y-8">
        {/* Summary KPI Strip */}
        <section aria-label="Ringkasan Statistik" className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-2xl border border-white/[0.08] bg-[#0b0d12] p-5">
            <p className="text-xs text-zinc-400">Jumlah Karya</p>
            <p className="mt-2 font-mono text-3xl font-semibold text-white tabular-nums">
              {stats?.totalProjects ?? portfolio.projects.length}
            </p>
          </div>
          <div className="rounded-2xl border border-white/[0.08] bg-[#0b0d12] p-5">
            <p className="text-xs text-zinc-400">Total Foto Terunggah</p>
            <p className="mt-2 font-mono text-3xl font-semibold text-blue-400 tabular-nums">
              {stats?.totalPhotos ??
                portfolio.projects.reduce((s, p) => s + p.images.length, 0)}
            </p>
          </div>
          <div className="rounded-2xl border border-white/[0.08] bg-[#0b0d12] p-5">
            <p className="text-xs text-zinc-400">Total Kategori</p>
            <p className="mt-2 font-mono text-3xl font-semibold text-white tabular-nums">
              {stats?.totalCategories ?? portfolio.categories.length}
            </p>
          </div>
          <div className="rounded-2xl border border-white/[0.08] bg-[#0b0d12] p-5">
            <p className="text-xs text-zinc-400">Pesan Belum Dibaca</p>
            <p className="mt-2 font-mono text-3xl font-semibold text-white tabular-nums">
              {stats?.unreadMessages ?? 0}
            </p>
          </div>
        </section>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto border-b border-white/[0.08] pb-3">
          {[
            { id: 'projects' as const, label: 'Kelola Karya & Foto', icon: LayoutGrid },
            { id: 'hero' as const, label: 'Hero & Foto Profil', icon: Sparkles },
            { id: 'about' as const, label: 'About Me & Sosial', icon: User },
            {
              id: 'messages' as const,
              label: `Pesan Masuk (${messages.length})`,
              icon: Mail,
            },
            {
              id: 'github' as const,
              label: pendingGitHubSync ? 'Publikasi GitHub •' : 'Publikasi GitHub',
              icon: CloudUpload,
            },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'bg-blue-600 text-white'
                    : 'bg-white/[0.03] text-zinc-400 hover:bg-white/[0.07] hover:text-white'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {pendingGitHubSync && activeTab !== 'github' && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-400/30 bg-amber-500/10 px-4 py-3 text-xs sm:text-sm text-amber-200">
            <span>
              Ada perubahan atau foto baru yang baru tersimpan di perangkat ini. Publikasikan ke GitHub agar langsung terlihat orang lain.
            </span>
            <button
              type="button"
              onClick={() => setActiveTab('github')}
              className="inline-flex items-center gap-1.5 rounded-lg bg-amber-400 px-3.5 py-1.5 text-xs font-semibold text-zinc-950 hover:bg-amber-300 shrink-0"
            >
              <CloudUpload className="h-3.5 w-3.5" />
              <span>Publikasi Sekarang</span>
            </button>
          </div>
        )}

        {/* TAB 1: PROJECTS CRUD + MULTI-UPLOAD + REORDER */}
        {activeTab === 'projects' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Form Tambah / Edit Karya */}
            <form
              onSubmit={handleSaveProject}
              className="lg:col-span-5 rounded-2xl border border-white/[0.08] bg-[#0b0d12] p-6 space-y-5"
            >
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-white/[0.08]">
                <h2 className="text-lg font-semibold text-white">
                  {editingProjectId ? 'Edit Karya' : 'Tambah Karya Baru'}
                </h2>
                {editingProjectId && (
                  <button
                    type="button"
                    onClick={resetProjectForm}
                    className="text-xs text-zinc-400 hover:text-white"
                  >
                    Batal Edit
                  </button>
                )}
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                  Judul Karya
                </label>
                <input
                  type="text"
                  required
                  value={projTitle}
                  onChange={(e) => setProjTitle(e.target.value)}
                  placeholder="Contoh: Arsitektur Malam Senja"
                  className="w-full rounded-xl border border-white/[0.1] bg-[#050507] px-3.5 py-2.5 text-sm text-white focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                    Kategori
                  </label>
                  <select
                    value={projCategory}
                    onChange={(e) => setProjCategory(e.target.value)}
                    className="w-full rounded-xl border border-white/[0.1] bg-[#050507] px-3.5 py-2.5 text-sm text-white focus:border-blue-500 focus:outline-none"
                  >
                    {portfolio.categories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                    Tanggal Pembuatan
                  </label>
                  <input
                    type="date"
                    required
                    value={projDate}
                    onChange={(e) => setProjDate(e.target.value)}
                    className="w-full rounded-xl border border-white/[0.1] bg-[#050507] px-3.5 py-2.5 text-sm text-white focus:border-blue-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                  Klien / Proyek (Opsional)
                </label>
                <input
                  type="text"
                  value={projClient}
                  onChange={(e) => setProjClient(e.target.value)}
                  placeholder="Nama klien atau kolaborator"
                  className="w-full rounded-xl border border-white/[0.1] bg-[#050507] px-3.5 py-2.5 text-sm text-white focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                  Deskripsi Lengkap Karya
                </label>
                <textarea
                  required
                  rows={4}
                  value={projDescription}
                  onChange={(e) => setProjDescription(e.target.value)}
                  placeholder="Jelaskan konsep, proses kreatif, dan hasil karya..."
                  className="w-full rounded-xl border border-white/[0.1] bg-[#050507] px-3.5 py-2.5 text-sm text-white focus:border-blue-500 focus:outline-none resize-y"
                />
              </div>

              {/* Upload Multiple or Single Images Zone */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-zinc-300">
                    Foto Karya ({projImages.length} dipilih)
                  </span>
                  <button
                    type="button"
                    onClick={() => singleFileInputRef.current?.click()}
                    className="inline-flex items-center gap-1 text-xs font-medium text-blue-400 hover:text-blue-300"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Tambah 1 Foto</span>
                  </button>
                </div>

                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragging(true);
                  }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={onDropFiles}
                  onClick={() => multiFileInputRef.current?.click()}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      multiFileInputRef.current?.click();
                    }
                  }}
                  className={`cursor-pointer rounded-xl border border-dashed p-5 text-center transition-colors ${
                    isDragging
                      ? 'border-blue-500 bg-blue-500/10'
                      : 'border-white/15 bg-[#050507] hover:border-blue-500/50'
                  }`}
                >
                  <Upload className="mx-auto h-6 w-6 text-blue-400" />
                  <p className="mt-2 text-xs font-medium text-zinc-200">
                    Klik atau seret banyak foto sekaligus ke sini
                  </p>
                  <p className="mt-1 text-[11px] text-zinc-500">
                    JPG, PNG, WebP, GIF, AVIF · Maks 10 MB per foto
                  </p>
                </div>

                <input
                  ref={multiFileInputRef}
                  type="file"
                  multiple
                  accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
                  onChange={(e) => {
                    handleProjectFilesUpload(e.target.files);
                    e.target.value = '';
                  }}
                  className="hidden"
                />
                <input
                  ref={singleFileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
                  onChange={(e) => {
                    handleProjectFilesUpload(e.target.files);
                    e.target.value = '';
                  }}
                  className="hidden"
                />
                <input
                  ref={replaceFileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
                  onChange={handleReplaceSingleImage}
                  className="hidden"
                />

                {/* Upload Progress Bar */}
                {uploadProgress !== null && (
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs text-zinc-400">
                      <span>Mengunggah foto...</span>
                      <span className="font-mono tabular-nums">{uploadProgress}%</span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-white/[0.08]">
                      <div
                        className="h-full bg-blue-500 transition-all duration-150"
                        style={{ width: `${uploadProgress}%` }}
                      />
                    </div>
                  </div>
                )}

                {/* Preview Uploaded Images Before Saving */}
                {projImages.length > 0 && (
                  <div className="space-y-2.5 pt-2">
                    {projImages.map((img, idx) => {
                      const isCover = projCoverImage === img.url;
                      return (
                        <div
                          key={img.id || idx}
                          className="flex items-start gap-3 rounded-xl border border-white/[0.08] bg-[#050507] p-2.5"
                        >
                          <img
                            src={img.url}
                            alt={`Preview ${idx + 1}`}
                            className="h-16 w-20 rounded-lg object-cover shrink-0 bg-zinc-900"
                          />
                          <div className="flex-1 min-w-0 space-y-2">
                            <input
                              type="text"
                              value={img.caption || ''}
                              onChange={(e) => {
                                const val = e.target.value;
                                setProjImages((prev) =>
                                  prev.map((item, i) =>
                                    i === idx ? { ...item, caption: val } : item
                                  )
                                );
                              }}
                              placeholder="Keterangan foto (opsional)"
                              className="w-full rounded-lg border border-white/[0.08] bg-[#0b0d12] px-2.5 py-1.5 text-xs text-white placeholder:text-zinc-500 focus:border-blue-500 focus:outline-none"
                            />
                            <div className="flex flex-wrap items-center gap-2 text-[11px]">
                              <button
                                type="button"
                                onClick={() => setProjCoverImage(img.url)}
                                className={`rounded px-2 py-1 font-medium transition-colors ${
                                  isCover
                                    ? 'bg-blue-600 text-white'
                                    : 'bg-white/[0.05] text-zinc-300 hover:bg-white/[0.1]'
                                }`}
                              >
                                {isCover ? 'Sampul Utama' : 'Jadikan Sampul'}
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setReplacingImageIdx(idx);
                                  replaceFileInputRef.current?.click();
                                }}
                                className="rounded bg-white/[0.05] px-2 py-1 text-zinc-300 hover:bg-white/[0.1]"
                              >
                                Ganti Foto
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setProjImages((prev) => {
                                    const filtered = prev.filter((_, i) => i !== idx);
                                    if (isCover) {
                                      setProjCoverImage(filtered[0]?.url || '');
                                    }
                                    return filtered;
                                  });
                                }}
                                className="rounded bg-red-500/10 px-2 py-1 text-red-300 hover:bg-red-500/20"
                              >
                                Hapus
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <button
                type="submit"
                disabled={savingProject}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-500 disabled:opacity-60"
              >
                <Save className="h-4 w-4" />
                <span>
                  {savingProject
                    ? 'Menyimpan...'
                    : editingProjectId
                    ? 'Simpan Perubahan Karya'
                    : 'Simpan & Publikasikan Karya'}
                </span>
              </button>
            </form>

            {/* Right Column: Category Manager + Project List with Reorder */}
            <div className="lg:col-span-7 space-y-6">
              {/* Category Manager */}
              <div className="rounded-2xl border border-white/[0.08] bg-[#0b0d12] p-5 space-y-4">
                <h3 className="text-sm font-semibold text-white">Kelola Kategori Karya</h3>
                <div className="flex flex-wrap gap-2">
                  {portfolio.categories.map((cat) => (
                    <div
                      key={cat}
                      className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-[#050507] px-3 py-1.5 text-xs text-zinc-200"
                    >
                      <span>{cat}</span>
                      <button
                        type="button"
                        aria-label={`Hapus kategori ${cat}`}
                        onClick={() => handleDeleteCategory(cat)}
                        className="text-zinc-500 hover:text-red-400"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newCategoryName}
                    onChange={(e) => setNewCategoryName(e.target.value)}
                    placeholder="Nama kategori baru (mis. 3D Art)"
                    className="flex-1 rounded-xl border border-white/[0.1] bg-[#050507] px-3.5 py-2 text-xs text-white placeholder:text-zinc-500 focus:border-blue-500 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleAddCategory}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-white/[0.07] px-4 py-2 text-xs font-medium text-white hover:bg-white/[0.12] shrink-0"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Tambah</span>
                  </button>
                </div>
              </div>

              {/* Project List */}
              <div className="rounded-2xl border border-white/[0.08] bg-[#0b0d12] p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-semibold text-white">
                    Daftar Karya ({portfolio.projects.length})
                  </h3>
                  <span className="text-xs text-zinc-400">Gunakan panah untuk atur urutan</span>
                </div>

                <div className="space-y-3">
                  {portfolio.projects.map((proj, idx) => (
                    <div
                      key={proj.id}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl border border-white/[0.07] bg-[#050507] p-3.5"
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <img
                          src={proj.coverImage}
                          alt={proj.title}
                          className="h-16 w-20 rounded-lg object-cover shrink-0 bg-zinc-900"
                        />
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-white">{proj.title}</p>
                          <div className="mt-1 flex items-center gap-2 text-xs text-zinc-400">
                            <span className="text-blue-400">{proj.category}</span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono tabular-nums">{proj.date}</span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono tabular-nums">{proj.images.length} foto</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          aria-label="Naikkan urutan"
                          disabled={idx === 0}
                          onClick={() => handleMoveProject(idx, -1)}
                          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-white/[0.03] text-zinc-300 hover:bg-white/[0.08] disabled:opacity-30"
                        >
                          <ArrowUp className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          aria-label="Turunkan urutan"
                          disabled={idx === portfolio.projects.length - 1}
                          onClick={() => handleMoveProject(idx, 1)}
                          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-white/[0.03] text-zinc-300 hover:bg-white/[0.08] disabled:opacity-30"
                        >
                          <ArrowDown className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          aria-label="Edit karya"
                          onClick={() => startEditProject(proj)}
                          className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] px-3 text-xs font-medium text-zinc-200 hover:border-blue-500/50 hover:text-white"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                          <span>Edit</span>
                        </button>

                        {confirmDeleteId === proj.id ? (
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => handleDeleteProject(proj.id)}
                              className="rounded-lg bg-red-600 px-2.5 py-2 text-xs font-medium text-white hover:bg-red-500"
                            >
                              Ya, Hapus
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="rounded-lg bg-white/[0.06] px-2.5 py-2 text-xs text-zinc-300"
                            >
                              Batal
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            aria-label="Hapus karya"
                            onClick={() => setConfirmDeleteId(proj.id)}
                            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-red-500/20 bg-red-500/10 text-red-300 hover:bg-red-500/20"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: HERO SECTION & PROFILE PHOTO */}
        {activeTab === 'hero' && (
          <form
            onSubmit={handleSaveHero}
            className="rounded-2xl border border-white/[0.08] bg-[#0b0d12] p-6 sm:p-8 space-y-6"
          >
            <div className="pb-4 border-b border-white/[0.08]">
              <h2 className="text-lg font-semibold text-white">Pengaturan Hero Section</h2>
              <p className="mt-1 text-sm text-zinc-400">
                Ubah foto profil utama, nama, profesi berganti-ganti, dan tombol ajakan di halaman pembuka.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
              {/* Photo Upload Previews (Normal + Hover Alter-Ego) */}
              <div className="md:col-span-4 space-y-6">
                <div className="space-y-3">
                  <p className="text-xs font-medium text-zinc-300">Foto Profil Utama</p>
                  <div className="aspect-[4/5] w-full overflow-hidden rounded-2xl border border-white/10 bg-[#050507]">
                    <img
                      src={heroForm.avatarUrl}
                      alt="Preview Hero"
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-4 py-2.5 text-xs font-medium text-white hover:bg-white/[0.08]">
                    <ImagePlus className="h-4 w-4 text-blue-400" />
                    <span>Ganti Foto dari Perangkat</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
                      onChange={handleHeroAvatarUpload}
                      className="hidden"
                    />
                  </label>
                </div>

                <div className="space-y-3 pt-4 border-t border-white/[0.08]">
                  <p className="text-xs font-medium text-zinc-300">
                    Foto Saat Kursor Diarahkan (Spider-Man / Alter-Ego)
                  </p>
                  <div className="aspect-[4/5] w-full overflow-hidden rounded-2xl border border-white/10 bg-[#050507]">
                    {heroForm.hoverAvatarUrl ? (
                      <img
                        src={heroForm.hoverAvatarUrl}
                        alt="Preview Alter-Ego"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <SpiderAlterEgoArt />
                    )}
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-4 py-2.5 text-xs font-medium text-white hover:bg-white/[0.08]">
                      <ImagePlus className="h-4 w-4 text-blue-400" />
                      <span>Unggah Foto Alter-Ego Sendiri</span>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
                        onChange={handleHeroHoverAvatarUpload}
                        className="hidden"
                      />
                    </label>
                    {heroForm.hoverAvatarUrl && (
                      <button
                        type="button"
                        onClick={() => setHeroForm({ ...heroForm, hoverAvatarUrl: '' })}
                        className="rounded-xl border border-white/10 bg-white/[0.02] px-3 py-2 text-xs text-zinc-300 hover:bg-white/[0.06]"
                      >
                        Gunakan Ilustrasi Spider-Man Bawaan
                      </button>
                    )}
                  </div>
                </div>

                {heroUploadProgress !== null && (
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.08]">
                    <div
                      className="h-full bg-blue-500 transition-all"
                      style={{ width: `${heroUploadProgress}%` }}
                    />
                  </div>
                )}
              </div>

              {/* Text Fields */}
              <div className="md:col-span-8 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                      Nama Brand / Navbar
                    </label>
                    <input
                      type="text"
                      required
                      value={heroForm.brandName}
                      onChange={(e) => setHeroForm({ ...heroForm, brandName: e.target.value })}
                      className="w-full rounded-xl border border-white/[0.1] bg-[#050507] px-3.5 py-2.5 text-sm text-white focus:border-blue-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                      Nama Pemilik Portofolio
                    </label>
                    <input
                      type="text"
                      required
                      value={heroForm.ownerName}
                      onChange={(e) => setHeroForm({ ...heroForm, ownerName: e.target.value })}
                      className="w-full rounded-xl border border-white/[0.1] bg-[#050507] px-3.5 py-2.5 text-sm text-white focus:border-blue-500 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                      Profesi Utama
                    </label>
                    <input
                      type="text"
                      required
                      value={heroForm.profession}
                      onChange={(e) => setHeroForm({ ...heroForm, profession: e.target.value })}
                      className="w-full rounded-xl border border-white/[0.1] bg-[#050507] px-3.5 py-2.5 text-sm text-white focus:border-blue-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                      Teks Ketersediaan
                    </label>
                    <input
                      type="text"
                      value={heroForm.availabilityText}
                      onChange={(e) =>
                        setHeroForm({ ...heroForm, availabilityText: e.target.value })
                      }
                      className="w-full rounded-xl border border-white/[0.1] bg-[#050507] px-3.5 py-2.5 text-sm text-white focus:border-blue-500 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                    Pesan Sambutan Masuk Website
                  </label>
                  <input
                    type="text"
                    value={heroForm.welcomeMessage || ''}
                    onChange={(e) =>
                      setHeroForm({ ...heroForm, welcomeMessage: e.target.value })
                    }
                    placeholder="Selamat Datang di Portofolio Saya"
                    className="w-full rounded-xl border border-white/[0.1] bg-[#050507] px-3.5 py-2.5 text-sm text-white focus:border-blue-500 focus:outline-none"
                  />
                </div>

                {/* Rotating Roles Editor */}
                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-2">
                    Daftar Teks Profesi Berganti-ganti
                  </label>
                  <div className="flex flex-wrap gap-2 mb-2.5">
                    {heroForm.rotatingRoles.map((role, idx) => (
                      <span
                        key={`${role}-${idx}`}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-blue-500/30 bg-blue-500/10 px-3 py-1 text-xs text-blue-200"
                      >
                        {role}
                        <button
                          type="button"
                          onClick={() =>
                            setHeroForm({
                              ...heroForm,
                              rotatingRoles: heroForm.rotatingRoles.filter((_, i) => i !== idx),
                            })
                          }
                          className="hover:text-white"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newRoleText}
                      onChange={(e) => setNewRoleText(e.target.value)}
                      placeholder="Tambah peran baru (mis. UI Engineer)"
                      className="flex-1 rounded-xl border border-white/[0.1] bg-[#050507] px-3.5 py-2 text-xs text-white focus:border-blue-500 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (!newRoleText.trim()) return;
                        setHeroForm({
                          ...heroForm,
                          rotatingRoles: [...heroForm.rotatingRoles, newRoleText.trim()],
                        });
                        setNewRoleText('');
                      }}
                      className="rounded-xl bg-white/[0.08] px-4 py-2 text-xs font-medium text-white hover:bg-white/[0.14]"
                    >
                      Tambah Peran
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                    Deskripsi Singkat Hero
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={heroForm.shortBio}
                    onChange={(e) => setHeroForm({ ...heroForm, shortBio: e.target.value })}
                    className="w-full rounded-xl border border-white/[0.1] bg-[#050507] px-3.5 py-2.5 text-sm text-white focus:border-blue-500 focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                      Label Tombol Utama
                    </label>
                    <input
                      type="text"
                      value={heroForm.primaryCtaLabel}
                      onChange={(e) =>
                        setHeroForm({ ...heroForm, primaryCtaLabel: e.target.value })
                      }
                      className="w-full rounded-xl border border-white/[0.1] bg-[#050507] px-3.5 py-2.5 text-sm text-white focus:border-blue-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                      Label Tombol Kedua
                    </label>
                    <input
                      type="text"
                      value={heroForm.secondaryCtaLabel}
                      onChange={(e) =>
                        setHeroForm({ ...heroForm, secondaryCtaLabel: e.target.value })
                      }
                      className="w-full rounded-xl border border-white/[0.1] bg-[#050507] px-3.5 py-2.5 text-sm text-white focus:border-blue-500 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={savingHero}
                    className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-500 disabled:opacity-60"
                  >
                    <Save className="h-4 w-4" />
                    <span>{savingHero ? 'Menyimpan...' : 'Simpan Konten Hero'}</span>
                  </button>
                </div>
              </div>
            </div>
          </form>
        )}

        {/* TAB 3: ABOUT ME & SOCIAL MEDIA */}
        {activeTab === 'about' && (
          <form onSubmit={handleSaveAboutAndSocial} className="space-y-8">
            {/* About Me Section */}
            <div className="rounded-2xl border border-white/[0.08] bg-[#0b0d12] p-6 sm:p-8 space-y-6">
              <div className="pb-4 border-b border-white/[0.08]">
                <h2 className="text-lg font-semibold text-white">Informasi About Me</h2>
                <p className="mt-1 text-sm text-zinc-400">
                  Perbarui biodata, foto profil bagian tentang saya, keahlian, pengalaman, dan pendidikan.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
                <div className="md:col-span-4 space-y-3">
                  <p className="text-xs font-medium text-zinc-300">Foto Profil About Me</p>
                  <div className="aspect-[4/5] w-full overflow-hidden rounded-2xl border border-white/10 bg-[#050507]">
                    <img
                      src={aboutForm.profileImageUrl}
                      alt="Preview About"
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-4 py-2.5 text-xs font-medium text-white hover:bg-white/[0.08]">
                    <ImagePlus className="h-4 w-4 text-blue-400" />
                    <span>Unggah Foto Baru</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
                      onChange={handleAboutAvatarUpload}
                      className="hidden"
                    />
                  </label>
                  {aboutUploadProgress !== null && (
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.08]">
                      <div
                        className="h-full bg-blue-500 transition-all"
                        style={{ width: `${aboutUploadProgress}%` }}
                      />
                    </div>
                  )}
                </div>

                <div className="md:col-span-8 space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                        Nama Lengkap
                      </label>
                      <input
                        type="text"
                        required
                        value={aboutForm.fullName}
                        onChange={(e) => setAboutForm({ ...aboutForm, fullName: e.target.value })}
                        className="w-full rounded-xl border border-white/[0.1] bg-[#050507] px-3.5 py-2.5 text-sm text-white focus:border-blue-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                        Lokasi
                      </label>
                      <input
                        type="text"
                        value={aboutForm.location}
                        onChange={(e) => setAboutForm({ ...aboutForm, location: e.target.value })}
                        className="w-full rounded-xl border border-white/[0.1] bg-[#050507] px-3.5 py-2.5 text-sm text-white focus:border-blue-500 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                      Judul Pengantar (Headline)
                    </label>
                    <input
                      type="text"
                      required
                      value={aboutForm.headline}
                      onChange={(e) => setAboutForm({ ...aboutForm, headline: e.target.value })}
                      className="w-full rounded-xl border border-white/[0.1] bg-[#050507] px-3.5 py-2.5 text-sm text-white focus:border-blue-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                      Biodata Lengkap
                    </label>
                    <textarea
                      rows={4}
                      required
                      value={aboutForm.bio}
                      onChange={(e) => setAboutForm({ ...aboutForm, bio: e.target.value })}
                      className="w-full rounded-xl border border-white/[0.1] bg-[#050507] px-3.5 py-2.5 text-sm text-white focus:border-blue-500 focus:outline-none"
                    />
                  </div>

                  {/* Skills Editor */}
                  <div>
                    <label className="block text-xs font-medium text-zinc-300 mb-2">
                      Keahlian (Skills)
                    </label>
                    <div className="flex flex-wrap gap-2 mb-2.5">
                      {aboutForm.skills.map((skill, idx) => (
                        <span
                          key={`${skill}-${idx}`}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-[#050507] px-3 py-1 text-xs text-zinc-200"
                        >
                          {skill}
                          <button
                            type="button"
                            onClick={() =>
                              setAboutForm({
                                ...aboutForm,
                                skills: aboutForm.skills.filter((_, i) => i !== idx),
                              })
                            }
                            className="text-zinc-400 hover:text-red-400"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </span>
                      ))}
                    </div>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={newSkillText}
                        onChange={(e) => setNewSkillText(e.target.value)}
                        placeholder="Tambah keahlian baru"
                        className="flex-1 rounded-xl border border-white/[0.1] bg-[#050507] px-3.5 py-2 text-xs text-white focus:border-blue-500 focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (!newSkillText.trim()) return;
                          setAboutForm({
                            ...aboutForm,
                            skills: [...aboutForm.skills, newSkillText.trim()],
                          });
                          setNewSkillText('');
                        }}
                        className="rounded-xl bg-white/[0.08] px-4 py-2 text-xs font-medium text-white hover:bg-white/[0.14]"
                      >
                        Tambah Skill
                      </button>
                    </div>
                  </div>

                  {/* Hobbies Editor */}
                  <div>
                    <label className="block text-xs font-medium text-zinc-300 mb-2">
                      Hobi & Minat
                    </label>
                    <div className="flex flex-wrap gap-2 mb-2.5">
                      {(aboutForm.hobbies || []).map((hobby, idx) => (
                        <span
                          key={`${hobby}-${idx}`}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-[#050507] px-3 py-1 text-xs text-zinc-200"
                        >
                          {hobby}
                          <button
                            type="button"
                            onClick={() =>
                              setAboutForm({
                                ...aboutForm,
                                hobbies: (aboutForm.hobbies || []).filter((_, i) => i !== idx),
                              })
                            }
                            className="text-zinc-400 hover:text-red-400"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </span>
                      ))}
                    </div>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={newHobbyText}
                        onChange={(e) => setNewHobbyText(e.target.value)}
                        placeholder="Tambah hobi baru"
                        className="flex-1 rounded-xl border border-white/[0.1] bg-[#050507] px-3.5 py-2 text-xs text-white focus:border-blue-500 focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (!newHobbyText.trim()) return;
                          setAboutForm({
                            ...aboutForm,
                            hobbies: [...(aboutForm.hobbies || []), newHobbyText.trim()],
                          });
                          setNewHobbyText('');
                        }}
                        className="rounded-xl bg-white/[0.08] px-4 py-2 text-xs font-medium text-white hover:bg-white/[0.14]"
                      >
                        Tambah Hobi
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Experience & Education Lists */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-6 border-t border-white/[0.08]">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-white">Pengalaman</h3>
                    <button
                      type="button"
                      onClick={() =>
                        setAboutForm({
                          ...aboutForm,
                          experiences: [
                            ...aboutForm.experiences,
                            {
                              id: `exp-${Date.now()}`,
                              role: '',
                              company: '',
                              period: '',
                              description: '',
                            },
                          ],
                        })
                      }
                      className="inline-flex items-center gap-1 text-xs font-medium text-blue-400 hover:text-blue-300"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>Tambah</span>
                    </button>
                  </div>
                  {aboutForm.experiences.map((exp, idx) => (
                    <div
                      key={exp.id}
                      className="rounded-xl border border-white/[0.08] bg-[#050507] p-3.5 space-y-2.5"
                    >
                      <div className="flex justify-between items-center">
                        <span className="text-xs text-zinc-500">Pengalaman #{idx + 1}</span>
                        <button
                          type="button"
                          onClick={() =>
                            setAboutForm({
                              ...aboutForm,
                              experiences: aboutForm.experiences.filter((_, i) => i !== idx),
                            })
                          }
                          className="text-xs text-red-400 hover:text-red-300"
                        >
                          Hapus
                        </button>
                      </div>
                      <input
                        type="text"
                        placeholder="Jabatan / Peran"
                        value={exp.role}
                        onChange={(e) =>
                          setAboutForm({
                            ...aboutForm,
                            experiences: aboutForm.experiences.map((item, i) =>
                              i === idx ? { ...item, role: e.target.value } : item
                            ),
                          })
                        }
                        className="w-full rounded-lg border border-white/[0.08] bg-[#0b0d12] px-3 py-2 text-xs text-white"
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="text"
                          placeholder="Perusahaan / Studio"
                          value={exp.company}
                          onChange={(e) =>
                            setAboutForm({
                              ...aboutForm,
                              experiences: aboutForm.experiences.map((item, i) =>
                                i === idx ? { ...item, company: e.target.value } : item
                              ),
                            })
                          }
                          className="w-full rounded-lg border border-white/[0.08] bg-[#0b0d12] px-3 py-2 text-xs text-white"
                        />
                        <input
                          type="text"
                          placeholder="Periode (2022—2026)"
                          value={exp.period}
                          onChange={(e) =>
                            setAboutForm({
                              ...aboutForm,
                              experiences: aboutForm.experiences.map((item, i) =>
                                i === idx ? { ...item, period: e.target.value } : item
                              ),
                            })
                          }
                          className="w-full rounded-lg border border-white/[0.08] bg-[#0b0d12] px-3 py-2 text-xs text-white"
                        />
                      </div>
                      <textarea
                        rows={2}
                        placeholder="Ringkasan pencapaian"
                        value={exp.description}
                        onChange={(e) =>
                          setAboutForm({
                            ...aboutForm,
                            experiences: aboutForm.experiences.map((item, i) =>
                              i === idx ? { ...item, description: e.target.value } : item
                            ),
                          })
                        }
                        className="w-full rounded-lg border border-white/[0.08] bg-[#0b0d12] px-3 py-2 text-xs text-white"
                      />
                    </div>
                  ))}
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-white">Pendidikan</h3>
                    <button
                      type="button"
                      onClick={() =>
                        setAboutForm({
                          ...aboutForm,
                          education: [
                            ...aboutForm.education,
                            {
                              id: `edu-${Date.now()}`,
                              degree: '',
                              institution: '',
                              period: '',
                            },
                          ],
                        })
                      }
                      className="inline-flex items-center gap-1 text-xs font-medium text-blue-400 hover:text-blue-300"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>Tambah</span>
                    </button>
                  </div>
                  {aboutForm.education.map((edu, idx) => (
                    <div
                      key={edu.id}
                      className="rounded-xl border border-white/[0.08] bg-[#050507] p-3.5 space-y-2.5"
                    >
                      <div className="flex justify-between items-center">
                        <span className="text-xs text-zinc-500">Pendidikan #{idx + 1}</span>
                        <button
                          type="button"
                          onClick={() =>
                            setAboutForm({
                              ...aboutForm,
                              education: aboutForm.education.filter((_, i) => i !== idx),
                            })
                          }
                          className="text-xs text-red-400 hover:text-red-300"
                        >
                          Hapus
                        </button>
                      </div>
                      <input
                        type="text"
                        placeholder="Gelar / Jurusan"
                        value={edu.degree}
                        onChange={(e) =>
                          setAboutForm({
                            ...aboutForm,
                            education: aboutForm.education.map((item, i) =>
                              i === idx ? { ...item, degree: e.target.value } : item
                            ),
                          })
                        }
                        className="w-full rounded-lg border border-white/[0.08] bg-[#0b0d12] px-3 py-2 text-xs text-white"
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="text"
                          placeholder="Institusi / Universitas"
                          value={edu.institution}
                          onChange={(e) =>
                            setAboutForm({
                              ...aboutForm,
                              education: aboutForm.education.map((item, i) =>
                                i === idx ? { ...item, institution: e.target.value } : item
                              ),
                            })
                          }
                          className="w-full rounded-lg border border-white/[0.08] bg-[#0b0d12] px-3 py-2 text-xs text-white"
                        />
                        <input
                          type="text"
                          placeholder="Tahun"
                          value={edu.period}
                          onChange={(e) =>
                            setAboutForm({
                              ...aboutForm,
                              education: aboutForm.education.map((item, i) =>
                                i === idx ? { ...item, period: e.target.value } : item
                              ),
                            })
                          }
                          className="w-full rounded-lg border border-white/[0.08] bg-[#0b0d12] px-3 py-2 text-xs text-white"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Riwayat Organisasi Editor */}
              <div className="space-y-3 pt-6 border-t border-white/[0.08]">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-white">Riwayat Organisasi</h3>
                  <button
                    type="button"
                    onClick={() =>
                      setAboutForm({
                        ...aboutForm,
                        organizations: [
                          ...(aboutForm.organizations || []),
                          {
                            id: `org-${Date.now()}`,
                            role: '',
                            organization: '',
                            period: '',
                            description: '',
                          },
                        ],
                      })
                    }
                    className="inline-flex items-center gap-1 text-xs font-medium text-blue-400 hover:text-blue-300"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Tambah Organisasi</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {(aboutForm.organizations || []).map((org, idx) => (
                    <div
                      key={org.id}
                      className="rounded-xl border border-white/[0.08] bg-[#050507] p-3.5 space-y-2.5"
                    >
                      <div className="flex justify-between items-center">
                        <span className="text-xs text-zinc-500">Organisasi #{idx + 1}</span>
                        <button
                          type="button"
                          onClick={() =>
                            setAboutForm({
                              ...aboutForm,
                              organizations: (aboutForm.organizations || []).filter(
                                (_, i) => i !== idx
                              ),
                            })
                          }
                          className="text-xs text-red-400 hover:text-red-300"
                        >
                          Hapus
                        </button>
                      </div>
                      <input
                        type="text"
                        placeholder="Jabatan / Posisi"
                        value={org.role}
                        onChange={(e) =>
                          setAboutForm({
                            ...aboutForm,
                            organizations: (aboutForm.organizations || []).map((item, i) =>
                              i === idx ? { ...item, role: e.target.value } : item
                            ),
                          })
                        }
                        className="w-full rounded-lg border border-white/[0.08] bg-[#0b0d12] px-3 py-2 text-xs text-white"
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="text"
                          placeholder="Nama Organisasi"
                          value={org.organization}
                          onChange={(e) =>
                            setAboutForm({
                              ...aboutForm,
                              organizations: (aboutForm.organizations || []).map((item, i) =>
                                i === idx ? { ...item, organization: e.target.value } : item
                              ),
                            })
                          }
                          className="w-full rounded-lg border border-white/[0.08] bg-[#0b0d12] px-3 py-2 text-xs text-white"
                        />
                        <input
                          type="text"
                          placeholder="Periode (2022—2024)"
                          value={org.period}
                          onChange={(e) =>
                            setAboutForm({
                              ...aboutForm,
                              organizations: (aboutForm.organizations || []).map((item, i) =>
                                i === idx ? { ...item, period: e.target.value } : item
                              ),
                            })
                          }
                          className="w-full rounded-lg border border-white/[0.08] bg-[#0b0d12] px-3 py-2 text-xs text-white"
                        />
                      </div>
                      <textarea
                        rows={2}
                        placeholder="Peran atau kontribusi"
                        value={org.description}
                        onChange={(e) =>
                          setAboutForm({
                            ...aboutForm,
                            organizations: (aboutForm.organizations || []).map((item, i) =>
                              i === idx ? { ...item, description: e.target.value } : item
                            ),
                          })
                        }
                        className="w-full rounded-lg border border-white/[0.08] bg-[#0b0d12] px-3 py-2 text-xs text-white"
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Social Media Links */}
            <div className="rounded-2xl border border-white/[0.08] bg-[#0b0d12] p-6 sm:p-8 space-y-5">
              <div className="pb-3 border-b border-white/[0.08]">
                <h2 className="text-lg font-semibold text-white">Tautan Social Media</h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1.5">Email</label>
                  <input
                    type="email"
                    value={socialForm.email}
                    onChange={(e) => setSocialForm({ ...socialForm, email: e.target.value })}
                    className="w-full rounded-xl border border-white/[0.1] bg-[#050507] px-3.5 py-2.5 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                    WhatsApp URL
                  </label>
                  <input
                    type="url"
                    value={socialForm.whatsapp}
                    onChange={(e) => setSocialForm({ ...socialForm, whatsapp: e.target.value })}
                    placeholder="https://wa.me/62..."
                    className="w-full rounded-xl border border-white/[0.1] bg-[#050507] px-3.5 py-2.5 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                    Instagram URL
                  </label>
                  <input
                    type="url"
                    value={socialForm.instagram}
                    onChange={(e) => setSocialForm({ ...socialForm, instagram: e.target.value })}
                    className="w-full rounded-xl border border-white/[0.1] bg-[#050507] px-3.5 py-2.5 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                    GitHub URL
                  </label>
                  <input
                    type="url"
                    value={socialForm.github}
                    onChange={(e) => setSocialForm({ ...socialForm, github: e.target.value })}
                    className="w-full rounded-xl border border-white/[0.1] bg-[#050507] px-3.5 py-2.5 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                    LinkedIn URL
                  </label>
                  <input
                    type="url"
                    value={socialForm.linkedin}
                    onChange={(e) => setSocialForm({ ...socialForm, linkedin: e.target.value })}
                    className="w-full rounded-xl border border-white/[0.1] bg-[#050507] px-3.5 py-2.5 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                    Behance URL (Opsional)
                  </label>
                  <input
                    type="url"
                    value={socialForm.behance || ''}
                    onChange={(e) => setSocialForm({ ...socialForm, behance: e.target.value })}
                    className="w-full rounded-xl border border-white/[0.1] bg-[#050507] px-3.5 py-2.5 text-sm text-white"
                  />
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={savingAbout}
                  className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-500 disabled:opacity-60"
                >
                  <Save className="h-4 w-4" />
                  <span>
                    {savingAbout ? 'Menyimpan...' : 'Simpan About Me & Social Media'}
                  </span>
                </button>
              </div>
            </div>
          </form>
        )}

        {/* TAB 4: INCOMING CONTACT MESSAGES */}
        {activeTab === 'messages' && (
          <div className="rounded-2xl border border-white/[0.08] bg-[#0b0d12] p-6 space-y-4">
            <h2 className="text-lg font-semibold text-white">Pesan Pengunjung</h2>
            {messages.length === 0 ? (
              <p className="py-10 text-center text-sm text-zinc-400">
                Belum ada pesan yang masuk dari formulir kontak.
              </p>
            ) : (
              <div className="space-y-3">
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`rounded-xl border p-4 space-y-2 ${
                      msg.read
                        ? 'border-white/[0.06] bg-[#050507]'
                        : 'border-blue-500/30 bg-blue-950/20'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-sm">
                        <span className="font-semibold text-white">{msg.name}</span>
                        <span aria-hidden="true" className="text-zinc-600">·</span>
                        <a
                          href={`mailto:${msg.email}`}
                          className="text-blue-400 hover:underline"
                        >
                          {msg.email}
                        </a>
                        {!msg.read && (
                          <span className="text-xs font-medium text-blue-300">· Baru</span>
                        )}
                      </div>
                      <span className="font-mono text-xs text-zinc-500 tabular-nums">
                        {new Date(msg.createdAt).toLocaleString('id-ID')}
                      </span>
                    </div>
                    <p className="text-sm text-zinc-300 whitespace-pre-line">{msg.message}</p>
                    <div className="flex items-center gap-3 pt-2">
                      {!msg.read && (
                        <button
                          type="button"
                          onClick={async () => {
                            if (!authToken) return;
                            await markMessageRead(authToken, msg.id);
                            await refreshAll();
                          }}
                          className="text-xs font-medium text-blue-400 hover:text-blue-300"
                        >
                          Tandai Sudah Dibaca
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={async () => {
                          if (!authToken) return;
                          await deleteMessage(authToken, msg.id);
                          await refreshAll();
                        }}
                        className="text-xs font-medium text-red-400 hover:text-red-300"
                      >
                        Hapus Pesan
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 5: DIRECT GITHUB SYNC & PUBLISH */}
        {activeTab === 'github' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <form
              onSubmit={handlePublishToGitHub}
              className="lg:col-span-7 rounded-2xl border border-white/[0.08] bg-[#0b0d12] p-6 space-y-5"
            >
              <div className="space-y-1.5 pb-4 border-b border-white/[0.08]">
                <h2 className="text-lg font-semibold text-white">
                  Simpan & Publikasikan Langsung ke GitHub
                </h2>
                <p className="text-xs sm:text-sm text-zinc-400">
                  Foto baru dan perubahan profil akan langsung diunggah ke repositori GitHub Anda (tanpa database) agar langsung terlihat oleh semua orang di perangkat apa pun.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                    Username GitHub
                  </label>
                  <input
                    type="text"
                    required
                    value={ghOwner}
                    onChange={(e) => setGhOwner(e.target.value)}
                    placeholder="sispresa"
                    className="w-full rounded-xl border border-white/[0.1] bg-[#050507] px-3.5 py-2.5 text-sm text-white focus:border-blue-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                    Nama Repositori
                  </label>
                  <input
                    type="text"
                    required
                    value={ghRepo}
                    onChange={(e) => setGhRepo(e.target.value)}
                    placeholder="Fortofolio"
                    className="w-full rounded-xl border border-white/[0.1] bg-[#050507] px-3.5 py-2.5 text-sm text-white focus:border-blue-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                    Branch
                  </label>
                  <input
                    type="text"
                    required
                    value={ghBranch}
                    onChange={(e) => setGhBranch(e.target.value)}
                    placeholder="main"
                    className="w-full rounded-xl border border-white/[0.1] bg-[#050507] px-3.5 py-2.5 text-sm text-white focus:border-blue-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                  Token Akses GitHub (Fine-grained PAT)
                </label>
                <input
                  type="password"
                  required
                  value={ghToken}
                  onChange={(e) => setGhToken(e.target.value)}
                  placeholder="github_pat_..."
                  autoComplete="off"
                  className="w-full rounded-xl border border-white/[0.1] bg-[#050507] px-3.5 py-2.5 text-sm text-white focus:border-blue-500 focus:outline-none"
                />
                <p className="mt-1.5 text-[11px] text-zinc-500">
                  Token hanya dipakai langsung untuk mengirim ke GitHub dan tidak pernah disimpan di kode atau browser.
                </p>
              </div>

              {ghStatus && (
                <div className="rounded-xl border border-blue-500/30 bg-blue-500/10 px-4 py-3 text-xs sm:text-sm text-blue-200">
                  {ghStatus}
                </div>
              )}

              {ghCommitUrl && (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs sm:text-sm text-emerald-200">
                  <span>Berhasil disimpan ke GitHub! Halaman web akan terbarui dalam ±1 menit.</span>
                  <a
                    href={ghCommitUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-semibold underline"
                  >
                    <span>Lihat Commit</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="submit"
                  disabled={ghPublishing}
                  className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-500 disabled:opacity-60"
                >
                  <CloudUpload className="h-4 w-4" />
                  <span>{ghPublishing ? 'Mengirim ke GitHub...' : 'Simpan & Publikasikan ke GitHub'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => downloadPortfolioJson(portfolio)}
                  className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-4 py-3 text-xs sm:text-sm font-medium text-zinc-200 hover:bg-white/[0.08]"
                >
                  <Download className="h-4 w-4" />
                  <span>Unduh portfolio-data.json</span>
                </button>
              </div>
            </form>

            <div className="lg:col-span-5 rounded-2xl border border-white/[0.08] bg-[#0b0d12] p-6 space-y-4">
              <h3 className="text-base font-semibold text-white">
                Cara Membuat Token GitHub (1 Menit)
              </h3>
              <ol className="list-decimal list-inside space-y-2.5 text-xs sm:text-sm text-zinc-300 leading-relaxed">
                <li>
                  Buka halaman{' '}
                  <span className="font-medium text-blue-400">
                    github.com → Settings → Developer settings → Personal access tokens → Fine-grained tokens
                  </span>
                  .
                </li>
                <li>
                  Klik <span className="font-medium text-white">Generate new token</span>, lalu pilih repositori{' '}
                  <span className="font-medium text-white">{ghRepo || 'Fortofolio'}</span> pada bagian{' '}
                  <span className="font-medium text-white">Repository access</span>.
                </li>
                <li>
                  Buka <span className="font-medium text-white">Repository permissions</span>, ubah{' '}
                  <span className="font-medium text-blue-300">Contents</span> menjadi{' '}
                  <span className="font-medium text-blue-300">Read and write</span>, lalu klik{' '}
                  <span className="font-medium text-white">Generate token</span> dan tempelkan ke kolom di samping.
                </li>
              </ol>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
