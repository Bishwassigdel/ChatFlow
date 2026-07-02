import { getAccessToken } from './client';

export async function uploadFile(file: File) {
  const token = getAccessToken();
  const form = new FormData();
  form.append('file', file);

  const res = await fetch(
    `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'}/uploads`,
    {
      method: 'POST',
      credentials: 'include',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: form,
    }
  );

  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Upload failed');
  return data.file as { id: string; name: string; type: string; url: string; size: number };
}

export async function fetchAdminStats() {
  const { apiFetch } = await import('./client');
  return apiFetch<{ success: boolean; stats: { users: number; conversations: number; messages: number } }>(
    '/admin/stats'
  );
}

export async function fetchAdminUsers(params?: { page?: number; search?: string; role?: string }) {
  const { apiFetch } = await import('./client');
  const qs = new URLSearchParams();
  if (params?.page) qs.set('page', String(params.page));
  if (params?.search) qs.set('search', params.search);
  if (params?.role) qs.set('role', params.role);
  return apiFetch(`/admin/users?${qs.toString()}`);
}
