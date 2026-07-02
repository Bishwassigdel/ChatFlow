import { apiFetch, setAccessToken } from './client';
import type { UserProfile } from '@/types/chat';

export interface AuthResponse {
  success: boolean;
  user: UserProfile;
  accessToken: string;
}

export async function register(data: {
  name: string;
  email: string;
  password: string;
  rememberMe?: boolean;
}) {
  const res = await apiFetch<AuthResponse>('/auth/register', {
    method: 'POST',
    body: JSON.stringify(data),
    skipAuth: true,
  });
  setAccessToken(res.accessToken);
  return res;
}

export async function login(data: { email: string; password: string; rememberMe?: boolean }) {
  const res = await apiFetch<AuthResponse>('/auth/login', {
    method: 'POST',
    body: JSON.stringify(data),
    skipAuth: true,
  });
  setAccessToken(res.accessToken);
  return res;
}

export async function logout() {
  await apiFetch('/auth/logout', { method: 'POST' });
  setAccessToken(null);
}

export async function getMe() {
  return apiFetch<{ success: boolean; user: UserProfile }>('/auth/me');
}

export async function updateProfile(data: Partial<UserProfile & { preferences?: Record<string, string> }>) {
  return apiFetch<{ success: boolean; user: UserProfile }>('/auth/profile', {
    method: 'PATCH',
    body: JSON.stringify(data),
  });
}

export async function changePassword(currentPassword: string, newPassword: string) {
  return apiFetch('/auth/change-password', {
    method: 'POST',
    body: JSON.stringify({ currentPassword, newPassword }),
  });
}

export async function forgotPassword(email: string) {
  return apiFetch('/auth/forgot-password', {
    method: 'POST',
    body: JSON.stringify({ email }),
    skipAuth: true,
  });
}

export async function resetPassword(token: string, password: string) {
  return apiFetch('/auth/reset-password', {
    method: 'POST',
    body: JSON.stringify({ token, password }),
    skipAuth: true,
  });
}

export async function deleteAccount(password: string) {
  return apiFetch('/auth/account', {
    method: 'DELETE',
    body: JSON.stringify({ password }),
  });
}
