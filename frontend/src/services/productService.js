import api from './api'

export const productService = {
  getAll:  ()           => api.get('/products/').then(r => r.data),
  getById: (id)         => api.get(`/products/${id}`).then(r => r.data),
  create:  (data)       => api.post('/products/', data).then(r => r.data),
  update:  (id, data)   => api.put(`/products/${id}`, data).then(r => r.data),
  remove:  (id)         => api.delete(`/products/${id}`),
}
