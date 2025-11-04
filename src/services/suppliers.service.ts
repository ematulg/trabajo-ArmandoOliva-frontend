import api from '../lib/axios';

export async function getSuppliers() {
  const res = await api.get('/suppliers');
  return res.data;
}
