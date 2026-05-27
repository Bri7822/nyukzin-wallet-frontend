<template>
    <div class="max-w-[1300px] mx-auto">
      <div class="mb-lg">
        <h1 class="font-manrope font-extrabold text-page-header text-on-surface">All Transactions</h1>
        <p class="text-body-md text-on-surface-variant font-inter">
          System-wide transaction monitoring — {{ transactions.length }} total
        </p>
      </div>

      <!-- Filters -->
      <div class="flex flex-col sm:flex-row gap-md mb-lg">
        <div class="relative flex-1">
          <span class="material-symbols-outlined absolute left-[0.875rem] top-1/2 -translate-y-1/2 text-outline text-[20px]">search</span>
          <input v-model="search" type="text" placeholder="Search by name, amount or ID..."
            class="w-full pl-[2.75rem] pr-md py-sm bg-surface-container-lowest border border-outline-variant rounded-xl text-body-md outline-none focus:border-secondary-fixed-dim focus:ring-2 focus:ring-secondary-fixed-dim/20 transition-all" />
        </div>
        <select v-model="statusFilter"
          class="py-sm px-md bg-surface-container-lowest border border-outline-variant rounded-xl text-body-md outline-none focus:border-secondary-fixed-dim transition-all">
          <option value="">All Status</option>
          <option value="SUCCESS">Success</option>
          <option value="FAILED">Failed</option>
          <option value="PENDING">Pending</option>
        </select>
        <select v-model="typeFilter"
          class="py-sm px-md bg-surface-container-lowest border border-outline-variant rounded-xl text-body-md outline-none focus:border-secondary-fixed-dim transition-all">
          <option value="">All Types</option>
          <option value="SEND">Transfer</option>
          <option value="WITHDRAW">Withdrawal</option>
          <option value="DEPOSIT">Deposit</option>
        </select>
      </div>

      <!-- Table -->
      <div class="bg-surface-container-lowest rounded-2xl card-shadow border border-outline-variant/30 overflow-hidden">
        <div class="hidden md:grid grid-cols-[auto_1fr_1fr_auto_auto_auto] gap-md px-lg py-sm border-b border-outline-variant/30 bg-surface-container">
          <p class="font-inter text-label-caps text-on-surface-variant uppercase tracking-widest">#</p>
          <p class="font-inter text-label-caps text-on-surface-variant uppercase tracking-widest">From</p>
          <p class="font-inter text-label-caps text-on-surface-variant uppercase tracking-widest">To</p>
          <p class="font-inter text-label-caps text-on-surface-variant uppercase tracking-widest">Amount</p>
          <p class="font-inter text-label-caps text-on-surface-variant uppercase tracking-widest">Status</p>
          <p class="font-inter text-label-caps text-on-surface-variant uppercase tracking-widest">Date</p>
        </div>

        <div v-if="loading" class="p-lg space-y-md">
          <div v-for="i in 6" :key="i" class="flex items-center gap-md animate-pulse">
            <div class="w-9 h-9 rounded-full bg-surface-container-high flex-shrink-0"></div>
            <div class="flex-1 space-y-xs">
              <div class="h-3 bg-surface-container-high rounded w-32"></div>
              <div class="h-3 bg-surface-container-high rounded w-20"></div>
            </div>
            <div class="h-4 bg-surface-container-high rounded w-16"></div>
          </div>
        </div>

        <div v-else-if="!paginated.length" class="flex flex-col items-center py-xl text-on-surface-variant">
          <span class="material-symbols-outlined text-[48px] mb-md opacity-40">receipt_long</span>
          <p class="font-manrope font-semibold">No transactions found</p>
        </div>

        <div v-else class="divide-y divide-outline-variant/30">
          <div v-for="tx in paginated" :key="tx.transactionId"
            class="md:grid md:grid-cols-[auto_1fr_1fr_auto_auto_auto] md:gap-md md:items-center px-lg py-md hover:bg-surface-container/50 transition-colors">

            <!-- ── MOBILE LAYOUT ── -->
            <div class="md:hidden">
              <p class="font-inter text-[10px] text-on-surface-variant mb-xs">#{{ tx.transactionId }}</p>

              <!-- DEPOSIT -->
              <template v-if="tx.type === 'DEPOSIT'">
                <div class="flex items-center justify-between">
                  <div class="flex items-center gap-sm">
                    <div class="w-8 h-8 rounded-full bg-tertiary-container flex items-center justify-center flex-shrink-0">
                      <span class="font-manrope font-bold text-[11px] text-on-tertiary-container">PS</span>
                    </div>
                    <span class="font-inter text-body-sm text-on-surface">Paystack</span>
                  </div>
                  <span :class="statusClass(tx.status)">{{ tx.status }}</span>
                </div>
                <div class="flex items-center justify-between mt-xs">
                  <span class="font-inter text-body-sm text-on-surface-variant">To {{ tx.receiverName || 'Wallet' }}</span>
                  <span class="font-manrope font-bold text-body-sm text-on-secondary-container">+{{ formatCurrency(tx.amount) }}</span>
                </div>
              </template>

              <!-- WITHDRAWAL -->
              <template v-else-if="tx.type === 'WITHDRAW'">
                <div class="flex items-center justify-between">
                  <div class="flex items-center gap-sm">
                    <div class="w-8 h-8 rounded-full bg-surface-container-high flex items-center justify-center flex-shrink-0">
                      <span class="font-manrope font-bold text-[11px] text-on-surface-variant">{{ initial(tx.senderName) }}</span>
                    </div>
                    <span class="font-inter text-body-sm text-on-surface">{{ tx.senderName || 'Unknown' }}</span>
                  </div>
                  <span :class="statusClass(tx.status)">{{ tx.status }}</span>
                </div>
                <div class="flex items-center justify-between mt-xs">
                  <span class="font-inter text-body-sm text-on-surface-variant">Withdrawal</span>
                  <span class="font-manrope font-bold text-body-sm text-error">-{{ formatCurrency(tx.amount) }}</span>
                </div>
              </template>

              <!-- SEND -->
              <template v-else>
                <div class="flex items-center justify-between">
                  <div class="flex items-center gap-sm">
                    <div class="w-8 h-8 rounded-full bg-surface-container-high flex items-center justify-center flex-shrink-0">
                      <span class="font-manrope font-bold text-[11px] text-on-surface-variant">{{ initial(tx.senderName) }}</span>
                    </div>
                    <span class="font-inter text-body-sm text-on-surface">{{ tx.senderName || 'Unknown' }}</span>
                  </div>
                  <span :class="statusClass(tx.status)">{{ tx.status }}</span>
                </div>
                <div class="flex items-center justify-between mt-xs">
                  <span class="font-inter text-body-sm text-on-surface-variant">To {{ tx.receiverName || 'Unknown' }}</span>
                  <span class="font-manrope font-bold text-body-sm text-on-surface">{{ formatCurrency(tx.amount) }}</span>
                </div>
              </template>

              <p class="font-inter text-body-sm text-on-surface-variant mt-xs">{{ formatDateTime(tx.createdAt) }}</p>
            </div>

            <!-- ── DESKTOP LAYOUT ── -->
            <span class="hidden md:block font-inter text-body-sm text-on-surface-variant">#{{ tx.transactionId }}</span>

            <!-- From -->
            <div class="hidden md:flex items-center gap-sm">
              <div :class="['w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0', tx.type === 'DEPOSIT' ? 'bg-tertiary-container' : 'bg-surface-container-high']">
                <span :class="['font-manrope font-bold text-[11px]', tx.type === 'DEPOSIT' ? 'text-on-tertiary-container' : 'text-on-surface-variant']">
                  {{ tx.type === 'DEPOSIT' ? 'PS' : initial(tx.senderName) }}
                </span>
              </div>
              <span class="font-inter text-body-sm text-on-surface truncate">
                {{ tx.type === 'DEPOSIT' ? 'Paystack' : (tx.senderName || 'Unknown') }}
              </span>
            </div>

            <!-- To -->
            <span class="hidden md:block font-inter text-body-sm text-on-surface-variant truncate">
              {{ tx.type === 'WITHDRAW' ? 'Withdrawal' : (tx.receiverName || 'Unknown') }}
            </span>

            <!-- Amount -->
            <span :class="['hidden md:block font-manrope font-bold text-body-sm', tx.type === 'WITHDRAW' ? 'text-error' : tx.type === 'DEPOSIT' ? 'text-on-secondary-container' : 'text-on-surface']">
              {{ tx.type === 'WITHDRAW' ? '-' : '+' }}{{ formatCurrency(tx.amount) }}
            </span>

            <!-- Status -->
            <span :class="['hidden md:inline-block', statusClass(tx.status)]">{{ tx.status }}</span>

            <!-- Date -->
            <span class="hidden md:block font-inter text-body-sm text-on-surface-variant whitespace-nowrap">{{ formatDateTime(tx.createdAt) }}</span>
          </div>
        </div>

        <!-- Pagination -->
        <div v-if="totalPages > 1" class="flex items-center justify-between px-lg py-md border-t border-outline-variant/30">
          <p class="text-body-sm text-on-surface-variant font-inter">
            Showing {{ (currentPage - 1) * pageSize + 1 }}–{{ Math.min(currentPage * pageSize, filtered.length) }} of {{ filtered.length }}
          </p>
          <div class="flex items-center gap-xs">
            <button @click="currentPage--" :disabled="currentPage === 1"
              class="w-8 h-8 rounded-lg border border-outline-variant flex items-center justify-center hover:bg-surface-container transition-colors disabled:opacity-40">
              <span class="material-symbols-outlined text-[18px]">chevron_left</span>
            </button>
            <button v-for="p in visiblePages" :key="p" @click="currentPage = p"
              :class="['w-8 h-8 rounded-lg font-manrope font-bold text-body-sm transition-all',
                p === currentPage ? 'bg-primary text-on-primary' : 'border border-outline-variant hover:bg-surface-container text-on-surface-variant']">
              {{ p }}
            </button>
            <button @click="currentPage++" :disabled="currentPage === totalPages"
              class="w-8 h-8 rounded-lg border border-outline-variant flex items-center justify-center hover:bg-surface-container transition-colors disabled:opacity-40">
              <span class="material-symbols-outlined text-[18px]">chevron_right</span>
            </button>
          </div>
        </div>
      </div>
    </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { adminApi }        from '@/api/admin.api.js'
