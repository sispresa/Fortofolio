import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import type {
  AboutContent,
  ContactMessage,
  HeroContent,
  PortfolioProject,
  PortfolioPublicData,
  SocialLinks,
} from '../src/types/portfolio.ts';

export interface StoreSchema {
  hero: HeroContent;
  about: AboutContent;
  social: SocialLinks;
  categories: string[];
  projects: PortfolioProject[];
  messages: ContactMessage[];
  adminCredentialHash: string | null;
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
export const UPLOADS_DIR = path.resolve(DATA_DIR, 'uploads');
const STORE_PATH = path.resolve(DATA_DIR, 'portfolio-store.json');

function ensureDirectories(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  }
}

function createInitialStore(): StoreSchema {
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
      avatarUrl: '/src/assets/images/hero_creative_portrait_1796485462845.jpg',
      hoverAvatarUrl: '',
      primaryCtaLabel: 'Lihat Karya',
      secondaryCtaLabel: 'Hubungi Saya',
      availabilityText: 'Tersedia untuk kolaborasi kreatif',
    },
    about: {
      fullName: 'M. Hairul Jesri',
      headline: 'Simpel, presisi, dan berkarakter.',
      bio: 'Saya M. Hairul Jesri, fokus pada fotografi visual, desain kreatif, dan pengembangan web modern. Mengutamakan tampilan yang rapi dan pesan yang langsung tersampaikan.',
      profileImageUrl: '/src/assets/images/hero_creative_portrait_1796485462845.jpg',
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
      github: 'https://github.com/',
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
        coverImage: '/src/assets/images/project_architecture_noir_1796485463542.jpg',
        images: [
          {
            id: 'img-1a',
            url: '/src/assets/images/project_architecture_noir_1796485463542.jpg',
            caption: 'Fasad utama paviliun dengan pantulan simetris di atas kolam.',
          },
          {
            id: 'img-1b',
            url: '/src/assets/images/project_kinetic_cinema_1796485465207.jpg',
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
        coverImage: '/src/assets/images/project_spatial_ui_1796485464629.jpg',
        images: [
          {
            id: 'img-2a',
            url: '/src/assets/images/project_spatial_ui_1796485464629.jpg',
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
        coverImage: '/src/assets/images/project_editorial_fashion_1796485464099.jpg',
        images: [
          {
            id: 'img-3a',
            url: '/src/assets/images/project_editorial_fashion_1796485464099.jpg',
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
        coverImage: '/src/assets/images/project_digital_brand_1796485464151.jpg',
        images: [
          {
            id: 'img-4a',
            url: '/src/assets/images/project_digital_brand_1796485464151.jpg',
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
        coverImage: '/src/assets/images/project_kinetic_cinema_1796485465207.jpg',
        images: [
          {
            id: 'img-5a',
            url: '/src/assets/images/project_kinetic_cinema_1796485465207.jpg',
            caption: 'Komposisi cahaya vertikal di dalam atrium.',
          },
          {
            id: 'img-5b',
            url: '/src/assets/images/project_architecture_noir_1796485463542.jpg',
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
    adminCredentialHash: null,
  };
}

let memoryStore: StoreSchema | null = null;

export function readStore(): StoreSchema {
  ensureDirectories();
  if (memoryStore) {
    return memoryStore;
  }

  if (!fs.existsSync(STORE_PATH)) {
    const initial = createInitialStore();
    writeStore(initial);
    return initial;
  }

  try {
    const raw = fs.readFileSync(STORE_PATH, 'utf8');
    const parsed = JSON.parse(raw) as StoreSchema;
    const defaults = createInitialStore();

    // Upgrade untouched initial template to strictly 3 specialties (Fotografi, Desain, Web Developer)
    const hasLegacyCategories =
      Array.isArray(parsed.categories) &&
      (parsed.categories.includes('Illustration') || parsed.categories.includes('Video'));

    const isLegacyTemplate =
      parsed.hero?.ownerName === 'Raka Pratama' ||
      (parsed.hero?.ownerName === 'M. Hairul Jesri' &&
        Array.isArray(parsed.about?.skills) &&
        parsed.about.skills.includes('Public Speaking')) ||
      hasLegacyCategories;

    if (isLegacyTemplate) {
      const categoryRemap: Record<string, string> = {
        Photography: 'Fotografi',
        Design: 'Desain',
        Website: 'Web Developer',
        Video: 'Fotografi',
        Illustration: 'Desain',
      };
      const migratedProjects = (parsed.projects || defaults.projects).map((p) => ({
        ...p,
        category: categoryRemap[p.category] || p.category,
      }));
      const upgraded: StoreSchema = {
        ...defaults,
        hero: {
          ...defaults.hero,
          avatarUrl: parsed.hero?.avatarUrl || defaults.hero.avatarUrl,
          hoverAvatarUrl: parsed.hero?.hoverAvatarUrl ?? defaults.hero.hoverAvatarUrl,
        },
        about: {
          ...defaults.about,
          profileImageUrl: parsed.about?.profileImageUrl || defaults.about.profileImageUrl,
          education: parsed.about?.education?.length ? parsed.about.education : defaults.about.education,
          organizations: parsed.about?.organizations?.length
            ? parsed.about.organizations
            : defaults.about.organizations,
          hobbies: parsed.about?.hobbies?.length ? parsed.about.hobbies : defaults.about.hobbies,
        },
        social: parsed.social || defaults.social,
        categories: defaults.categories,
        projects: migratedProjects,
        messages: parsed.messages || [],
        adminCredentialHash: parsed.adminCredentialHash ?? null,
      };
      writeStore(upgraded);
      return upgraded;
    }

    if (!Array.isArray(parsed.about?.organizations)) {
      parsed.about = {
        ...defaults.about,
        ...parsed.about,
        organizations: defaults.about.organizations,
      };
    }
    if (!Array.isArray(parsed.about?.hobbies)) {
      parsed.about = {
        ...defaults.about,
        ...parsed.about,
        hobbies: defaults.about.hobbies,
      };
    }
    if (!parsed.hero?.welcomeMessage) {
      parsed.hero = {
        ...defaults.hero,
        ...parsed.hero,
        welcomeMessage: defaults.hero.welcomeMessage,
      };
    }

    memoryStore = parsed;
    return parsed;
  } catch {
    const initial = createInitialStore();
    writeStore(initial);
    return initial;
  }
}

export function writeStore(next: StoreSchema): void {
  ensureDirectories();
  const tmpPath = `${STORE_PATH}.${crypto.randomUUID()}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(next, null, 2), 'utf8');
  fs.renameSync(tmpPath, STORE_PATH);
  memoryStore = next;
}

export function getPublicData(store: StoreSchema): PortfolioPublicData {
  const sortedProjects = [...store.projects].sort((a, b) => a.sortOrder - b.sortOrder);
  return {
    hero: store.hero,
    about: store.about,
    social: store.social,
    categories: store.categories,
    projects: sortedProjects,
  };
}

export function deleteUploadedFileIfUnused(imageUrl: string, store: StoreSchema): void {
  if (!imageUrl.startsWith('/uploads/')) return;

  const isUsedInHero =
    store.hero.avatarUrl === imageUrl || store.hero.hoverAvatarUrl === imageUrl;
  const isUsedInAbout = store.about.profileImageUrl === imageUrl;
  const isUsedInProjects = store.projects.some(
    (p) => p.coverImage === imageUrl || p.images.some((img) => img.url === imageUrl)
  );
  if (isUsedInHero || isUsedInAbout || isUsedInProjects) return;

  const filename = path.basename(imageUrl);
  const resolved = path.resolve(UPLOADS_DIR, filename);
  if (!resolved.startsWith(UPLOADS_DIR + path.sep)) return;

  try {
    if (fs.existsSync(resolved)) {
      fs.unlinkSync(resolved);
    }
  } catch (err) {
    console.error('Failed to clean up unused upload:', err);
  }
}

export function isSafeMediaUrl(url: string): boolean {
  if (typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (
    trimmed.startsWith('/uploads/') ||
    trimmed.startsWith('/src/assets/') ||
    trimmed.startsWith('./media/')
  ) {
    return !trimmed.includes('..');
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function isSafeExternalHref(url: string): boolean {
  if (typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (!trimmed) return true;
  if (trimmed.startsWith('mailto:') || trimmed.startsWith('tel:')) {
    return true;
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}
