<template>
  <div class="max-w-[1300px] mx-auto">

    <!-- Header row with Scan to Pay button -->
    <div class="flex items-center justify-between mb-lg">
      <div>
        <h1 class="font-manrope font-extrabold text-h2 text-on-surface">Send Money</h1>
        <p class="text-body-md text-on-surface-variant font-inter mt-xs">
          Transfer funds securely to any wallet ID instantly.
        </p>
      </div>

      <!-- Scan to Pay button -->
      <button
        @click="scannerOpen = true"
        class="flex items-center gap-sm px-lg py-sm bg-secondary-container text-on-secondary-container font-manrope font-bold text-body-sm rounded-xl hover:bg-secondary-fixed-dim active:scale-[0.98] transition-all flex-shrink-0"
      >
        <span class="material-symbols-outlined text-[20px]">qr_code_scanner</span>
        Scan to Pay
      </button>
    </div>

    <!-- QR Scanner Modal -->
    <QrScanner
      :show="scannerOpen"
      @close="scannerOpen = false"
      @scanned="onScanned"
    />

    <div class="bg-surface-container-lowest rounded-2xl p-lg card-shadow border border-outline-variant/30">

      <!-- Pre-filled notice from QR scan -->
      <Transition name="alert">
        <div v-if="scannedFrom"
          class="flex items-center gap-sm p-md bg-secondary-container rounded-xl border border-secondary-fixed-dim/30 mb-lg">
          <span class="material-symbols-outlined text-on-secondary-container text-[20px]">qr_code_scanner</span>
          <div class="flex-1 min-w-0">
            <p class="font-manrope font-bold text-body-sm text-on-secondary-container">
              Sending to {{ scannedFrom }}
            </p>
            <p class="text-[11px] text-on-secondary-container/70 font-inter">
              Wallet ID pre-filled from QR scan
            </p>
          </div>
          <button @click="clearScanned"
            class="text-on-secondary-container/60 hover:text-on-secondary-container transition-colors flex-shrink-0">
            <span class="material-symbols-outlined text-[18px]">close</span>
          </button>
        </div>
      </Transition>

      <!-- Alerts -->
      <BaseAlert :message="error"   type="error"   class="mb-md" dismissible @dismiss="clearMessages" />
      <BaseAlert :message="success" type="success" class="mb-md" />

      <form @submit.prevent="handleTransfer" class="space-y-lg">

        <!-- Receiver Wallet ID -->
        <BaseInput
          v-model="form.receiverWalletId"
          label="Receiver Wallet ID"
          icon="account_balance_wallet"
          type="number"
          placeholder="Enter wallet ID (e.g. 2)"
          :error="fieldErrors.receiverWalletId"
        />

        <!-- Amount -->
        <div class="space-y-xs">
          <label class="font-inter text-label-caps text-on-surface-variant uppercase tracking-widest">
            Amount (ZAR)
          </label>
          <div class="relative flex items-center bg-surface-container-low border border-outline-variant rounded-lg overflow-hidden
            focus-within:border-secondary-fixed-dim focus-within:ring-2 focus-within:ring-secondary-fixed-dim/20">
            <span class="px-md font-manrope font-bold text-on-surface-variant text-body-lg">R</span>
            <input
              v-model="form.amount"
              type="number"
              step="0.01"
              min="0.01"
              placeholder="0.00"
              class="flex-1 py-md pr-md bg-transparent border-none focus:ring-0 outline-none font-manrope font-bold text-h3 text-on-surface"
            />
          </div>
          <p v-if="fieldErrors.amount" class="text-body-sm text-error flex items-center gap-xs">
            <span class="material-symbols-outlined text-[16px]">error</span>
            {{ fieldErrors.amount }}
          </p>

          <!-- Quick select -->
          <div class="flex gap-sm pt-xs">
            <button
              v-for="amount in quickAmounts"
              :key="amount"
              type="button"
              @click="form.amount = amount"
              :class="[
                'flex-1 py-xs rounded-lg border text-body-sm font-bold font-manrope transition-all',
                form.amount == amount
                  ? 'bg-primary text-on-primary border-primary'
                  : 'border-outline-variant text-on-surface-variant hover:bg-surface-container',
              ]"
            >
              R{{ amount }}
            </button>
          </div>
        </div>

        <!-- Balance -->
        <div class="flex items-center justify-between py-sm px-md bg-surface-container rounded-lg">
          <span class="text-body-sm text-on-surface-variant font-inter">Available balance</span>
          <span class="font-manrope font-bold text-body-md text-on-surface">
            {{ formatCurrency(walletStore.balance) }}
          </span>
        </div>

        <!-- Submit -->
        <button
          type="submit"
          :disabled="loading"
          class="w-full py-md bg-primary text-on-primary font-manrope font-bold rounded-lg hover:bg-primary/90 active:scale-[0.98] transition-all flex justify-center items-center gap-xs disabled:opacity-60 disabled:cursor-not-allowed"
        >
          <span v-if="loading" class="material-symbols-outlined animate-spin text-[18px]">refresh</span>
          <span class="material-symbols-outlined text-[20px]" v-if="!loading">send</span>
          {{ loading ? 'Processing...' : 'Send Money' }}
        </button>
      </form>
    </div>

    <!-- Recent recipients -->
    <div v-if="recentRecipients.length" class="mt-lg">
      <h2 class="font-manrope font-bold text-body-lg text-on-surface mb-md">Recent Recipients</h2>
      <div class="grid grid-cols-2 gap-md">
        <button
          v-for="r in recentRecipients"
          :key="r.walletId"
          @click="form.receiverWalletId = r.walletId"
          class="flex items-center gap-md p-md bg-surface-container-lowest rounded-xl border border-outline-variant/30 card-shadow hover:border-secondary transition-all text-left"
        >
          <div class="w-10 h-10 rounded-full bg-secondary-container flex items-center justify-center flex-shrink-0">
            <span class="material-symbols-outlined text-on-secondary-container text-[18px]">person</span>
          </div>
          <div>
            <p class="font-manrope font-semibold text-body-sm text-on-surface">{{ r.name }}</p>
            <p class="text-[11px] text-on-surface-variant">Wallet #{{ r.walletId }}</p>
          </div>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore }    from '@/stores/auth.store.js'
