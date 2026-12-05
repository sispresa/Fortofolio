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
import {
  addStaticCategory,
  createStaticProject,
  deleteStaticMessage,
  deleteStaticProject,
  getStaticAdminOverview,
  getStaticAuthStatus,
  getStaticPortfolio,
  loginStaticAdmin,
  markStaticMessageRead,
  readFilesAsDataUrls,
  removeStaticCategory,
  reorderStaticProjects,
  saveStaticContactMessage,
  setupStaticAdminPassword,
  updateStaticAbout,
  updateStaticHero,
  updateStaticProject,
  updateStaticSocial,
} from './staticFallback';

export interface UploadedFileItem {
  id: string;
  url: string;
  filename: string;
  size: number;
}

const MAX_FILE_SIZE = 10 * 1024 * 1024;
const ALLOWED_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/avif',
]);

// Tracks whether Express backend (/api/*) is reachable; falls back cleanly on static hosts (GitHub Pages/Netlify/Vercel)
let backendAvailable: boolean | null = null;

export function validateImageFiles(files: File[]): string | null {
  if (!files.length) return 'Pilih minimal 1 file gambar.';
  for (const file of files) {
    if (!ALLOWED_TYPES.has(file.type)) {
      return `Format "${file.name}" tidak didukung. Gunakan JPG, PNG, WebP, GIF, atau AVIF.`;
    }
    if (file.size > MAX_FILE_SIZE) {
      return `Ukuran "${file.name}" melebihi batas 10 MB.`;
    }
  }
  return null;
}

async function parseJson<T>(res: Response): Promise<T> {
  const contentType = res.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    throw new Error('NON_JSON_RESPONSE');
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const message =
      typeof (data as { error?: unknown }).error === 'string'
        ? (data as { error: string }).error
        : `Permintaan gagal (${res.status})`;
    throw new Error(message);
  }
  return data as T;
}

async function fetchPublishedJson(): Promise<PortfolioPublicData | null> {
  try {
    const res = await fetch(`./portfolio-data.json?t=${Date.now()}`, { cache: 'no-store' });
    if (!res.ok) return null;
    const ct = res.headers.get('content-type') || '';
    if (!ct.includes('application/json')) return null;
    return (await res.json()) as PortfolioPublicData;
  } catch {
    return null;
  }
}

export async function fetchPortfolio(): Promise<PortfolioPublicData> {
  if (backendAvailable === false) {
    const remote = await fetchPublishedJson();
    return getStaticPortfolio(remote);
  }
  try {
    const res = await fetch('/api/portfolio');
    const data = await parseJson<PortfolioPublicData>(res);
    backendAvailable = true;
    return data;
  } catch {
    backendAvailable = false;
    const remote = await fetchPublishedJson();
    return getStaticPortfolio(remote);
  }
}

export async function sendContactMessage(payload: {
  name: string;
  email: string;
  message: string;
}): Promise<{ ok: boolean; id: string }> {
  if (backendAvailable === false) {
    return saveStaticContactMessage(payload);
  }
  try {
    const res = await fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    return await parseJson<{ ok: boolean; id: string }>(res);
  } catch {
    backendAvailable = false;
    return saveStaticContactMessage(payload);
  }
}

export async function fetchAuthStatus(token: string | null): Promise<AuthStatusResponse> {
  if (backendAvailable === false) {
    return getStaticAuthStatus(token);
  }
  const headers: Record<string, string> = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch('/api/auth/status', { headers });
  return parseJson<AuthStatusResponse>(res);
}

export async function setupAdminPassword(password: string): Promise<{ token: string }> {
  if (backendAvailable === false) {
    return setupStaticAdminPassword(password);
  }
  const res = await fetch('/api/auth/setup', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password }),
  });
  return parseJson<{ token: string }>(res);
}

export async function loginAdmin(password: string): Promise<{ token: string }> {
  if (backendAvailable === false) {
    return loginStaticAdmin(password);
  }
  const res = await fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password }),
  });
  return parseJson<{ token: string }>(res);
}

export async function logoutAdmin(token: string | null): Promise<void> {
  if (!token || backendAvailable === false) return;
  await fetch('/api/auth/logout', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
  }).catch(() => {});
}

export async function fetchAdminOverview(token: string): Promise<{
  stats: AdminStats;
  messages: ContactMessage[];
}> {
  if (backendAvailable === false) {
    return getStaticAdminOverview();
  }
  const res = await fetch('/api/admin/overview', {
    headers: { Authorization: `Bearer ${token}` },
  });
  return parseJson<{ stats: AdminStats; messages: ContactMessage[] }>(res);
}