import { formatCurrency }  from '@/utils/formatCurrency.js'
import { formatDateTime }  from '@/utils/formatDate.js'

const transactions = ref([])
const loading      = ref(false)
const search       = ref('')
const statusFilter = ref('')
const typeFilter   = ref('')
const currentPage  = ref(1)
const pageSize     = 15

onMounted(async () => {
  loading.value = true
  try {
    const res = await adminApi.getAllTransactions()
    transactions.value = res.data
  } finally {
    loading.value = false
  }
})

const filtered = computed(() => {
  const q = search.value.toLowerCase()
  return transactions.value.filter(tx => {
    const fromLabel = tx.type === 'DEPOSIT' ? 'paystack' : (tx.senderName?.toLowerCase() || '')
    const toLabel   = tx.type === 'WITHDRAW' ? 'withdrawal' : (tx.receiverName?.toLowerCase() || '')
    const matchSearch = !q ||
      fromLabel.includes(q) ||
      toLabel.includes(q)   ||
      String(tx.amount).includes(q) ||
      String(tx.transactionId).includes(q)
    const matchStatus = !statusFilter.value || tx.status === statusFilter.value
    const matchType   = !typeFilter.value   || tx.type   === typeFilter.value
    return matchSearch && matchStatus && matchType
  })
})

const totalPages   = computed(() => Math.ceil(filtered.value.length / pageSize))
const paginated    = computed(() => filtered.value.slice((currentPage.value - 1) * pageSize, currentPage.value * pageSize))
const visiblePages = computed(() => {
  const pages = []
  for (let i = 1; i <= Math.min(totalPages.value, 5); i++) pages.push(i)
  return pages
})

const initial = (name) => (name || '?').charAt(0).toUpperCase()

const statusClass = (status) => [
  'text-[10px] font-bold uppercase tracking-wider px-sm py-xs rounded-full',
  status === 'SUCCESS' ? 'bg-secondary-container text-on-secondary-container' :
  status === 'FAILED'  ? 'bg-error-container text-error' :
  'bg-surface-container-high text-on-surface-variant',
]
</script>