<template>

    <div class="max-w-[1300px] mx-auto">
      <div class="mb-lg">
        <h1 class="font-manrope font-extrabold text-h2 text-on-surface">Withdraw Funds</h1>
        <p class="text-body-md text-on-surface-variant font-inter mt-xs">
          Withdraw money from your wallet securely.
        </p>
      </div>

      <div class="bg-surface-container-lowest rounded-2xl p-lg card-shadow border border-outline-variant/30">
        <BaseAlert :message="error"   type="error"   class="mb-md" dismissible @dismiss="clearMessages" />
        <BaseAlert :message="success" type="success" class="mb-md" />

        <form @submit.prevent="handleWithdraw" class="space-y-lg">

          <!-- Amount -->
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
                min="0.01"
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
          <div class="flex gap-sm">
            <button
              v-for="a in quickAmounts" :key="a"
              type="button"
              @click="amount = a"
              :class="[
                'flex-1 py-xs rounded-lg border text-body-sm font-bold font-manrope transition-all',
                amount == a
                  ? 'bg-primary text-on-primary border-primary'
                  : 'border-outline-variant text-on-surface-variant hover:bg-surface-container',
              ]"
            >R{{ a }}</button>
          </div>

          <!-- Balance -->
          <div class="flex items-center justify-between py-sm px-md bg-surface-container rounded-lg">
            <span class="text-body-sm text-on-surface-variant font-inter">Available balance</span>
            <span class="font-manrope font-bold text-body-md text-on-surface">
              {{ formatCurrency(walletStore.balance) }}
            </span>
          </div>

          <!-- Warning -->
          <div class="flex items-start gap-sm p-md bg-error-container/30 rounded-lg">
            <span class="material-symbols-outlined text-error text-[20px] flex-shrink-0">warning</span>
            <p class="text-body-sm text-on-error-container font-inter">
              Withdrawals are final. Ensure the amount is correct before submitting.
            </p>
          </div>

          <button
            type="submit"
            :disabled="loading"
            class="w-full py-md bg-error text-on-error font-manrope font-bold rounded-lg hover:bg-error/90 active:scale-[0.98] transition-all flex justify-center items-center gap-xs disabled:opacity-60 disabled:cursor-not-allowed"
          >
            <span v-if="loading" class="material-symbols-outlined animate-spin text-[18px]">refresh</span>
            <span class="material-symbols-outlined text-[20px]" v-if="!loading">logout</span>
            {{ loading ? 'Processing...' : 'Withdraw Funds' }}
          </button>
        </form>
      </div>
    </div>

</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useWalletStore } from '@/stores/wallet.store.js'
import { useTransaction } from '@/composables/useTransaction.js'
import { formatCurrency } from '@/utils/formatCurrency.js'
import BaseAlert from '@/components/ui/BaseAlert.vue'

const walletStore = useWalletStore()
const { loading, error, success, withdraw, clearMessages } = useTransaction()

const amount      = ref('')
const fieldError  = ref('')
const quickAmounts = [100, 500, 1000]

onMounted(() => walletStore.fetchBalance())

async function handleWithdraw() {
  fieldError.value = ''
  if (!amount.value || amount.value <= 0) {
    fieldError.value = 'Amount must be greater than 0'
    return
  }
  const result = await withdraw(Number(amount.value))
  if (result) amount.value = ''
}
</script>