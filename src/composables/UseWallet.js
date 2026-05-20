import { onMounted } from 'vue'
import { useWalletStore } from '@/stores/wallet.store.js'

// Reusable wallet data loading
// Any view that needs balance or history imports this

export function useWallet() {
  const walletStore = useWalletStore()

  // Load both on mount automatically
  onMounted(async () => {
    await walletStore.fetchBalance()
    await walletStore.fetchHistory()
  })

  return {
    balance:      walletStore.balance,
    transactions: walletStore.transactions,
    loading:      walletStore.loading,
    error:        walletStore.error,
    refresh:      walletStore.fetchBalance,
    refreshHistory: walletStore.fetchHistory,
  }
}