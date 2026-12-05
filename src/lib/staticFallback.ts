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

interface StaticStoreSchema extends PortfolioPublicData {
  messages: ContactMessage[];
  passHash: string | null;
  dirty?: boolean;
}

const STATIC_STORE_KEY = 'hairul_portfolio_static_store_v2';

export function createStaticDefaultStore(): StaticStoreSchema {
  const now = new Date().toISOString();
  return {
    hero: {
      brandName: 'M. Hairul Jesri',
      ownerName: 'M. Hairul Jesri',
      profession: 'Fotografi · Desain · Web Developer',
      rotatingRoles: ['Fotografi', 'Desain', 'Web Developer'],
      welcomeMessage: 'Selamat Datang',
      shortBio:
        'Halo, saya M. Hairul Jesri. Menghadirkan karya visual, desain antarmuka, dan website modern yang simpel, elegan, serta nyaman dinikmati.',
      avatarUrl: './media/hero-portrait.jpg',
      hoverAvatarUrl: '',
      primaryCtaLabel: 'Lihat Karya',
      secondaryCtaLabel: 'Hubungi Saya',
      availabilityText: 'Tersedia untuk kolaborasi kreatif',
    },
    about: {
      fullName: 'M. Hairul Jesri',
      headline: 'Simpel, presisi, dan berkarakter.',
      bio: 'Saya M. Hairul Jesri, fokus pada fotografi visual, desain kreatif, dan pengembangan web modern. Mengutamakan tampilan yang rapi dan pesan yang langsung tersampaikan.',
      profileImageUrl: './media/hero-portrait.jpg',
      location: 'Indonesia',
      skills: ['Fotografi', 'Desain', 'Web Developer'],
      hobbies: ['Fotografi Jalanan', 'Desain UI/UX', 'Eksplorasi Web'],
      experiences: [],
      organizations: [
        {
          id: 'org-1',
          role: 'Koordinator Media & Kreatif',
          organization: 'Himpunan Mahasiswa',
          period: '2022 — 2024',
          description: 'Mengelola publikasi visual dan dokumentasi organisasi.',
        },
        {
          id: 'org-2',
          role: 'Anggota Aktif',
          organization: 'Komunitas Fotografi & Desain',
          period: '2020 — Sekarang',
          description: 'Kolaborasi pameran karya dan diskusi desain.',
        },
      ],
      education: [
        {
          id: 'edu-1',
          degree: 'Pendidikan Tinggi / Sarjana',
          institution: 'Perguruan Tinggi',
          period: '2020 — 2024',
        },
        {
          id: 'edu-2',
          degree: 'Sekolah Menengah Atas',
          institution: 'SMA / SMK',
          period: '2017 — 2020',
        },
      ],
    },
    social: {
      email: 'mjesrikhirul@gmail.com',
      whatsapp: 'https://wa.me/6281234567890',
      instagram: 'https://instagram.com/',
      github: 'https://github.com/sispresa',
      linkedin: 'https://linkedin.com/',
      behance: '',
    },
    categories: ['Fotografi', 'Desain', 'Web Developer'],
    projects: [
      {
        id: 'proj-noir-pavilion',
        title: 'Noir Pavilion — Blue Hour Series',
        description:
          'Eksplorasi fotografi arsitektural pada paviliun beton minimalis saat senja biru dengan garis pencahayaan kobalt modern.',
        category: 'Fotografi',
        date: '2026-10-14',
        coverImage: './media/project-noir-pavilion.jpg',
        images: [
          {
            id: 'img-1a',
            url: './media/project-noir-pavilion.jpg',
            caption: 'Fasad utama paviliun dengan pantulan simetris di atas kolam.',
          },
          {
            id: 'img-1b',
            url: './media/project-kinetic-atrium.jpg',
            caption: 'Studi pencahayaan atrium interior dengan berkas cahaya alami.',
          },
        ],
        client: 'Eksplorasi Mandiri',
        sortOrder: 0,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'proj-aura-spatial',
        title: 'Aura Spatial Hardware & Interface',
        description:
          'Perancangan desain produk dan antarmuka kontroler audio spasial dengan dial presisi bercahaya biru elektrik.',
        category: 'Desain',
        date: '2026-08-22',
        coverImage: './media/project-aura-spatial.jpg',
        images: [
          {
            id: 'img-2a',
            url: './media/project-aura-spatial.jpg',
            caption: 'Konsep perangkat keras dengan pencahayaan studio minimal.',
          },
        ],
        client: 'Studio Konsep',
        sortOrder: 1,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'proj-silver-drape',
        title: 'Chiaroscuro Metallic Editorial',
        description:
          'Seri fotografi editorial yang mengeksplorasi kontras tekstur kain metalik perak dengan pencahayaan studio terarah.',
        category: 'Fotografi',
        date: '2026-06-05',
        coverImage: './media/project-silver-drape.jpg',
        images: [
          {
            id: 'img-3a',
            url: './media/project-silver-drape.jpg',
            caption: 'Siluet pencahayaan studio satu arah.',
          },
        ],
        client: 'Editorial Visual',
        sortOrder: 2,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'proj-aurora-identity',
        title: 'Aurora Web & Brand System',
        description:
          'Pengembangan website interaktif dan sistem identitas visual modern dengan tipografi geometris bersih.',
        category: 'Web Developer',
        date: '2026-04-18',
        coverImage: './media/project-aurora-brand.jpg',
        images: [
          {
            id: 'img-4a',
            url: './media/project-aurora-brand.jpg',
            caption: 'Tampilan sistem identitas digital modern.',
          },
        ],
        client: 'Brand Collective',
        sortOrder: 3,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'proj-kinetic-atrium',
        title: 'Kinetic Light — Architectural Capture',
        description:
          'Dokumentasi fotografi cahaya volumetrik di dalam ruang atrium monumental dengan komposisi simetris.',
        category: 'Fotografi',
        date: '2026-02-11',
        coverImage: './media/project-kinetic-atrium.jpg',
        images: [
          {
            id: 'img-5a',
            url: './media/project-kinetic-atrium.jpg',
            caption: 'Komposisi cahaya vertikal di dalam atrium.',
          },
          {
            id: 'img-5b',
            url: './media/project-noir-pavilion.jpg',
            caption: 'Eksterior lokasi pengambilan gambar saat senja.',
          },
        ],
        client: 'Eksplorasi Visual',
        sortOrder: 4,
        createdAt: now,
        updatedAt: now,
      },
    ],
    messages: [],
    passHash: null,
    dirty: false,
  };
}

