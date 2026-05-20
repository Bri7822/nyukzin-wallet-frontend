<template>

    <div class="max-w-[1300px] mx-auto">
      <!-- Balance card -->
      <div class="bg-primary-container rounded-2xl p-lg mb-lg relative overflow-hidden">
        <div class="absolute -top-12 -right-12 w-48 h-48 bg-secondary-fixed/10 rounded-full blur-3xl pointer-events-none"></div>
        <div class="absolute -bottom-8 -left-8 w-32 h-32 bg-secondary-fixed/5 rounded-full blur-2xl pointer-events-none"></div>

        <div class="flex justify-between items-start relative z-10">
          <div>
            <p class="font-inter text-label-caps text-on-primary-container/70 uppercase tracking-widest mb-xs">Current Balance</p>
            <div v-if="walletStore.loading" class="animate-pulse">
              <div class="h-10 bg-white/10 rounded w-48 mb-xs"></div>
            </div>
            <div v-else>
              <p class="font-manrope text-on-primary-container/60 text-body-md font-semibold">ZAR</p>
              <p class="font-manrope font-extrabold text-[1.75rem] leading-none tracking-tight" style="color: #ffffff">
                {{ formatBalanceParts(walletStore.balance).whole }}
                <span class="text-body-lg text-white/70">.{{ formatBalanceParts(walletStore.balance).cents }}</span>
              </p>
            </div>
          </div>
          <router-link to="/topup"
            class="flex items-center gap-xs bg-secondary-fixed text-on-secondary-container font-manrope font-bold text-body-sm px-md py-sm rounded-xl hover:bg-secondary-fixed-dim transition-all active:scale-[0.98]">
            + Add Funds
          </router-link>
        </div>

        <div class="grid grid-cols-4 gap-sm mt-lg relative z-10">
          <router-link v-for="action in quickActions" :key="action.label" :to="action.to"
            class="flex flex-col items-center gap-xs group">
            <div class="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center group-hover:bg-white/20 transition-all">
              <span class="material-symbols-outlined text-white text-[22px]">{{ action.icon }}</span>
            </div>
            <span class="font-inter text-[11px] font-semibold text-white/80">{{ action.label }}</span>
          </router-link>
        </div>
      </div>

      <!-- Stats row -->
      <div class="grid grid-cols-2 gap-md mb-lg">
        <div class="bg-surface-container-lowest rounded-xl p-md card-shadow border border-outline-variant/30">
          <div class="flex justify-between items-start mb-xs">
            <p class="text-label-caps text-on-surface-variant font-inter uppercase tracking-widest">Total Sent</p>
            <span class="material-symbols-outlined text-error text-[18px]">trending_up</span>
          </div>
          <p class="font-manrope font-bold text-body-md text-on-surface">{{ formatCurrency(sentTotal) }}</p>
          <p class="text-body-sm text-on-surface-variant font-inter mt-xs">This month</p>
        </div>
        <div class="bg-surface-container-lowest rounded-xl p-md card-shadow border border-outline-variant/30">
          <div class="flex justify-between items-start mb-xs">
            <p class="text-label-caps text-on-surface-variant font-inter uppercase tracking-widest">Total Received</p>
            <span class="material-symbols-outlined text-on-secondary-container text-[18px]">trending_down</span>
          </div>
          <p class="font-manrope font-bold text-body-md text-on-surface">{{ formatCurrency(receivedTotal) }}</p>
          <p class="text-body-sm text-on-surface-variant font-inter mt-xs">This month</p>
        </div>
      </div>

      <!-- Activity summary -->
      <div class="bg-surface-container-lowest rounded-xl p-md card-shadow border border-outline-variant/30 mb-lg">
        <p class="font-inter text-label-caps text-on-surface-variant uppercase tracking-widest mb-md">Activity Summary</p>
        <div class="flex items-center gap-md">
          <span class="font-manrope font-extrabold text-[2rem] text-on-surface">{{ walletStore.transactions.length }}</span>
          <span class="text-body-md text-on-surface-variant font-inter">Transactions this month</span>
        </div>
        <div class="mt-md space-y-sm">
          <div class="flex items-center justify-between text-body-sm">
            <span class="text-on-surface-variant font-inter">Inbound</span>
            <span class="font-manrope font-semibold text-on-secondary-container">{{ inboundCount }}</span>
          </div>
          <div class="w-full bg-surface-container-high rounded-full h-1.5">
            <div class="bg-secondary h-1.5 rounded-full transition-all" :style="{ width: inboundPercent + '%' }"></div>
          </div>
          <div class="flex items-center justify-between text-body-sm">
            <span class="text-on-surface-variant font-inter">Outbound</span>
            <span class="font-manrope font-semibold text-on-surface">{{ outboundCount }}</span>
          </div>
          <div class="w-full bg-surface-container-high rounded-full h-1.5">
            <div class="bg-primary h-1.5 rounded-full transition-all" :style="{ width: outboundPercent + '%' }"></div>
          </div>
        </div>
      </div>

      <!-- Recent Transactions -->
      <div class="bg-surface-container-lowest rounded-xl p-lg card-shadow border border-outline-variant/30">
        <div class="flex justify-between items-center mb-md">
          <h2 class="font-manrope font-bold text-page-header text-on-surface">Recent Transactions</h2>
          <router-link to="/history" class="text-secondary text-body-sm font-bold hover:underline">View All</router-link>
        </div>
        <TransactionList :transactions="walletStore.transactions" :loading="walletStore.loading" :limit="5" />
      </div>
    </div>

</template>

<script setup>
import { computed, onMounted } from 'vue'
import { useAuthStore } from '@/stores/auth.store.js'
import { useWalletStore } from '@/stores/wallet.store.js'
import { formatCurrency } from '@/utils/formatCurrency.js'
import TransactionList from '@/components/transactions/TransactionList.vue'

const auth        = useAuthStore()
const walletStore = useWalletStore()

onMounted(async () => {
  await walletStore.fetchBalance()
  await walletStore.fetchHistory()
})

const quickActions = [
  { label: 'Send',     icon: 'send',       to: '/transfer' },
  { label: 'Receive',  icon: 'qr_code',    to: '/receive' },
  { label: 'Withdraw', icon: 'outbox',     to: '/withdraw' },
  { label: 'Transactions',     icon: 'receipt_long', to: '/history' },
]

function formatBalanceParts(amount) {
  const parts = Number(amount || 0).toFixed(2).split('.')
  return { whole: Number(parts[0]).toLocaleString('en-ZA'), cents: parts[1] }
}

const sentTotal     = computed(() => walletStore.transactions.filter(tx => tx.type === 'SEND' && tx.senderWalletId === auth.walletId && tx.status === 'SUCCESS').reduce((s, tx) => s + Number(tx.amount), 0))
const receivedTotal = computed(() => walletStore.transactions.filter(tx => tx.type === 'SEND' && tx.receiverWalletId === auth.walletId && tx.status === 'SUCCESS').reduce((s, tx) => s + Number(tx.amount), 0))
const inboundCount  = computed(() => walletStore.transactions.filter(tx => tx.receiverWalletId === auth.walletId).length)
const outboundCount = computed(() => walletStore.transactions.filter(tx => tx.senderWalletId === auth.walletId).length)
const total         = computed(() => inboundCount.value + outboundCount.value || 1)
const inboundPercent  = computed(() => Math.round((inboundCount.value / total.value) * 100))
const outboundPercent = computed(() => Math.round((outboundCount.value / total.value) * 100))
</script>