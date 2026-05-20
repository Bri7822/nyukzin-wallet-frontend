<template>
  <div class="max-w-[1300px] mx-auto">

    <!-- ── Loading ─────────────────────────────────────────────────────────── -->
    <div v-if="state === 'loading'"
      class="flex flex-col items-center justify-center min-h-[60vh] gap-lg">
      <div class="w-16 h-16 rounded-full bg-secondary-container flex items-center justify-center">
        <span class="material-symbols-outlined text-secondary text-[32px] animate-spin">refresh</span>
      </div>
      <div class="text-center">
        <h2 class="font-manrope font-bold text-h3 text-on-surface">Verifying payment…</h2>
        <p class="text-body-md text-on-surface-variant font-inter mt-xs">
          Please wait while we confirm your transaction with Paystack.
        </p>
      </div>
    </div>

    <!-- ── Success ─────────────────────────────────────────────────────────── -->
    <div v-else-if="state === 'success'"
      class="flex flex-col items-center justify-center min-h-[60vh] gap-lg">
      <div class="w-20 h-20 rounded-full bg-secondary-container flex items-center justify-center">
        <span class="material-symbols-outlined text-on-secondary-container text-[40px]">check_circle</span>
      </div>
      <div class="text-center">
        <h2 class="font-manrope font-extrabold text-h2 text-on-surface">Deposit Successful!</h2>
        <p class="text-body-md text-on-surface-variant font-inter mt-xs">
          {{ formatCurrency(result.amount) }} has been added to your wallet.
        </p>
        <p class="text-body-sm text-on-surface-variant font-inter mt-xs opacity-60">
          Ref: {{ result.reference }}
        </p>
      </div>

      <!-- New balance preview -->
      <div class="bg-primary-container rounded-2xl px-xl py-lg text-center min-w-[280px]">
        <p class="font-inter text-label-caps text-on-primary-container/70 uppercase tracking-widest mb-xs">
          New Balance
        </p>
        <p class="font-manrope font-extrabold text-h2 text-white">
          {{ formatCurrency(walletStore.balance) }}
        </p>
      </div>

      <!-- CTA buttons -->
      <div class="flex gap-sm">
        <router-link to="/dashboard"
          class="px-lg py-sm bg-secondary text-on-secondary font-manrope font-bold rounded-xl hover:bg-secondary/90 active:scale-[0.98] transition-all">
          Go to Dashboard
        </router-link>
        <router-link to="/history"
          class="px-lg py-sm border border-outline-variant text-on-surface font-manrope font-bold rounded-xl hover:bg-surface-container active:scale-[0.98] transition-all">
          View History
        </router-link>
      </div>
    </div>

    <!-- ── Failed ──────────────────────────────────────────────────────────── -->
    <div v-else-if="state === 'failed'"
      class="flex flex-col items-center justify-center min-h-[60vh] gap-lg">
      <div class="w-20 h-20 rounded-full bg-error-container flex items-center justify-center">
        <span class="material-symbols-outlined text-error text-[40px]">cancel</span>
      </div>
      <div class="text-center">
        <h2 class="font-manrope font-extrabold text-h2 text-on-surface">Payment Failed</h2>
        <p class="text-body-md text-on-surface-variant font-inter mt-xs max-w-sm">
          {{ errorMessage }}
        </p>
      </div>
      <div class="flex gap-sm">
        <router-link to="/topup"
          class="px-lg py-sm bg-secondary text-on-secondary font-manrope font-bold rounded-xl hover:bg-secondary/90 active:scale-[0.98] transition-all">
          Try Again
        </router-link>
        <router-link to="/dashboard"
          class="px-lg py-sm border border-outline-variant text-on-surface font-manrope font-bold rounded-xl hover:bg-surface-container active:scale-[0.98] transition-all">
          Back to Dashboard
        </router-link>
      </div>
    </div>

  </div>
</template>

<script setup>
import { ref, onMounted }    from 'vue'
import { useRoute }          from 'vue-router'
import { useWalletStore }    from '@/stores/wallet.store.js'
import { verifyDeposit }     from '@/utils/PaystackService.js'
import { formatCurrency }    from '@/utils/formatCurrency.js'

const route       = useRoute()
const walletStore = useWalletStore()

const state        = ref('loading')   // 'loading' | 'success' | 'failed'
const result       = ref(null)
const errorMessage = ref('Something went wrong. Please contact support if funds were deducted.')

onMounted(async () => {
  // Paystack appends ?reference=xxx&trxref=xxx to the callback URL.
  // We prefer the reference param; fall back to trxref (Paystack legacy) or
  // whatever was stored in sessionStorage before the redirect.
  const reference =
    route.query.reference  ||
    route.query.trxref     ||
    sessionStorage.getItem('paystack_reference')

  if (!reference) {
    errorMessage.value = 'No payment reference found. Please contact support.'
    state.value = 'failed'
    return
  }

  try {
    const data = await verifyDeposit(reference)

    // Clean up sessionStorage regardless of outcome
    sessionStorage.removeItem('paystack_reference')

    if (data.status === 'SUCCESS') {
      result.value = data
      state.value  = 'success'
      // Refresh balance so the new amount reflects immediately
      await walletStore.fetchBalance()
      await walletStore.fetchHistory()
    } else {
      errorMessage.value = data.message || 'Payment was not completed.'
      state.value = 'failed'
    }

  } catch (err) {
    sessionStorage.removeItem('paystack_reference')
    errorMessage.value =
      err?.response?.data?.error ??
      'Verification failed. Please contact support if funds were deducted.'
    state.value = 'failed'
  }
})
</script>