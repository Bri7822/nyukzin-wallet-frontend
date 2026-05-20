import { defineStore } from 'pinia'
import { ref } from 'vue'
import { transactionApi } from '@/api/transaction.api.js'
import { useAuthStore }   from './Auth.store.js'

export const useWalletStore = defineStore('wallet', () => {

  // ── State ──────────────────────────────────────────────────────────────────
  const balance      = ref(0)
  const transactions = ref([])
  const loading      = ref(false)
  const error        = ref(null)

  // ── Helpers ────────────────────────────────────────────────────────────────

  function getWalletId() {
    return useAuthStore().walletId
  }

  // ── Normal fetch (shows loading spinner — used on page mount) ──────────────

  async function fetchBalance() {
    const walletId = getWalletId()
    if (!walletId) return
    loading.value = true
    error.value   = null
    try {
      const res     = await transactionApi.getBalance(walletId)
      balance.value = res.data.balance
    } catch (err) {
      error.value = err.response?.data?.error || 'Failed to load balance'
    } finally {
      loading.value = false
    }
  }

  async function fetchHistory() {
    const walletId = getWalletId()
    if (!walletId) return
    loading.value = true
    error.value   = null
    try {
      const res          = await transactionApi.getHistory(walletId)
      transactions.value = res.data
    } catch (err) {
      error.value = err.response?.data?.error || 'Failed to load transactions'
    } finally {
      loading.value = false
    }
  }

  // ── Silent fetch (NO loading spinner — used by background polling) ─────────
  // The only difference from the normal fetches is that they never touch
  // loading.value, so the UI never shows a spinner during background polling.

  async function fetchBalanceSilent() {
    const walletId = getWalletId()
    if (!walletId) return
    try {
      const res     = await transactionApi.getBalance(walletId)
      balance.value = res.data.balance  // reactive — all views update instantly
    } catch { /* silently ignore */ }
  }

  async function fetchHistorySilent() {
    const walletId = getWalletId()
    if (!walletId) return
    try {
      const res          = await transactionApi.getHistory(walletId)
      transactions.value = res.data  // reactive — history views update instantly
    } catch { /* silently ignore */ }
  }

  // ── Transaction actions ───────────────────────────────────────────────────

  async function transfer(payload) {
    const res = await transactionApi.transfer(payload)
    // Refresh after transaction — no spinner, data updates immediately
    await fetchBalanceSilent()
    await fetchHistorySilent()
    return res.data
  }

  async function withdraw(amount) {
    const walletId = getWalletId()
    const res      = await transactionApi.withdraw(walletId, { amount })
    await fetchBalanceSilent()
    await fetchHistorySilent()
    return res.data
  }

  async function topUp(amount) {
    const walletId = getWalletId()
    const res      = await transactionApi.topUp(walletId, { amount })
    await fetchBalanceSilent()
    return res.data
  }

  function clearWallet() {
    balance.value      = 0
    transactions.value = []
    error.value        = null
    loading.value      = false
  }

  return {
    balance, transactions, loading, error,
    fetchBalance, fetchHistory,
    fetchBalanceSilent, fetchHistorySilent,
    transfer, withdraw, topUp,
    clearWallet,
  }
})