import { ref } from 'vue'
import { useAuthStore }   from '@/stores/auth.store.js'
import { useWalletStore } from '@/stores/wallet.store.js'

/**
 * useRealtime — global background polling for real-time updates.
 *
 * Why polling and not WebSockets?
 * WebSockets require backend changes (Spring WebSocket, STOMP broker).
 * Polling is how most fintech apps (Revolut, PayPal, Wise) actually work —
 * they silently refresh data every few seconds so the UI stays live.
 *
 * How it works:
 *   1. Every 5 seconds: fetch balance + history silently (no loading spinner)
 *   2. Compare new balance to previous balance
 *   3. If balance changed → show a toast notification
 *   4. All views reading from walletStore update automatically (reactive)
 *
 * Started in App.vue after login. One global loop for the whole app.
 */

// Module-level variables — shared across all composable calls
// This ensures only ONE polling loop runs no matter how many
// components call useRealtime()
let   pollingInterval = null
const isPolling       = ref(false)
const lastBalance     = ref(null)
const notification    = ref(null)   // { message, type: 'success' | 'info' | 'error' }

export function useRealtime() {
  const auth        = useAuthStore()
  const walletStore = useWalletStore()

  // ── Core poll function ──────────────────────────────────────────────────

  async function poll() {
    // Skip if user is logged out, has no wallet, or is an admin
    if (!auth.isLoggedIn || !auth.walletId || auth.isAdmin) return

    try {
      const prevBalance = Number(walletStore.balance)

      // Fetch silently — fetchBalanceSilent skips the loading flag
      // so the UI doesn't show a spinner during background polling
      await walletStore.fetchBalanceSilent()
      await walletStore.fetchHistorySilent()

      const newBalance = Number(walletStore.balance)

      // Notify only if balance actually changed
      if (lastBalance.value !== null && newBalance !== prevBalance) {
        const diff = newBalance - prevBalance
        if (diff > 0) {
          showNotification(`💸 +R${diff.toFixed(2)} received in your wallet`, 'success')
        } else if (diff < 0) {
          showNotification(`R${Math.abs(diff).toFixed(2)} deducted from your wallet`, 'info')
        }
      }

      lastBalance.value = newBalance
    } catch {
      // Silently ignore poll errors — Wi-Fi blips should not bother the user
    }
  }

  // ── Notification helper ─────────────────────────────────────────────────

  function showNotification(message, type = 'info') {
    notification.value = { message, type }
    setTimeout(() => { notification.value = null }, 5000)
  }

  // ── Controls ─────────────────────────────────────────────────────────────

  function startPolling(intervalMs = 5000) {
    if (isPolling.value) return  // guard — never start two loops

    isPolling.value   = true
    lastBalance.value = Number(walletStore.balance)

    poll()  // run immediately on start
    pollingInterval = setInterval(poll, intervalMs)
  }

  function stopPolling() {
    if (pollingInterval) {
      clearInterval(pollingInterval)
      pollingInterval = null
    }
    isPolling.value   = false
    lastBalance.value = null
  }

  function resetPolling() {
    // Call this on login so first poll doesn't trigger a false notification
    lastBalance.value = null
  }

  return {
    isPolling,
    notification,
    startPolling,
    stopPolling,
    resetPolling,
    pollNow: poll,   // immediate refresh — call after any transaction
  }
}