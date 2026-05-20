import { ref } from 'vue'
import { useWalletStore } from '@/stores/wallet.store.js'
import { useAuthStore }   from '@/stores/auth.store.js'
import { useRealtime }    from '@/composables/useRealtime.js'
import { getErrorMessage } from '@/utils/handleError.js'

export function useTransaction() {
  const walletStore = useWalletStore()
  const authStore   = useAuthStore()
  const { pollNow } = useRealtime()

  const loading = ref(false)
  const error   = ref(null)
  const success = ref(null)

  // After every transaction, call pollNow() so data refreshes immediately
  // across ALL open views — dashboard balance, history list, everything

  async function transfer(payload) {
    loading.value = true
    error.value   = null
    success.value = null
    try {
      const result = await walletStore.transfer({
        senderWalletId:   authStore.walletId,
        receiverWalletId: payload.receiverWalletId,
        amount:           payload.amount,
      })
      success.value = `R${payload.amount} sent successfully!`
      await pollNow()   // ← immediate real-time refresh
      return result
    } catch (err) {
      error.value = getErrorMessage(err)
    } finally {
      loading.value = false
    }
  }

  async function withdraw(amount) {
    loading.value = true
    error.value   = null
    success.value = null
    try {
      const result  = await walletStore.withdraw(amount)
      success.value = `R${amount} withdrawn successfully!`
      await pollNow()
      return result
    } catch (err) {
      error.value = getErrorMessage(err)
    } finally {
      loading.value = false
    }
  }

  async function topUp(amount) {
    loading.value = true
    error.value   = null
    success.value = null
    try {
      const result  = await walletStore.topUp(amount)
      success.value = `R${amount} added to your wallet!`
      await pollNow()
      return result
    } catch (err) {
      error.value = getErrorMessage(err)
    } finally {
      loading.value = false
    }
  }

  function clearMessages() {
    error.value   = null
    success.value = null
  }

  return { loading, error, success, transfer, withdraw, topUp, clearMessages }
}