import { useWalletStore }  from '@/stores/wallet.store.js'
import { useTransaction }  from '@/composables/useTransaction.js'
import { formatCurrency }  from '@/utils/formatCurrency.js'
import BaseInput           from '@/components/ui/BaseInput.vue'
import BaseAlert           from '@/components/ui/BaseAlert.vue'
import QrScanner           from '@/components/ui/QrScanner.vue'

const route       = useRoute()
const router      = useRouter()
const auth        = useAuthStore()
const walletStore = useWalletStore()
const { loading, error, success, transfer, clearMessages } = useTransaction()

const quickAmounts = [50, 100, 500]
const fieldErrors  = ref({})
const scannerOpen  = ref(false)

// Read QR scan query params — /transfer?to=5&name=Alice
const scannedFrom = ref(route.query.name || '')
const form = ref({
  receiverWalletId: route.query.to || '',
  amount: '',
})

onMounted(async () => {
  await walletStore.fetchBalance()
  await walletStore.fetchHistory()
})

// Called when QrScanner emits a successful scan
function onScanned({ walletId, name }) {
  form.value.receiverWalletId = walletId
  scannedFrom.value           = name || `Wallet #${walletId}`
}

function clearScanned() {
  scannedFrom.value           = ''
  form.value.receiverWalletId = ''
  router.replace({ path: '/transfer' })
}

const recentRecipients = computed(() => {
  const seen = new Set()
  return walletStore.transactions
    .filter(tx =>
      tx.type === 'SEND' &&
      tx.senderWalletId === auth.walletId &&
      tx.receiverWalletId !== auth.walletId
    )
    .filter(tx => {
      if (seen.has(tx.receiverWalletId)) return false
      seen.add(tx.receiverWalletId)
      return true
    })
    .slice(0, 4)
    .map(tx => ({ walletId: tx.receiverWalletId, name: tx.receiverName }))
})

async function handleTransfer() {
  fieldErrors.value = {}

  if (!form.value.receiverWalletId) {
    fieldErrors.value.receiverWalletId = 'Receiver wallet ID is required'
    return
  }
  if (!form.value.amount || form.value.amount <= 0) {
    fieldErrors.value.amount = 'Amount must be greater than 0'
    return
  }

  const result = await transfer({
    receiverWalletId: Number(form.value.receiverWalletId),
    amount:           Number(form.value.amount),
  })

  if (result) {
    form.value    = { receiverWalletId: '', amount: '' }
    scannedFrom.value = ''
    router.replace({ path: '/transfer' })
  }
}
</script>

<style scoped>
.alert-enter-active, .alert-leave-active { transition: all 0.2s ease; }
.alert-enter-from, .alert-leave-to { opacity: 0; transform: translateY(-8px); }
</style>