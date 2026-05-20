import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { authApi } from '@/api/Auth.api.js'

export const useAuthStore = defineStore('auth', () => {
  // ── State ──────────────────────────────────────────────────────────────────
  // Load from localStorage so the user stays logged in on page refresh
  const token    = ref(localStorage.getItem('token') || null)
  const user     = ref(JSON.parse(localStorage.getItem('user') || 'null'))

  // ── Getters ────────────────────────────────────────────────────────────────
  const isLoggedIn = computed(() => !!token.value)
  const isAdmin    = computed(() => user.value?.role === 'ROLE_ADMIN')
  const isUser     = computed(() => user.value?.role === 'ROLE_USER')
  const walletId   = computed(() => user.value?.walletId)
  const userName   = computed(() => user.value?.name)
  const userEmail  = computed(() => user.value?.email)

  // ── Actions ────────────────────────────────────────────────────────────────

  async function login(credentials) {
    const response = await authApi.login(credentials)
    const data = response.data

    // Save token and user to state and localStorage
    token.value = data.token
    user.value  = {
      userId:   data.userId,
      walletId: data.walletId,
      name:     data.name,
      email:    data.email,
      role:     data.role,
    }

    localStorage.setItem('token', data.token)
    localStorage.setItem('user', JSON.stringify(user.value))

    return data
  }

  async function register(userData) {
    const response = await authApi.register(userData)
    return response.data
  }

  function logout() {
    token.value = null
    user.value  = null
    localStorage.removeItem('token')
    localStorage.removeItem('user')
  }

  return {
    token, user,
    isLoggedIn, isAdmin, isUser,
    walletId, userName, userEmail,
    login, register, logout,
  }
})