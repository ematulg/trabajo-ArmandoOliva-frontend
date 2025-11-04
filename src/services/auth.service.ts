import api from '../lib/axios';
import { useAuthStore } from '../store/useAuthStore';

export async function login(email: string, password: string) {
  const { data } = await api.post('/auth/login', { email, password });

  // Ajustar nombres
  const token = data.accessToken;
  const roles = [data.user.role]; // tu backend envía un solo rol
  const user = data.user;

  // Guardar en Zustand (o el store que uses)
  useAuthStore.getState().setAuth(token, roles, user);

  return data;
}

export async function logout() {
  await api.post('/auth/logout', {});
  useAuthStore.getState().logout();
}
