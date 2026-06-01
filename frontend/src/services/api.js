import axios from 'axios'
import toast from 'react-hot-toast'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000',
  headers: { 'Content-Type': 'application/json' },
})

api.interceptors.response.use(
  (res) => res,
  (err) => {
    const msg =
      err.response?.data?.detail ||
      err.response?.data?.message ||
      err.message ||
      'Something went wrong'
    // Let callers handle 4xx details; toast for unexpected 5xx
    if (!err.response || err.response.status >= 500) {
      toast.error(`Server error: ${msg}`)
    }
    return Promise.reject(err)
  }
)

export default api