function readStaticStore(remoteData?: PortfolioPublicData | null): StaticStoreSchema {
  try {
    const raw = window.localStorage.getItem(STATIC_STORE_KEY);
    const defaults = createStaticDefaultStore();

    if (!raw) {
      if (remoteData) {
        return {
          ...defaults,
          ...remoteData,
          messages: [],
          passHash: null,
          dirty: false,
        };
      }
      return defaults;
    }

    const parsed = JSON.parse(raw) as Partial<StaticStoreSchema>;
    // For visitors (or owner with no pending unpublished local edits), prefer remote published portfolio-data.json
    if (remoteData && !parsed.dirty) {
      return {
        ...defaults,
        ...remoteData,
        messages: Array.isArray(parsed.messages) ? parsed.messages : [],
        passHash: typeof parsed.passHash === 'string' ? parsed.passHash : null,
        dirty: false,
      };
    }

    return {
      hero: { ...defaults.hero, ...parsed.hero },
      about: { ...defaults.about, ...parsed.about },
      social: { ...defaults.social, ...parsed.social },
      categories: Array.isArray(parsed.categories) ? parsed.categories : defaults.categories,
      projects: Array.isArray(parsed.projects) ? parsed.projects : defaults.projects,
      messages: Array.isArray(parsed.messages) ? parsed.messages : [],
      passHash: typeof parsed.passHash === 'string' ? parsed.passHash : null,
      dirty: Boolean(parsed.dirty),
    };
  } catch {
    return createStaticDefaultStore();
  }
}

function writeStaticStore(next: StaticStoreSchema): void {
  try {
    window.localStorage.setItem(STATIC_STORE_KEY, JSON.stringify(next));
  } catch {
    // Storage quota exceeded — keep session responsive without crashing
  }
}

function makeId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

async function hashText(text: string): Promise<string> {
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const bytes = new TextEncoder().encode(text);
    const digest = await crypto.subtle.digest('SHA-256', bytes);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return `fnv-${(h >>> 0).toString(16)}`;
}

