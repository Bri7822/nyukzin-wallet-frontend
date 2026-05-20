<template>
  <div class="max-w-[1300px] mx-auto">
    <div class="mb-lg">
      <h1 class="font-manrope font-extrabold text-h2 text-on-surface">Add Funds</h1>
      <p class="text-body-md text-on-surface-variant font-inter mt-xs">
        Securely deposit money into your wallet using your card or bank account.
      </p>
    </div>

    <div class="bg-surface-container-lowest rounded-2xl p-lg card-shadow border border-outline-variant/30">

      <BaseAlert :message="error"   type="error"   class="mb-md" dismissible @dismiss="error = ''" />
      <BaseAlert :message="success" type="success" class="mb-md" />

      <form @submit.prevent="handleTopUp" class="space-y-lg">

        <!-- Amount input -->
        <div class="space-y-xs">
          <label class="font-inter text-label-caps text-on-surface-variant uppercase tracking-widest">
            Amount (ZAR)
          </label>
          <div class="relative flex items-center bg-surface-container-low border border-outline-variant rounded-lg overflow-hidden
            focus-within:border-secondary-fixed-dim focus-within:ring-2 focus-within:ring-secondary-fixed-dim/20">
            <span class="px-md font-manrope font-bold text-on-surface-variant text-body-lg">R</span>
            <input
              v-model="amount"
              type="number"
              step="0.01"
              min="5"
              placeholder="0.00"
              class="flex-1 py-md pr-md bg-transparent border-none focus:ring-0 outline-none font-manrope font-bold text-h3 text-on-surface"
            />
          </div>
          <p v-if="fieldError" class="text-body-sm text-error flex items-center gap-xs">
            <span class="material-symbols-outlined text-[16px]">error</span>
            {{ fieldError }}
          </p>
        </div>

        <!-- Quick select -->
        <div>
          <p class="font-inter text-label-caps text-on-surface-variant uppercase tracking-widest mb-sm">
            Quick Select
          </p>
          <div class="grid grid-cols-3 gap-sm">
            <button
              v-for="a in quickAmounts" :key="a"
              type="button"
              @click="amount = a"
              :class="[
                'py-sm rounded-xl border font-manrope font-bold text-body-sm transition-all',
                amount == a
                  ? 'bg-primary text-on-primary border-primary'
                  : 'border-outline-variant text-on-surface-variant hover:bg-surface-container',
              ]"
            >R{{ a.toLocaleString() }}</button>
          </div>
        </div>

        <!-- Current balance -->
        <div class="flex items-center justify-between py-sm px-md bg-surface-container rounded-lg">
          <span class="text-body-sm text-on-surface-variant font-inter">Current balance</span>
          <span class="font-manrope font-bold text-body-md text-on-surface">
            {{ formatCurrency(walletStore.balance) }}
          </span>
        </div>

        <!-- Paystack security notice -->
        <div class="flex items-center gap-sm p-md bg-surface-container rounded-lg border border-outline-variant/30">
          <span class="material-symbols-outlined text-on-surface-variant text-[20px]">lock</span>
          <p class="text-body-sm text-on-surface-variant font-inter">
            Payments are processed securely by
            <strong class="text-on-surface">Paystack</strong>.
            Your card details never touch our servers.
          </p>
        </div>

        <!-- Submit -->
        <button
          type="submit"
          :disabled="loading"
          class="w-full py-md bg-secondary text-on-secondary font-manrope font-bold rounded-lg hover:bg-secondary/90 active:scale-[0.98] transition-all flex justify-center items-center gap-xs disabled:opacity-60 disabled:cursor-not-allowed"
        >
          <span v-if="loading" class="material-symbols-outlined animate-spin text-[18px]">refresh</span>
          <span v-else class="material-symbols-outlined text-[20px]">add_card</span>
          {{ loading ? 'Redirecting to Paystack...' : 'Pay with Card' }}
        </button>

      </form>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted }        from 'vue'
import { useWalletStore }        from '@/stores/wallet.store.js'
import { initiateDeposit }       from '@/utils/paystackService.js'
import { formatCurrency }        from '@/utils/formatCurrency.js'
import BaseAlert                 from '@/components/ui/BaseAlert.vue'

const walletStore  = useWalletStore()

const amount       = ref('')
const fieldError   = ref('')
const error        = ref('')
const success      = ref('')
const loading      = ref(false)
const quickAmounts = [500, 1000, 5000, 10000, 50000, 100000]

onMounted(() => walletStore.fetchBalance())

async function handleTopUp() {
  fieldError.value = ''
  error.value      = ''
  success.value    = ''

  if (!amount.value || Number(amount.value) < 5) {
    fieldError.value = 'Minimum deposit is R5.00'
    return
  }

  loading.value = true

  try {
    const { authorizationUrl, reference } = await initiateDeposit(Number(amount.value))

    // Persist the reference in sessionStorage so PaystackCallbackView can
    // pick it up even if Paystack injects it via the query string.
    sessionStorage.setItem('paystack_reference', reference)

    // Redirect to Paystack-hosted checkout — browser leaves the app here.
    window.location.href = authorizationUrl

  } catch (err) {
    error.value   = err?.response?.data?.error ?? 'Failed to start payment. Please try again.'
    loading.value = false
  }
}
</script>