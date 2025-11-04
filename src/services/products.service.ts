import api from '../lib/axios';

export async function getProducts() {
  const res = await api.get('/products');
  return res.data;
}

export async function getProductById(id: number) {
  const res = await api.get(`/products/${id}`);
  return res.data;
}

export async function createProduct(data: any) {
  const res = await api.post('/products', data);
  return res.data;
}

export async function updateProduct(id: number, data: any) {
  const res = await api.put(`/products/${id}`, data);
  return res.data;
}

export async function deleteProduct(id: number) {
  const res = await api.delete(`/products/${id}`);
  return res.data;
}
