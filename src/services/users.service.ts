import api from '../lib/axios';

export interface User {
  id: number;
  name: string;
  email: string;
  role: string;
  createdAt: string;
}

/**
 * Obtener todos los usuarios o filtrar por rol si se indica.
 */
export async function getUsers(role?: string): Promise<User[]> {
  const url = role ? `/users?role=${encodeURIComponent(role)}` : '/users';
  const { data } = await api.get<User[]>(url);
  return data;
}

/**
 * Obtener un usuario por ID.
 */
export async function getUserById(id: number): Promise<User> {
  const { data } = await api.get<User>(`/users/${id}`);
  return data;
}

/**
 * Crear un nuevo usuario.
 */
export async function createUser(user: {
  name: string;
  email: string;
  password: string;
  role: string;
}): Promise<User> {
  const { data } = await api.post<User>('/users', user);
  return data;
}

/**
 * Actualizar usuario existente.
 */
export async function updateUser(
  id: number,
  user: Partial<Omit<User, 'id' | 'createdAt'>>
): Promise<User> {
  const { data } = await api.put<User>(`/users/${id}`, user);
  return data;
}

/**
 * Eliminar usuario por ID.
 */
export async function deleteUser(id: number): Promise<{ message: string }> {
  const { data } = await api.delete<{ message: string }>(`/users/${id}`);
  return data;
}
