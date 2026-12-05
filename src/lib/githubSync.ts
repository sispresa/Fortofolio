import type { PortfolioPublicData } from '../types/portfolio';

export interface GitHubPublishParams {
  owner: string;
  repo: string;
  branch: string;
  token: string;
  portfolio: PortfolioPublicData;
  onStatus?: (message: string) => void;
}

export interface GitHubPublishResult {
  commitUrl: string;
  publishedPortfolio: PortfolioPublicData;
  uploadedCount: number;
}

function parseDataUrl(dataUrl: string): { mime: string; base64: string; ext: string } | null {
  const match = /^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/.exec(dataUrl);
  if (!match) return null;
  const mime = match[1].toLowerCase();
  const base64 = match[2];
  const extMap: Record<string, string> = {
    'image/jpeg': 'jpg',
    'image/jpg': 'jpg',
    'image/png': 'png',
    'image/webp': 'webp',
    'image/gif': 'gif',
    'image/avif': 'avif',
  };
  return { mime, base64, ext: extMap[mime] || 'jpg' };
}

async function fetchLocalUploadAsBase64(url: string): Promise<{ base64: string; ext: string }> {
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Gagal membaca file gambar lokal: ${url}`);
  }
  const blob = await res.blob();
  const extMatch = /\.([a-zA-Z0-9]+)$/.exec(url.split('?')[0]);
  const ext = extMatch ? extMatch[1].toLowerCase() : 'jpg';
  const base64 = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const str = String(reader.result || '');
      const idx = str.indexOf(',');
      resolve(idx >= 0 ? str.slice(idx + 1) : '');
    };
    reader.onerror = () => reject(new Error('Gagal membaca data biner gambar.'));
    reader.readAsDataURL(blob);
  });
  return { base64, ext };
}

async function githubRequest<T>(
  url: string,
  token: string,
  options: RequestInit = {}
): Promise<T> {
  const res = await fetch(url, {
    ...options,
    headers: {
      Accept: 'application/vnd.github+json',
      Authorization: `Bearer ${token}`,
      'X-GitHub-Api-Version': '2022-11-28',
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...(options.headers || {}),
    },
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const rawMsg =
      typeof (data as { message?: unknown }).message === 'string'
        ? (data as { message: string }).message
        : `HTTP ${res.status}`;

    if (res.status === 401) {
      throw new Error('Token GitHub tidak valid atau sudah kedaluwarsa.');
    }
    if (res.status === 403) {
      throw new Error(
        'Token tidak memiliki izin menulis ke repositori. Aktifkan izin "Contents: Read and write".'
      );
    }
    if (res.status === 404) {
      throw new Error(
        'Repositori, branch, atau akses token tidak ditemukan. Periksa Username, Nama Repo, dan Branch.'
      );
    }
    throw new Error(`GitHub API gagal: ${rawMsg}`);
  }
  return data as T;
}

function encodeUtf8Base64(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const chunk = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...chunk);
  }
  return btoa(binary);
}

export async function publishPortfolioToGitHub({
  owner,
  repo,
  branch,
  token,
  portfolio,
  onStatus,
}: GitHubPublishParams): Promise<GitHubPublishResult> {
  const cleanOwner = owner.trim();
  const cleanRepo = repo.trim();
  const cleanBranch = branch.trim() || 'main';
  const cleanToken = token.trim();

  if (!cleanOwner || !cleanRepo || !cleanToken) {
    throw new Error('Username, nama repositori, dan token GitHub wajib diisi.');
  }

  const baseApi = `https://api.github.com/repos/${encodeURIComponent(cleanOwner)}/${encodeURIComponent(cleanRepo)}`;

  onStatus?.('Menghubungkan ke repositori GitHub...');
  const refData = await githubRequest<{ object: { sha: string } }>(
    `${baseApi}/git/ref/heads/${encodeURIComponent(cleanBranch)}`,
    cleanToken
  );
  const latestCommitSha = refData.object.sha;

  const commitData = await githubRequest<{ tree: { sha: string } }>(
    `${baseApi}/git/commits/${latestCommitSha}`,
    cleanToken
  );
  const baseTreeSha = commitData.tree.sha;

  // Clone portfolio so original URLs remain untouched until publish succeeds
  const nextPortfolio: PortfolioPublicData = JSON.parse(JSON.stringify(portfolio));
  const urlMap = new Map<string, string>();
  const treeEntries: {
    path: string;
    mode: '100644';
    type: 'blob';
    sha: string;
  }[] = [];

  const stageMediaUrlIfLocal = async (rawUrl: string | undefined, hintName: string): Promise<string> => {
    if (!rawUrl) return '';
    if (urlMap.has(rawUrl)) return urlMap.get(rawUrl)!;

    const isDataUrl = rawUrl.startsWith('data:image/');
    const isServerUpload = rawUrl.startsWith('/uploads/');
    if (!isDataUrl && !isServerUpload) {
      return rawUrl;
    }

    let base64 = '';
    let ext = 'jpg';
    if (isDataUrl) {
      const parsed = parseDataUrl(rawUrl);
      if (!parsed) return rawUrl;
      base64 = parsed.base64;
      ext = parsed.ext;
    } else {
      const fetched = await fetchLocalUploadAsBase64(rawUrl);
      base64 = fetched.base64;
      ext = fetched.ext;
    }

    const safeHint = hintName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 32) || 'foto';
    const stamp = Date.now().toString(36);
    const rand = Math.random().toString(36).slice(2, 6);
    const filename = `${safeHint}-${stamp}-${rand}.${ext}`;
    const publicPath = `./media/${filename}`;

    onStatus?.(`Mengunggah foto "${filename}" ke GitHub...`);
    const blobResp = await githubRequest<{ sha: string }>(`${baseApi}/git/blobs`, cleanToken, {
      method: 'POST',
      body: JSON.stringify({ content: base64, encoding: 'base64' }),
    });

    // Write image into both docs/media/ (GitHub Pages /docs) and public/media/ (Vite / GitHub Actions)
    treeEntries.push(
      { path: `docs/media/${filename}`, mode: '100644', type: 'blob', sha: blobResp.sha },
      { path: `public/media/${filename}`, mode: '100644', type: 'blob', sha: blobResp.sha }
    );

    urlMap.set(rawUrl, publicPath);
    return publicPath;
  };

  let uploadedCount = 0;
  const countBefore = () => urlMap.size;

  nextPortfolio.hero.avatarUrl = await stageMediaUrlIfLocal(
    nextPortfolio.hero.avatarUrl,
    'hero-avatar'
  );
  if (nextPortfolio.hero.hoverAvatarUrl) {
    nextPortfolio.hero.hoverAvatarUrl = await stageMediaUrlIfLocal(
      nextPortfolio.hero.hoverAvatarUrl,
      'hero-alterego'
    );
  }
  nextPortfolio.about.profileImageUrl = await stageMediaUrlIfLocal(
    nextPortfolio.about.profileImageUrl,
    'about-profile'
  );

  for (const project of nextPortfolio.projects) {
    project.coverImage = await stageMediaUrlIfLocal(project.coverImage, project.title);
    for (const img of project.images) {
      img.url = await stageMediaUrlIfLocal(img.url, project.title);
    }
  }
  uploadedCount = countBefore();

  onStatus?.('Menyimpan daftar karya & profil ke GitHub...');
  const jsonText = JSON.stringify(nextPortfolio, null, 2);
  const jsonBlob = await githubRequest<{ sha: string }>(`${baseApi}/git/blobs`, cleanToken, {
    method: 'POST',
    body: JSON.stringify({
      content: encodeUtf8Base64(jsonText),
      encoding: 'base64',
    }),
  });

  treeEntries.push(
    { path: 'docs/portfolio-data.json', mode: '100644', type: 'blob', sha: jsonBlob.sha },
    { path: 'public/portfolio-data.json', mode: '100644', type: 'blob', sha: jsonBlob.sha }
  );

  onStatus?.('Membuat commit publikasi...');
  const newTree = await githubRequest<{ sha: string }>(`${baseApi}/git/trees`, cleanToken, {
    method: 'POST',
    body: JSON.stringify({
      base_tree: baseTreeSha,
      tree: treeEntries,
    }),
  });

  const newCommit = await githubRequest<{ sha: string; html_url: string }>(
    `${baseApi}/git/commits`,
    cleanToken,
    {
      method: 'POST',
      body: JSON.stringify({
        message: `Update portofolio (${nextPortfolio.projects.length} karya, ${uploadedCount} foto baru)`,
        tree: newTree.sha,
        parents: [latestCommitSha],
      }),
    }
  );

  await githubRequest(`${baseApi}/git/refs/heads/${encodeURIComponent(cleanBranch)}`, cleanToken, {
    method: 'PATCH',
    body: JSON.stringify({
      sha: newCommit.sha,
      force: false,
    }),
  });

  onStatus?.('Publikasi selesai!');
  return {
    commitUrl: newCommit.html_url,
    publishedPortfolio: nextPortfolio,
    uploadedCount,
  };
}

export function downloadPortfolioJson(portfolio: PortfolioPublicData): void {
  const blob = new Blob([JSON.stringify(portfolio, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'portfolio-data.json';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