export function getStaticPortfolio(remoteData?: PortfolioPublicData | null): PortfolioPublicData {
  const store = readStaticStore(remoteData);
  return {
    hero: store.hero,
    about: store.about,
    social: store.social,
    categories: store.categories,
    projects: [...store.projects].sort((a, b) => a.sortOrder - b.sortOrder),
  };
}

export function hasPendingStaticChanges(): boolean {
  try {
    const raw = window.localStorage.getItem(STATIC_STORE_KEY);
    if (!raw) return false;
    const parsed = JSON.parse(raw) as Partial<StaticStoreSchema>;
    return Boolean(parsed.dirty);
  } catch {
    return false;
  }
}

export function markStaticStoreSynced(published: PortfolioPublicData): void {
  const store = readStaticStore();
  writeStaticStore({
    ...store,
    ...published,
    dirty: false,
  });
}

export function saveStaticContactMessage(payload: {
  name: string;
  email: string;
  message: string;
}): { ok: boolean; id: string } {
  const store = readStaticStore();
  const id = makeId('msg');
  store.messages = [
    {
      id,
      name: payload.name.trim(),
      email: payload.email.trim(),
      message: payload.message.trim(),
      createdAt: new Date().toISOString(),
      read: false,
    },
    ...store.messages,
  ];
  writeStaticStore(store);
  return { ok: true, id };
}

export function getStaticAuthStatus(token: string | null): AuthStatusResponse {
  const store = readStaticStore();
  return {
    authenticated: Boolean(token && store.passHash && token === store.passHash),
    needsSetup: !store.passHash,
    envPasscodeConfigured: false,
  };
}

export async function setupStaticAdminPassword(password: string): Promise<{ token: string }> {
  if (password.trim().length < 6) {
    throw new Error('Kata sandi admin minimal 6 karakter.');
  }
  const store = readStaticStore();
  if (store.passHash) {
    throw new Error('Kata sandi admin sudah diatur.');
  }
  const hash = await hashText(password);
  store.passHash = hash;
  writeStaticStore(store);
  return { token: hash };
}

export async function loginStaticAdmin(password: string): Promise<{ token: string }> {
  const store = readStaticStore();
  if (!store.passHash) {
    throw new Error('Kata sandi admin belum diatur.');
  }
  const hash = await hashText(password);
  if (hash !== store.passHash) {
    throw new Error('Kata sandi admin tidak sesuai.');
  }
  return { token: hash };
}

export function getStaticAdminOverview(): { stats: AdminStats; messages: ContactMessage[] } {
  const store = readStaticStore();
  return {
    stats: {
      totalProjects: store.projects.length,
      totalPhotos: store.projects.reduce((s, p) => s + p.images.length, 0),
      totalCategories: store.categories.length,
      unreadMessages: store.messages.filter((m) => !m.read).length,
    },
    messages: store.messages,
  };
}

async function compressImageFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const src = String(reader.result || '');
      // Preserve animated GIFs directly
      if (file.type === 'image/gif') {
        resolve(src);
        return;
      }
      const img = new Image();
      img.onload = () => {
        const maxSide = 1440;
        let { width, height } = img;
        if (width > maxSide || height > maxSide) {
          if (width >= height) {
            height = Math.round((height * maxSide) / width);
            width = maxSide;
          } else {
            width = Math.round((width * maxSide) / height);
            height = maxSide;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(src);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const outType = file.type === 'image/png' ? 'image/webp' : 'image/jpeg';
        resolve(canvas.toDataURL(outType, 0.84));
      };
      img.onerror = () => resolve(src);
      img.src = src;
    };
    reader.onerror = () => reject(new Error(`Gagal membaca file ${file.name}`));
    reader.readAsDataURL(file);
  });
}

export async function readFilesAsDataUrls(
  files: File[],
  onProgress: (percent: number) => void
): Promise<{ id: string; url: string; filename: string; size: number }[]> {
  const results: { id: string; url: string; filename: string; size: number }[] = [];
  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    const url = await compressImageFile(file);
    results.push({
      id: makeId('img'),
      url,
      filename: file.name,
      size: file.size,
    });
    onProgress(Math.round(((i + 1) / files.length) * 100));
  }
  return results;
}