export function uploadImagesWithProgress(
  files: File[],
  token: string,
  onProgress: (percent: number) => void
): Promise<UploadedFileItem[]> {
  const validationError = validateImageFiles(files);
  if (validationError) {
    return Promise.reject(new Error(validationError));
  }

  if (backendAvailable === false) {
    return readFilesAsDataUrls(files, onProgress);
  }

  return new Promise((resolve, reject) => {
    const formData = new FormData();
    files.forEach((file) => {
      formData.append('files', file);
    });

    const xhr = new XMLHttpRequest();
    xhr.open('POST', '/api/upload', true);
    xhr.setRequestHeader('Authorization', `Bearer ${token}`);

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) {
        const percent = Math.round((event.loaded / event.total) * 100);
        onProgress(percent);
      }
    };

    xhr.onload = () => {
      try {
        const parsed = JSON.parse(xhr.responseText || '{}') as {
          files?: UploadedFileItem[];
          error?: string;
        };
        if (xhr.status >= 200 && xhr.status < 300 && Array.isArray(parsed.files)) {
          onProgress(100);
          resolve(parsed.files);
        } else {
          reject(new Error(parsed.error || 'Gagal mengunggah gambar.'));
        }
      } catch {
        reject(new Error('Respon server tidak valid saat mengunggah gambar.'));
      }
    };

    xhr.onerror = () => {
      reject(new Error('Koneksi terputus saat mengunggah gambar.'));
    };

    xhr.send(formData);
  });
}

export async function createProject(
  token: string,
  payload: {
    title: string;
    description: string;
    category: string;
    date: string;
    client?: string;
    coverImage: string;
    images: ProjectImage[];
  }
): Promise<{ project: PortfolioProject; categories: string[] }> {
  if (backendAvailable === false) {
    return createStaticProject(payload);
  }
  const res = await fetch('/api/projects', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
  return parseJson<{ project: PortfolioProject; categories: string[] }>(res);
}

export async function updateProject(
  token: string,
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
): Promise<{ project: PortfolioProject; categories: string[] }> {
  if (backendAvailable === false) {
    return updateStaticProject(id, payload);
  }
  const res = await fetch(`/api/projects/${encodeURIComponent(id)}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
  return parseJson<{ project: PortfolioProject; categories: string[] }>(res);
}

export async function reorderProjects(
  token: string,
  orderedIds: string[]
): Promise<{ projects: PortfolioProject[] }> {
  if (backendAvailable === false) {
    return reorderStaticProjects(orderedIds);
  }
  const res = await fetch('/api/projects/reorder', {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ orderedIds }),
  });
  return parseJson<{ projects: PortfolioProject[] }>(res);
}

export async function deleteProject(token: string, id: string): Promise<{ ok: boolean }> {
  if (backendAvailable === false) {
    return deleteStaticProject(id);
  }
  const res = await fetch(`/api/projects/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });
  return parseJson<{ ok: boolean }>(res);
}

export async function addCategory(
  token: string,
  name: string
): Promise<{ categories: string[] }> {
  if (backendAvailable === false) {
    return addStaticCategory(name);
  }
  const res = await fetch('/api/categories', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ name }),
  });
  return parseJson<{ categories: string[] }>(res);
}

export async function removeCategory(
  token: string,
  name: string
): Promise<{ categories: string[] }> {
  if (backendAvailable === false) {
    return removeStaticCategory(name);
  }
  const res = await fetch(`/api/categories/${encodeURIComponent(name)}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });
  return parseJson<{ categories: string[] }>(res);
}

export async function updateHeroProfile(
  token: string,
  hero: HeroContent
): Promise<{ hero: HeroContent }> {
  if (backendAvailable === false) {
    return updateStaticHero(hero);
  }
  const res = await fetch('/api/profile/hero', {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(hero),
  });
  return parseJson<{ hero: HeroContent }>(res);
}

export async function updateAboutProfile(
  token: string,
  about: AboutContent
): Promise<{ about: AboutContent }> {
  if (backendAvailable === false) {
    return updateStaticAbout(about);
  }
  const res = await fetch('/api/profile/about', {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(about),
  });
  return parseJson<{ about: AboutContent }>(res);
}

export async function updateSocialProfile(
  token: string,
  social: SocialLinks
): Promise<{ social: SocialLinks }> {
  if (backendAvailable === false) {
    return updateStaticSocial(social);
  }
  const res = await fetch('/api/profile/social', {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(social),
  });
  return parseJson<{ social: SocialLinks }>(res);
}

export async function markMessageRead(token: string, id: string): Promise<void> {
  if (backendAvailable === false) {
    markStaticMessageRead(id);
    return;
  }
  const res = await fetch(`/api/messages/${encodeURIComponent(id)}/read`, {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${token}` },
  });
  await parseJson<{ ok: boolean }>(res);
}

export async function deleteMessage(token: string, id: string): Promise<void> {
  if (backendAvailable === false) {
    deleteStaticMessage(id);
    return;
  }
  const res = await fetch(`/api/messages/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });
  await parseJson<{ ok: boolean }>(res);
}
