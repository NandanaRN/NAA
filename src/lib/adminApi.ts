import { isSupabaseConfigured, supabase } from './supabase';

const PASSWORD_MAX_AGE_MS = 180 * 24 * 60 * 60 * 1000;

export interface AdminSession {
  id: string;
  email: string;
  role: 'admin' | 'founder';
  name: string;
  passwordChangeRequired: boolean;
}

const requireConfiguration = () => {
  if (!isSupabaseConfigured) {
    throw new Error(
      'Supabase is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.'
    );
  }
};

const profileFor = async (id: string, email: string): Promise<AdminSession> => {
  const { data, error } = await supabase
    .from('admin_profiles')
    .select('id,email,name,role,password_last_changed')
    .eq('id', id)
    .maybeSingle();
  if (error) throw error;
  if (!data || !['admin', 'founder'].includes(data.role)) {
    await supabase.auth.signOut();
    throw new Error('This account is not authorized to access the dashboard.');
  }

  const changedAt = data.password_last_changed
    ? new Date(data.password_last_changed).getTime()
    : 0;
  const passwordChangeRequired =
    !Number.isFinite(changedAt) || Date.now() - changedAt >= PASSWORD_MAX_AGE_MS;

  return {
    id: data.id,
    email: data.email || email,
    role: data.role,
    name: data.name || data.email || email,
    passwordChangeRequired,
  };
};

export async function adminLogin(email: string, password: string) {
  requireConfiguration();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.trim(),
    password,
  });
  if (error) throw error;
  if (!data.user) throw new Error('Could not verify the signed-in account.');

  try {
    return await profileFor(data.user.id, data.user.email ?? email);
  } catch (error) {
    await supabase.auth.signOut();
    throw error;
  }
}

export async function verifyAdmin(): Promise<AdminSession | null> {
  if (!isSupabaseConfigured) return null;
  const { data, error } = await supabase.auth.getSession();
  if (error) throw error;
  const user = data.session?.user;
  if (!user) return null;

  try {
    return await profileFor(user.id, user.email ?? '');
  } catch {
    await supabase.auth.signOut();
    return null;
  }
}

export async function changeAdminPassword(password: string) {
  requireConfiguration();
  const { data, error } = await supabase.auth.updateUser({ password });
  if (error) throw error;
  if (!data.user) throw new Error('Password changed but the user session is missing.');
  const { data: profile, error: profileError } = await supabase
    .from('admin_profiles')
    .select('password_last_changed')
    .eq('id', data.user.id)
    .single();
  if (profileError) throw profileError;
  const changedAt = new Date(profile.password_last_changed).getTime();
  if (!Number.isFinite(changedAt) || Date.now() - changedAt > 60_000) {
    throw new Error('Password changed, but password-age tracking did not update. Check that the database trigger is installed.');
  }
}

export async function adminLogout() {
  if (!isSupabaseConfigured) return;
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}

const compressImage = async (file: File): Promise<Blob> => {
  if (!file.type.startsWith('image/') || file.type === 'image/svg+xml') {
    throw new Error('Choose a JPG, PNG, WebP or GIF image.');
  }
  if (file.size > 12 * 1024 * 1024) {
    throw new Error('Images must be smaller than 12 MB.');
  }
  if (file.type === 'image/gif') return file;

  const source = URL.createObjectURL(file);
  try {
    const image = await new Promise<HTMLImageElement>((resolve, reject) => {
      const element = new Image();
      element.onload = () => resolve(element);
      element.onerror = () => reject(new Error('Could not read the selected image.'));
      element.src = source;
    });
    const scale = Math.min(1, 1800 / Math.max(image.width, image.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(image.width * scale));
    canvas.height = Math.max(1, Math.round(image.height * scale));
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Image compression is unavailable in this browser.');
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    return await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (blob) => (blob ? resolve(blob) : reject(new Error('Could not compress image.'))),
        'image/jpeg',
        0.84
      );
    });
  } finally {
    URL.revokeObjectURL(source);
  }
};

export async function uploadImage(file: File) {
  requireConfiguration();
  const blob = await compressImage(file);
  const isGif = blob.type === 'image/gif';
  const path = `${crypto.randomUUID()}.${isGif ? 'gif' : 'jpg'}`;
  const { error } = await supabase.storage
    .from('public-content')
    .upload(path, blob, { contentType: isGif ? 'image/gif' : 'image/jpeg', upsert: false });
  if (error) throw error;
  const { data } = supabase.storage.from('public-content').getPublicUrl(path);
  return data.publicUrl;
}

export async function deletePublicImage(url: string) {
  if (!isSupabaseConfigured) return;
  const marker = '/storage/v1/object/public/public-content/';
  const index = url.indexOf(marker);
  if (index < 0) return;
  const path = decodeURIComponent(url.slice(index + marker.length));
  const { error } = await supabase.storage.from('public-content').remove([path]);
  if (error) throw error;
}
