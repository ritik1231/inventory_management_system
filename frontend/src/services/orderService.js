import api from './api'

export const orderService = {
  getAll:  ()     => api.get('/orders/').then(r => r.data),
  getById: (id)   => api.get(`/orders/${id}`).then(r => r.data),
  create:  (data) => api.post('/orders/', data).then(r => r.data),
  remove:  (id)   => api.delete(`/orders/${id}`),
}
