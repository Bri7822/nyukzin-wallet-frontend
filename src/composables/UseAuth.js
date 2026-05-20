import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth.store.js'
import { useWalletStore } from '@/stores/wallet.store.js'
import { getErrorMessage } from '@/utils/handleError.js'

// Reusable login/register/logout logic
// Any component or view can use this instead of duplicating the logic

export function useAuth() {
  const router      = useRouter()
  const authStore   = useAuthStore()
  const walletStore = useWalletStore()

  const loading = ref(false)
  const error   = ref(null)
  const success  = ref(null)

  async function login(credentials) {
    loading.value = true
    error.value   = null
    try {
      const data = await authStore.login(credentials)

      // Route to right dashboard based on role
      if (data.role === 'ROLE_ADMIN') {
        router.push('/admin')
      } else {
        router.push('/dashboard')
      }
    } catch (err) {
      error.value = getErrorMessage(err)
    } finally {
      loading.value = false
    }
  }

  async function register(userData) {
    loading.value = true
    error.value   = null
    try {
      await authStore.register(userData)
      success.value = 'Account created! Please sign in.'
      setTimeout(() => router.push('/login'), 1500)
    } catch (err) {
      error.value = getErrorMessage(err)
    } finally {
      loading.value = false
    }
  }

  function logout() {
    authStore.logout()
    walletStore.clearWallet()
    router.push('/')
  }

  return { loading, error, success, login, register, logout }
}