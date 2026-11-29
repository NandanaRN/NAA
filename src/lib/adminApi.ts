const TOKEN_KEY = 'naa_admin_token';

export interface AdminSession {
  email: string;
  role: 'admin' | 'founder' | string;
  name: string;
}

export const getAdminToken = () => localStorage.getItem(TOKEN_KEY);

const authHeaders = (): Record<string, string> => {
  const token = getAdminToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
};

const readError = async (response: Response, fallback: string) => {
  const data = await response.json().catch(() => null);
  return data?.message || fallback;
};

export async function adminLogin(email: string, password: string) {
  let response: Response;
  try {
    response = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
  } catch {
    throw new Error(
      'Could not reach the admin API. Run the site with “npm run dev”.'
    );
  }

  if (!response.ok) {
    throw new Error(await readError(response, 'Could not sign in.'));
  }

  const data = await response.json();
  localStorage.setItem(TOKEN_KEY, data.token);
  return data as { token: string } & AdminSession;
}

export async function verifyAdmin(): Promise<AdminSession | null> {
  if (!getAdminToken()) return null;
  try {
    const response = await fetch('/api/auth/verify', {
      headers: { ...authHeaders() },
    });
    if (!response.ok) {
      localStorage.removeItem(TOKEN_KEY);
      return null;
    }
    const data = await response.json();
    if (!data?.valid) return null;
    return {
      email: data.email,
      role: data.role,
      name: data.name,
    } as AdminSession;
  } catch {
    return null;
  }
}

export function adminLogout() {
  localStorage.removeItem(TOKEN_KEY);
}

const readFileAsDataUrl = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Could not read that file.'));
    reader.readAsDataURL(file);
  });

const MAX_IMAGE_EDGE = 1600;
const JPEG_QUALITY = 0.82;

/**
 * Downscales large photos in the browser before upload so the admin stays
 * fast and the archived originals are not wasted on 12 MP camera files.
 */
const compressImage = async (file: File): Promise<string> => {
  if (file.type === 'image/gif' || file.type === 'image/svg+xml') {
    return readFileAsDataUrl(file);
  }

  const sourceUrl = URL.createObjectURL(file);
  try {
    const image = await new Promise<HTMLImageElement>((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error('Could not read that image.'));
      img.src = sourceUrl;
    });

    const longest = Math.max(image.width, image.height);
    if (longest <= MAX_IMAGE_EDGE && file.size <= 900 * 1024) {
      return readFileAsDataUrl(file);
    }

    const scale = Math.min(1, MAX_IMAGE_EDGE / longest);
    const width = Math.round(image.width * scale);
    const height = Math.round(image.height * scale);

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext('2d');
    if (!context) return readFileAsDataUrl(file);

    context.fillStyle = '#ffffff';
    context.fillRect(0, 0, width, height);
    context.drawImage(image, 0, 0, width, height);

    const dataUrl = canvas.toDataURL('image/jpeg', JPEG_QUALITY);
    return dataUrl.length < (await readFileAsDataUrl(file)).length
      ? dataUrl
      : readFileAsDataUrl(file);
  } catch {
    return readFileAsDataUrl(file);
  } finally {
    URL.revokeObjectURL(sourceUrl);
  }
};

export async function uploadImage(file: File) {
  if (!file.type.startsWith('image/')) {
    throw new Error('Please choose an image file.');
  }
  if (file.size > 8 * 1024 * 1024) {
    throw new Error('Image must be smaller than 8 MB.');
  }

  const dataUrl = await compressImage(file);
  const response = await fetch('/api/upload', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...authHeaders(),
    },
    body: JSON.stringify({ dataUrl, filename: file.name }),
  });

  if (!response.ok) {
    throw new Error(await readError(response, 'Upload failed.'));
  }

  const data = await response.json();
  return data.url as string;
}
