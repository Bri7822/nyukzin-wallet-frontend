<template>

    <div class="max-w-[1300px] mx-auto">
      <!-- Header -->
      <div class="mb-lg">
        <!-- <div class="flex items-center gap-sm mb-xs">
          <div class="px-sm py-xs bg-primary-container text-on-primary-container text-label-caps font-inter rounded-full flex items-center gap-xs">
            <span class="material-symbols-outlined text-[14px]">shield</span>
            Admin Panel
          </div>
        </div> -->
        <h1 class="font-manrope font-extrabold text-page-header text-on-surface">Dashboard</h1>
        <p class="text-body-md text-on-surface-variant font-inter">System overview and management</p>
      </div>

      <!-- Stats grid -->
      <div class="grid grid-cols-2 md:grid-cols-4 gap-md mb-lg">
        <div v-for="stat in stats" :key="stat.label"
          class="bg-surface-container-lowest rounded-xl p-md card-shadow border border-outline-variant/30">
          <div class="flex justify-between items-start mb-sm">
            <p class="font-inter text-label-caps text-on-surface-variant uppercase tracking-widest text-[10px]">{{ stat.label }}</p>
            <span :class="['material-symbols-outlined text-[20px]', stat.iconColor]">{{ stat.icon }}</span>
          </div>
          <p v-if="loading" class="animate-pulse h-8 bg-surface-container-high rounded w-20"></p>
          <p v-else class="font-manrope font-bold text-body-md text-on-surface">{{ stat.value }}</p>
        </div>
      </div>

      <!-- Two columns: users + recent transactions -->
      <div class="grid md:grid-cols-2 gap-lg">
        <!-- Recent users -->
        <div class="bg-surface-container-lowest rounded-2xl card-shadow border border-outline-variant/30 overflow-hidden">
          <div class="flex justify-between items-center p-lg border-b border-outline-variant/30">
            <h2 class="font-manrope font-bold text-body-lg text-on-surface">Recent Users</h2>
            <router-link to="/admin/users" class="text-secondary text-body-sm font-bold hover:underline">View all</router-link>
          </div>
          <div v-if="loading" class="p-lg space-y-md">
            <div v-for="i in 4" :key="i" class="flex items-center gap-md animate-pulse">
              <div class="w-9 h-9 rounded-full bg-surface-container-high flex-shrink-0"></div>
              <div class="flex-1 space-y-xs">
                <div class="h-3 bg-surface-container-high rounded w-28"></div>
                <div class="h-3 bg-surface-container-high rounded w-20"></div>
              </div>
            </div>
          </div>
          <div v-else class="divide-y divide-outline-variant/30">
            <div v-for="user in recentUsers" :key="user.id"
              class="flex items-center justify-between px-lg py-md hover:bg-surface-container/50 transition-colors">
              <div class="flex items-center gap-md">
                <div class="w-9 h-9 rounded-full bg-primary-container flex items-center justify-center flex-shrink-0">
                  <span class="font-manrope font-bold text-on-primary-container text-[12px]">
                    {{ user.name?.charAt(0).toUpperCase() }}
                  </span>
                </div>
                <div>
                  <p class="font-manrope font-semibold text-body-sm text-on-surface">{{ user.name }}</p>
                  <p class="text-[11px] text-on-surface-variant font-inter">{{ user.email }}</p>
                </div>
              </div>
              <span :class="[
                'text-[10px] font-bold uppercase tracking-wider px-xs py-[2px] rounded-full',
                user.role === 'ROLE_ADMIN'
                  ? 'bg-primary-container text-on-primary-container'
                  : 'bg-secondary-container text-on-secondary-container',
              ]">{{ user.role === 'ROLE_ADMIN' ? 'Admin' : 'User' }}</span>
            </div>
          </div>
        </div>

        <!-- Recent transactions -->
        <div class="bg-surface-container-lowest rounded-2xl card-shadow border border-outline-variant/30 overflow-hidden">
          <div class="flex justify-between items-center p-lg border-b border-outline-variant/30">
            <h2 class="font-manrope font-bold text-body-lg text-on-surface">Recent Transactions</h2>
            <router-link to="/admin/transactions" class="text-secondary text-body-sm font-bold hover:underline">View all</router-link>
          </div>
          <div v-if="loading" class="p-lg space-y-md">
            <div v-for="i in 4" :key="i" class="flex items-center gap-md animate-pulse">
              <div class="w-9 h-9 rounded-full bg-surface-container-high flex-shrink-0"></div>
              <div class="flex-1 space-y-xs">
                <div class="h-3 bg-surface-container-high rounded w-32"></div>
                <div class="h-3 bg-surface-container-high rounded w-20"></div>
              </div>
              <div class="h-4 bg-surface-container-high rounded w-16"></div>
            </div>
          </div>
          <div v-else class="divide-y divide-outline-variant/30">
            <div v-for="tx in recentTxns" :key="tx.transactionId"
              class="flex items-center justify-between px-lg py-md hover:bg-surface-container/50 transition-colors">
              <div class="flex items-center gap-md">
                <div :class="[
                  'w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0',
                  tx.status === 'SUCCESS' ? 'bg-secondary-container text-on-secondary-container' :
                  tx.status === 'FAILED'  ? 'bg-error-container text-error' :
                  'bg-surface-container-high text-on-surface-variant',
                ]">
                  <span class="material-symbols-outlined text-[18px]">
                    {{ tx.type === 'WITHDRAW' ? 'outbox' : 'swap_horiz' }}
                  </span>
                </div>
                <div>
                  <p class="font-manrope font-semibold text-body-sm text-on-surface">
                    {{ tx.senderName }} → {{ tx.receiverName || 'Withdrawal' }}
                  </p>
                  <p class="text-[11px] text-on-surface-variant">{{ formatDateTime(tx.createdAt) }}</p>
                </div>
              </div>
              <p class="font-manrope font-bold text-body-sm text-on-surface">{{ formatCurrency(tx.amount) }}</p>
            </div>
          </div>
        </div>
      </div>
    </div>

</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { adminApi } from '@/api/admin.api.js'
import { formatCurrency } from '@/utils/formatCurrency.js'
import { formatDateTime } from '@/utils/formatDate.js'

const loading      = ref(false)
const users        = ref([])
const transactions = ref([])
const wallets      = ref([])

onMounted(async () => {
  loading.value = true
  try {
    const [u, t, w] = await Promise.all([
      adminApi.getAllUsers(),
      adminApi.getAllTransactions(),
      adminApi.getAllWallets(),
    ])
    users.value        = u.data
    transactions.value = t.data
    wallets.value      = w.data
  } finally {
    loading.value = false
  }
})

const recentUsers  = computed(() => users.value.slice(0, 5))
const recentTxns   = computed(() => transactions.value.slice(0, 5))
const totalBalance = computed(() => wallets.value.reduce((sum, w) => sum + Number(w.balance || 0), 0))

const stats = computed(() => [
  { label: 'Total Users',        value: users.value.length,               icon: 'group',                  iconColor: 'text-secondary' },
  { label: 'Total Transactions', value: transactions.value.length,         icon: 'receipt_long',           iconColor: 'text-on-primary-container' },
  { label: 'Total Wallets',      value: wallets.value.length,              icon: 'account_balance_wallet', iconColor: 'text-secondary' },
  { label: 'System Balance',     value: formatCurrency(totalBalance.value), icon: 'payments',              iconColor: 'text-error' },
])
</script>