import axios from 'axios'

const BASE_URL = 'https://d20lo4xu4wwlof.cloudfront.net/'

// ── Authenticated instance ────────────────────────────────────────────────────
// Used for all protected API calls — attaches JWT and handles 401 globally
const api = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
})

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Only redirect if a token WAS present (expired/invalidated session)
    // If there's no token we never redirect — avoids loops on public pages
    if (error.response?.status === 401 && localStorage.getItem('token')) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      window.location.href = '/'
    }
    return Promise.reject(error)
  }
)

// ── Public instance ───────────────────────────────────────────────────────────
// Used for endpoints that don't require a token (e.g. /users on HomeView)
// No 401 interceptor — failures are silently rejected, never cause a redirect
export const publicAxios = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
})

export default api