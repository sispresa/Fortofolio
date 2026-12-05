import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import express from 'express';
import multer from 'multer';
import {
  authenticateAdmin,
  claimInitialAdminPassword,
  extractBearerToken,
  getAuthStatus,
  requireAdmin,
  revokeToken,
} from './server/auth.ts';
import {
  UPLOADS_DIR,
  deleteUploadedFileIfUnused,
  getPublicData,
  isSafeExternalHref,
  isSafeMediaUrl,
  readStore,
  writeStore,
} from './server/store.ts';
import type { PortfolioProject, ProjectImage } from './src/types/portfolio.ts';

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: '2mb' }));

// Ensure uploads directory exists and serve uploaded media safely
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}
app.use(
  '/uploads',
  express.static(UPLOADS_DIR, {
    setHeaders: (res) => {
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    },
  })
);

const ALLOWED_MIME_TO_EXT: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/jpg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/gif': '.gif',
  'image/avif': '.avif',
};

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, UPLOADS_DIR);
  },
  filename: (_req, file, cb) => {
    const ext = ALLOWED_MIME_TO_EXT[file.mimetype] || '.jpg';
    cb(null, `${crypto.randomUUID()}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10 MB per image
    files: 20,
  },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_MIME_TO_EXT[file.mimetype]) {
      cb(new Error('Format file tidak didukung. Gunakan JPG, PNG, WebP, GIF, atau AVIF.'));
      return;
    }
    cb(null, true);
  },
});

// ========================
// AUTH ROUTES
// ========================

app.get('/api/auth/status', (req, res) => {
  res.json(getAuthStatus(req));
});

app.post('/api/auth/setup', (req, res) => {
  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  const result = claimInitialAdminPassword(password);
  if (!result.ok) {
    res.status(400).json({ error: result.error });
    return;
  }
  res.json({ token: result.token });
});

app.post('/api/auth/login', (req, res) => {
  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  const result = authenticateAdmin(password);
  if (!result.ok) {
    res.status(401).json({ error: result.error });
    return;
  }
  res.json({ token: result.token });
});

app.post('/api/auth/logout', (req, res) => {
  const token = extractBearerToken(req);
  if (token) {
    revokeToken(token);
  }
  res.json({ ok: true });
});

// ========================
// PUBLIC PORTFOLIO ROUTES
// ========================

app.get('/api/portfolio', (req, res) => {
  const store = readStore();
  const data = getPublicData(store);

  const category = typeof req.query.category === 'string' ? req.query.category.trim() : '';
  const q = typeof req.query.q === 'string' ? req.query.q.trim().toLowerCase() : '';
  const page = Number(req.query.page);
  const limit = Number(req.query.limit);

  if (!category && !q && (!Number.isFinite(page) || !Number.isFinite(limit))) {
    res.json(data);
    return;
  }

  let filtered = data.projects;
  if (category && category !== 'All' && category !== 'Semua') {
    filtered = filtered.filter(
      (p) => p.category.toLowerCase() === category.toLowerCase()
    );
  }
  if (q) {
    filtered = filtered.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
    );
  }

  const total = filtered.length;
  if (Number.isFinite(page) && Number.isFinite(limit) && page > 0 && limit > 0) {
    const start = (page - 1) * limit;
    filtered = filtered.slice(start, start + limit);
  }

  res.json({
    ...data,
    projects: filtered,
    totalProjects: total,
  });
});

app.post('/api/contact', (req, res) => {
  const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
  const email = typeof req.body?.email === 'string' ? req.body.email.trim() : '';
  const message = typeof req.body?.message === 'string' ? req.body.message.trim() : '';

  if (name.length < 2 || name.length > 100) {
    res.status(400).json({ error: 'Nama harus antara 2 hingga 100 karakter.' });
    return;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 160) {
    res.status(400).json({ error: 'Format email tidak valid.' });
    return;
  }
  if (message.length < 5 || message.length > 3000) {
    res.status(400).json({ error: 'Pesan harus antara 5 hingga 3000 karakter.' });
    return;
  }

  const store = readStore();
  const nextMessage = {
    id: `msg-${crypto.randomUUID()}`,
    name,
    email,
    message,
    createdAt: new Date().toISOString(),
    read: false,
  };
  store.messages = [nextMessage, ...store.messages];
  writeStore(store);

  res.status(201).json({ ok: true, id: nextMessage.id });
});

// ========================
// PROTECTED ADMIN ROUTES
// ========================

app.get('/api/admin/overview', requireAdmin, (_req, res) => {
  const store = readStore();
  const totalPhotos = store.projects.reduce((sum, p) => sum + p.images.length, 0);
  const unreadMessages = store.messages.filter((m) => !m.read).length;

  res.json({
    stats: {
      totalProjects: store.projects.length,
      totalPhotos,
      totalCategories: store.categories.length,
      unreadMessages,
    },
    messages: store.messages,
  });
});

app.post('/api/upload', requireAdmin, (req, res) => {
  const uploader = upload.array('files', 20);
  uploader(req, res, (err) => {
    if (err) {
      if (err instanceof multer.MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
          res.status(400).json({ error: 'Ukuran file maksimal 10 MB per foto.' });
          return;
        }
        res.status(400).json({ error: `Gagal mengunggah file: ${err.message}` });
        return;
      }
      res.status(400).json({ error: err.message || 'File tidak valid.' });
      return;
    }

    const files = (req.files as Express.Multer.File[]) || [];
    if (!files.length) {
      res.status(400).json({ error: 'Tidak ada file gambar yang dikirim.' });
      return;
    }

    const uploaded = files.map((file) => ({
      id: `img-${crypto.randomUUID()}`,
      url: `/uploads/${file.filename}`,
      filename: file.originalname,
      size: file.size,
    }));

    res.status(201).json({ files: uploaded });
  });
});

app.post('/api/projects', requireAdmin, (req, res) => {
  const title = typeof req.body?.title === 'string' ? req.body.title.trim() : '';
  const description = typeof req.body?.description === 'string' ? req.body.description.trim() : '';
  const category = typeof req.body?.category === 'string' ? req.body.category.trim() : '';
  const date = typeof req.body?.date === 'string' ? req.body.date.trim() : '';
  const client = typeof req.body?.client === 'string' ? req.body.client.trim() : '';
  const rawImages: unknown[] = Array.isArray(req.body?.images) ? req.body.images : [];

  if (title.length < 2 || title.length > 160) {
    res.status(400).json({ error: 'Judul karya wajib diisi (2–160 karakter).' });
    return;
  }
  if (description.length < 5 || description.length > 4000) {
    res.status(400).json({ error: 'Deskripsi karya wajib diisi (5–4000 karakter).' });
    return;
  }
  if (!category || category.length > 60) {
    res.status(400).json({ error: 'Kategori karya wajib dipilih atau diisi.' });
    return;
  }

  const images: ProjectImage[] = rawImages
    .filter((img: unknown): img is { id?: string; url: string; caption?: string } => {
      return Boolean(
        img &&
          typeof img === 'object' &&
          'url' in img &&
          typeof (img as { url: unknown }).url === 'string' &&
          isSafeMediaUrl((img as { url: string }).url)
      );
    })
    .map((img: { id?: string; url: string; caption?: string }) => ({
      id: typeof img.id === 'string' && img.id ? img.id : `img-${crypto.randomUUID()}`,
      url: img.url.trim(),
      caption: typeof img.caption === 'string' ? img.caption.trim().slice(0, 300) : '',
    }));

  if (images.length === 0) {
    res.status(400).json({ error: 'Minimal unggah 1 foto untuk karya ini.' });
    return;
  }

  const requestedCover =
    typeof req.body?.coverImage === 'string' && isSafeMediaUrl(req.body.coverImage)
      ? req.body.coverImage.trim()
      : images[0].url;

  const store = readStore();
  if (!store.categories.some((c) => c.toLowerCase() === category.toLowerCase())) {
    store.categories.push(category);
  }

  const minSort = store.projects.reduce((min, p) => Math.min(min, p.sortOrder), 0);
  const now = new Date().toISOString();
  const project: PortfolioProject = {
    id: `proj-${crypto.randomUUID()}`,
    title,
    description,
    category,
    date: date || now.slice(0, 10),
    coverImage: requestedCover,
    images,
    client: client || undefined,
    sortOrder: minSort - 1,
    createdAt: now,
    updatedAt: now,
  };

  store.projects = [project, ...store.projects];
  writeStore(store);

  res.status(201).json({ project, categories: store.categories });
});

app.put('/api/projects/:id', requireAdmin, (req, res) => {
  const { id } = req.params;
  const store = readStore();
  const idx = store.projects.findIndex((p) => p.id === id);
  if (idx === -1) {
    res.status(404).json({ error: 'Karya tidak ditemukan.' });
    return;
  }

  const existing = store.projects[idx];
  const title = typeof req.body?.title === 'string' ? req.body.title.trim() : existing.title;
  const description =
    typeof req.body?.description === 'string' ? req.body.description.trim() : existing.description;
  const category =
    typeof req.body?.category === 'string' ? req.body.category.trim() : existing.category;
  const date = typeof req.body?.date === 'string' ? req.body.date.trim() : existing.date;
  const client = typeof req.body?.client === 'string' ? req.body.client.trim() : existing.client;

  if (title.length < 2 || title.length > 160) {
    res.status(400).json({ error: 'Judul karya tidak valid.' });
    return;
  }
  if (description.length < 5 || description.length > 4000) {
    res.status(400).json({ error: 'Deskripsi karya tidak valid.' });
    return;
  }

  let images = existing.images;
  if (Array.isArray(req.body?.images)) {
    const validated: ProjectImage[] = req.body.images
      .filter((img: unknown): img is { id?: string; url: string; caption?: string } => {
        return Boolean(
          img &&
            typeof img === 'object' &&
            'url' in img &&
            typeof (img as { url: unknown }).url === 'string' &&
            isSafeMediaUrl((img as { url: string }).url)
        );
      })
      .map((img: { id?: string; url: string; caption?: string }) => ({
        id: typeof img.id === 'string' && img.id ? img.id : `img-${crypto.randomUUID()}`,
        url: img.url.trim(),
        caption: typeof img.caption === 'string' ? img.caption.trim().slice(0, 300) : '',
      }));

    if (validated.length === 0) {
      res.status(400).json({ error: 'Karya harus memiliki minimal 1 foto.' });
      return;
    }
    images = validated;
  }

  const coverImage =
    typeof req.body?.coverImage === 'string' && isSafeMediaUrl(req.body.coverImage)
      ? req.body.coverImage.trim()
      : images[0].url;

  if (category && !store.categories.some((c) => c.toLowerCase() === category.toLowerCase())) {
    store.categories.push(category);
  }

  const removedUrls = existing.images
    .map((img) => img.url)
    .filter((url) => !images.some((next) => next.url === url));

  const updated: PortfolioProject = {
    ...existing,
    title,
    description,
    category,
    date,
    client: client || undefined,
    coverImage,
    images,
    updatedAt: new Date().toISOString(),
  };

  store.projects[idx] = updated;
  writeStore(store);

  removedUrls.forEach((url) => deleteUploadedFileIfUnused(url, store));

  res.json({ project: updated, categories: store.categories });
});

app.patch('/api/projects/reorder', requireAdmin, (req, res) => {
  const orderedIds = Array.isArray(req.body?.orderedIds) ? req.body.orderedIds : null;
  if (!orderedIds || !orderedIds.every((id: unknown) => typeof id === 'string')) {
    res.status(400).json({ error: 'Data urutan karya tidak valid.' });
    return;
  }

  const store = readStore();
  const orderMap = new Map<string, number>();
  orderedIds.forEach((id: string, index: number) => {
    orderMap.set(id, index);
  });

  store.projects = store.projects.map((p) => {
    const newOrder = orderMap.get(p.id);
    return newOrder !== undefined ? { ...p, sortOrder: newOrder } : p;
  });
  store.projects.sort((a, b) => a.sortOrder - b.sortOrder);
  writeStore(store);

  res.json({ projects: store.projects });
});

app.delete('/api/projects/:id', requireAdmin, (req, res) => {
  const { id } = req.params;
  const store = readStore();
  const target = store.projects.find((p) => p.id === id);
  if (!target) {
    res.status(404).json({ error: 'Karya tidak ditemukan.' });
    return;
  }

  const candidateUrls = [target.coverImage, ...target.images.map((i) => i.url)];
  store.projects = store.projects.filter((p) => p.id !== id);
  writeStore(store);

  candidateUrls.forEach((url) => deleteUploadedFileIfUnused(url, store));
  res.json({ ok: true });
});

app.post('/api/categories', requireAdmin, (req, res) => {
  const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
  if (name.length < 2 || name.length > 40) {
    res.status(400).json({ error: 'Nama kategori harus antara 2 hingga 40 karakter.' });
    return;
  }

  const store = readStore();
  if (!store.categories.some((c) => c.toLowerCase() === name.toLowerCase())) {
    store.categories.push(name);
    writeStore(store);
  }
  res.status(201).json({ categories: store.categories });
});

app.delete('/api/categories/:name', requireAdmin, (req, res) => {
  const name = decodeURIComponent(req.params.name).trim();
  const store = readStore();
  store.categories = store.categories.filter((c) => c.toLowerCase() !== name.toLowerCase());
  writeStore(store);
  res.json({ categories: store.categories });
});

app.put('/api/profile/hero', requireAdmin, (req, res) => {
  const store = readStore();
  const body = req.body || {};
  const prevAvatar = store.hero.avatarUrl;
  const prevHoverAvatar = store.hero.hoverAvatarUrl || '';

  const avatarUrl =
    typeof body.avatarUrl === 'string' && isSafeMediaUrl(body.avatarUrl)
      ? body.avatarUrl.trim()
      : store.hero.avatarUrl;

  let hoverAvatarUrl = store.hero.hoverAvatarUrl || '';
  if (typeof body.hoverAvatarUrl === 'string') {
    const trimmedHover = body.hoverAvatarUrl.trim();
    if (trimmedHover === '') {
      hoverAvatarUrl = '';
    } else if (isSafeMediaUrl(trimmedHover)) {
      hoverAvatarUrl = trimmedHover;
    }
  }

  const rotatingRoles = Array.isArray(body.rotatingRoles)
    ? body.rotatingRoles
        .filter((r: unknown): r is string => typeof r === 'string' && r.trim().length > 0)
        .map((r: string) => r.trim().slice(0, 60))
    : store.hero.rotatingRoles;

  store.hero = {
    brandName:
      typeof body.brandName === 'string' && body.brandName.trim()
        ? body.brandName.trim().slice(0, 60)
        : store.hero.brandName,
    ownerName:
      typeof body.ownerName === 'string' && body.ownerName.trim()
        ? body.ownerName.trim().slice(0, 80)
        : store.hero.ownerName,
    profession:
      typeof body.profession === 'string' && body.profession.trim()
        ? body.profession.trim().slice(0, 100)
        : store.hero.profession,
    rotatingRoles: rotatingRoles.length ? rotatingRoles : store.hero.rotatingRoles,
    shortBio:
      typeof body.shortBio === 'string' && body.shortBio.trim()
        ? body.shortBio.trim().slice(0, 500)
        : store.hero.shortBio,
    welcomeMessage:
      typeof body.welcomeMessage === 'string'
        ? body.welcomeMessage.trim().slice(0, 120)
        : store.hero.welcomeMessage,
    avatarUrl,
    hoverAvatarUrl,
    primaryCtaLabel:
      typeof body.primaryCtaLabel === 'string' && body.primaryCtaLabel.trim()
        ? body.primaryCtaLabel.trim().slice(0, 40)
        : store.hero.primaryCtaLabel,
    secondaryCtaLabel:
      typeof body.secondaryCtaLabel === 'string' && body.secondaryCtaLabel.trim()
        ? body.secondaryCtaLabel.trim().slice(0, 40)
        : store.hero.secondaryCtaLabel,
    availabilityText:
      typeof body.availabilityText === 'string'
        ? body.availabilityText.trim().slice(0, 100)
        : store.hero.availabilityText,
  };

  writeStore(store);
  if (prevAvatar !== avatarUrl) {
    deleteUploadedFileIfUnused(prevAvatar, store);
  }
  if (prevHoverAvatar && prevHoverAvatar !== hoverAvatarUrl) {
    deleteUploadedFileIfUnused(prevHoverAvatar, store);
  }
  res.json({ hero: store.hero });
});

app.put('/api/profile/about', requireAdmin, (req, res) => {
  const store = readStore();
  const body = req.body || {};
  const prevImg = store.about.profileImageUrl;

  const profileImageUrl =
    typeof body.profileImageUrl === 'string' && isSafeMediaUrl(body.profileImageUrl)
      ? body.profileImageUrl.trim()
      : store.about.profileImageUrl;

  const skills = Array.isArray(body.skills)
    ? body.skills
        .filter((s: unknown): s is string => typeof s === 'string' && s.trim().length > 0)
        .map((s: string) => s.trim().slice(0, 60))
    : store.about.skills;

  const hobbies = Array.isArray(body.hobbies)
    ? body.hobbies
        .filter((h: unknown): h is string => typeof h === 'string' && h.trim().length > 0)
        .map((h: string) => h.trim().slice(0, 80))
    : store.about.hobbies;

  const experiences = Array.isArray(body.experiences)
    ? body.experiences
        .filter(
          (e: unknown): e is { id?: string; role: string; company: string; period: string; description: string } =>
            Boolean(e && typeof e === 'object' && 'role' in e && 'company' in e)
        )
        .map((e: { id?: string; role: string; company: string; period?: string; description?: string }) => ({
          id: typeof e.id === 'string' && e.id ? e.id : `exp-${crypto.randomUUID()}`,
          role: String(e.role).trim().slice(0, 100),
          company: String(e.company).trim().slice(0, 100),
          period: String(e.period || '').trim().slice(0, 60),
          description: String(e.description || '').trim().slice(0, 500),
        }))
    : store.about.experiences;

  const organizations = Array.isArray(body.organizations)
    ? body.organizations
        .filter(
          (o: unknown): o is { id?: string; role: string; organization: string; period: string; description: string } =>
            Boolean(o && typeof o === 'object' && 'role' in o && 'organization' in o)
        )
        .map((o: { id?: string; role: string; organization: string; period?: string; description?: string }) => ({
          id: typeof o.id === 'string' && o.id ? o.id : `org-${crypto.randomUUID()}`,
          role: String(o.role).trim().slice(0, 100),
          organization: String(o.organization).trim().slice(0, 120),
          period: String(o.period || '').trim().slice(0, 60),
          description: String(o.description || '').trim().slice(0, 500),
        }))
    : store.about.organizations;

  const education = Array.isArray(body.education)
    ? body.education
        .filter(
          (ed: unknown): ed is { id?: string; degree: string; institution: string; period: string } =>
            Boolean(ed && typeof ed === 'object' && 'degree' in ed && 'institution' in ed)
        )
        .map((ed: { id?: string; degree: string; institution: string; period?: string }) => ({
          id: typeof ed.id === 'string' && ed.id ? ed.id : `edu-${crypto.randomUUID()}`,
          degree: String(ed.degree).trim().slice(0, 120),
          institution: String(ed.institution).trim().slice(0, 120),
          period: String(ed.period || '').trim().slice(0, 60),
        }))
    : store.about.education;

  store.about = {
    fullName:
      typeof body.fullName === 'string' && body.fullName.trim()
        ? body.fullName.trim().slice(0, 100)
        : store.about.fullName,
    headline:
      typeof body.headline === 'string' && body.headline.trim()
        ? body.headline.trim().slice(0, 220)
        : store.about.headline,
    bio:
      typeof body.bio === 'string' && body.bio.trim()
        ? body.bio.trim().slice(0, 2000)
        : store.about.bio,
    profileImageUrl,
    location:
      typeof body.location === 'string'
        ? body.location.trim().slice(0, 100)
        : store.about.location,
    skills,
    hobbies,
    experiences,
    organizations,
    education,
  };

  writeStore(store);
  if (prevImg !== profileImageUrl) {
    deleteUploadedFileIfUnused(prevImg, store);
  }
  res.json({ about: store.about });
});

app.put('/api/profile/social', requireAdmin, (req, res) => {
  const store = readStore();
  const body = req.body || {};

  const fields = ['email', 'whatsapp', 'instagram', 'github', 'linkedin', 'behance'] as const;
  for (const field of fields) {
    if (typeof body[field] === 'string' && field !== 'email' && !isSafeExternalHref(body[field])) {
      res.status(400).json({ error: `URL ${field} harus diawali https:// atau http://.` });
      return;
    }
  }

  store.social = {
    email: typeof body.email === 'string' ? body.email.trim().slice(0, 160) : store.social.email,
    whatsapp:
      typeof body.whatsapp === 'string' ? body.whatsapp.trim().slice(0, 240) : store.social.whatsapp,
    instagram:
      typeof body.instagram === 'string' ? body.instagram.trim().slice(0, 240) : store.social.instagram,
    github: typeof body.github === 'string' ? body.github.trim().slice(0, 240) : store.social.github,
    linkedin:
      typeof body.linkedin === 'string' ? body.linkedin.trim().slice(0, 240) : store.social.linkedin,
    behance:
      typeof body.behance === 'string' ? body.behance.trim().slice(0, 240) : store.social.behance,
  };

  writeStore(store);
  res.json({ social: store.social });
});

app.patch('/api/messages/:id/read', requireAdmin, (req, res) => {
  const store = readStore();
  const msg = store.messages.find((m) => m.id === req.params.id);
  if (!msg) {
    res.status(404).json({ error: 'Pesan tidak ditemukan.' });
    return;
  }
  msg.read = true;
  writeStore(store);
  res.json({ ok: true });
});

app.delete('/api/messages/:id', requireAdmin, (req, res) => {
  const store = readStore();
  store.messages = store.messages.filter((m) => m.id !== req.params.id);
  writeStore(store);
  res.json({ ok: true });
});

// ========================
// VITE / STATIC SERVING
// ========================

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';
  const distDir = path.resolve(process.cwd(), 'dist');

  if (isProd && fs.existsSync(distDir)) {
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Fatal server startup error:', err);
  process.exit(1);
});