export function createStaticProject(payload: {
  title: string;
  description: string;
  category: string;
  date: string;
  client?: string;
  coverImage: string;
  images: ProjectImage[];
}): { project: PortfolioProject; categories: string[] } {
  const store = readStaticStore();
  if (!store.categories.some((c) => c.toLowerCase() === payload.category.toLowerCase())) {
    store.categories.push(payload.category);
  }
  const now = new Date().toISOString();
  const minSort = store.projects.reduce((min, p) => Math.min(min, p.sortOrder), 0);
  const project: PortfolioProject = {
    id: makeId('proj'),
    title: payload.title,
    description: payload.description,
    category: payload.category,
    date: payload.date || now.slice(0, 10),
    client: payload.client,
    coverImage: payload.coverImage,
    images: payload.images,
    sortOrder: minSort - 1,
    createdAt: now,
    updatedAt: now,
  };
  store.projects = [project, ...store.projects];
  store.dirty = true;
  writeStaticStore(store);
  return { project, categories: store.categories };
}

export function updateStaticProject(
  id: string,
  payload: {
    title: string;
    description: string;
    category: string;
    date: string;
    client?: string;
    coverImage: string;
    images: ProjectImage[];
  }
): { project: PortfolioProject; categories: string[] } {
  const store = readStaticStore();
  const idx = store.projects.findIndex((p) => p.id === id);
  if (idx === -1) throw new Error('Karya tidak ditemukan.');
  if (!store.categories.some((c) => c.toLowerCase() === payload.category.toLowerCase())) {
    store.categories.push(payload.category);
  }
  const updated: PortfolioProject = {
    ...store.projects[idx],
    ...payload,
    updatedAt: new Date().toISOString(),
  };
  store.projects[idx] = updated;
  store.dirty = true;
  writeStaticStore(store);
  return { project: updated, categories: store.categories };
}

export function reorderStaticProjects(orderedIds: string[]): { projects: PortfolioProject[] } {
  const store = readStaticStore();
  const orderMap = new Map<string, number>();
  orderedIds.forEach((id, i) => orderMap.set(id, i));
  store.projects = store.projects
    .map((p) => {
      const nextOrder = orderMap.get(p.id);
      return nextOrder !== undefined ? { ...p, sortOrder: nextOrder } : p;
    })
    .sort((a, b) => a.sortOrder - b.sortOrder);
  store.dirty = true;
  writeStaticStore(store);
  return { projects: store.projects };
}

export function deleteStaticProject(id: string): { ok: boolean } {
  const store = readStaticStore();
  store.projects = store.projects.filter((p) => p.id !== id);
  store.dirty = true;
  writeStaticStore(store);
  return { ok: true };
}

export function addStaticCategory(name: string): { categories: string[] } {
  const store = readStaticStore();
  if (!store.categories.some((c) => c.toLowerCase() === name.toLowerCase())) {
    store.categories.push(name);
    store.dirty = true;
    writeStaticStore(store);
  }
  return { categories: store.categories };
}

export function removeStaticCategory(name: string): { categories: string[] } {
  const store = readStaticStore();
  store.categories = store.categories.filter((c) => c.toLowerCase() !== name.toLowerCase());
  store.dirty = true;
  writeStaticStore(store);
  return { categories: store.categories };
}

export function updateStaticHero(hero: HeroContent): { hero: HeroContent } {
  const store = readStaticStore();
  store.hero = hero;
  store.dirty = true;
  writeStaticStore(store);
  return { hero: store.hero };
}

export function updateStaticAbout(about: AboutContent): { about: AboutContent } {
  const store = readStaticStore();
  store.about = about;
  store.dirty = true;
  writeStaticStore(store);
  return { about: store.about };
}

export function updateStaticSocial(social: SocialLinks): { social: SocialLinks } {
  const store = readStaticStore();
  store.social = social;
  store.dirty = true;
  writeStaticStore(store);
  return { social: store.social };
}

export function markStaticMessageRead(id: string): void {
  const store = readStaticStore();
  store.messages = store.messages.map((m) => (m.id === id ? { ...m, read: true } : m));
  writeStaticStore(store);
}

export function deleteStaticMessage(id: string): void {
  const store = readStaticStore();
  store.messages = store.messages.filter((m) => m.id !== id);
  writeStaticStore(store);
}
