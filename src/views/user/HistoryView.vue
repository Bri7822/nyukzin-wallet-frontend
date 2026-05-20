<template>
  <div class="max-w-[1300px] mx-auto">
    <div class="mb-lg">
      <h1 class="font-manrope font-extrabold text-h2 text-on-surface">Transaction History</h1>
      <div class="flex justify-between items-center">
        <p class="text-body-md text-on-surface-variant font-inter">
          Monitor and manage all your digital asset movements
        </p>
        <button
          @click="exportCSV"
          class="flex items-center gap-xs bg-primary text-on-primary font-manrope font-bold text-body-sm px-md py-sm rounded-xl hover:bg-primary/90 active:scale-[0.98] transition-all flex-shrink-0 ml-md"
        >
          <span class="material-symbols-outlined text-[18px]">download</span>
          Statement
        </button>
      </div>
    </div>

    <!-- Filters -->
    <div class="flex flex-col sm:flex-row gap-md mb-lg">
      <!-- Search -->
      <div class="relative flex-1">
        <span class="material-symbols-outlined absolute left-[0.875rem] top-1/2 -translate-y-1/2 text-outline text-[20px]">search</span>
        <input
          v-model="search"
          type="text"
          placeholder="Search by recipient, ID or amount..."
          class="w-full pl-[2.75rem] pr-md py-sm bg-surface-container-lowest border border-outline-variant rounded-xl text-body-md outline-none focus:border-secondary-fixed-dim focus:ring-2 focus:ring-secondary-fixed-dim/20 transition-all"
        />
      </div>

      <!-- Status filter -->
      <select
        v-model="statusFilter"
        class="py-sm px-md bg-surface-container-lowest border border-outline-variant rounded-xl text-body-md outline-none focus:border-secondary-fixed-dim transition-all min-w-[140px]"
      >
        <option value="">All Status</option>
        <option value="SUCCESS">Success</option>
        <option value="FAILED">Failed</option>
        <option value="PENDING">Pending</option>
      </select>

      <!-- Type filter -->
      <select
        v-model="typeFilter"
        class="py-sm px-md bg-surface-container-lowest border border-outline-variant rounded-xl text-body-md outline-none focus:border-secondary-fixed-dim transition-all min-w-[140px]"
      >
        <option value="">All Types</option>
        <option value="SEND">Sent</option>
        <option value="RECEIVE">Received</option>
        <option value="WITHDRAW">Withdrawn</option>
        <option value="DEPOSIT">Deposits</option>  <!-- ← new -->
      </select>
    </div>

    <!-- Transactions -->
    <div class="bg-surface-container-lowest rounded-2xl card-shadow border border-outline-variant/30">

      <!-- Column headers -->
      <div class="hidden sm:grid grid-cols-[1fr_1fr_auto] gap-md px-lg py-sm border-b border-outline-variant/30">
        <p class="font-inter text-label-caps text-on-surface-variant uppercase tracking-widest">Date</p>
        <p class="font-inter text-label-caps text-on-surface-variant uppercase tracking-widest">Recipient / Sender</p>
        <p class="font-inter text-label-caps text-on-surface-variant uppercase tracking-widest text-right">Amount</p>
      </div>

      <!-- Loading -->
      <div v-if="walletStore.loading" class="p-lg space-y-md">
        <div v-for="i in 6" :key="i" class="flex items-center gap-md animate-pulse">
          <div class="w-10 h-10 rounded-full bg-surface-container-high flex-shrink-0"></div>
          <div class="flex-1 space-y-xs">
            <div class="h-3 bg-surface-container-high rounded w-32"></div>
            <div class="h-3 bg-surface-container-high rounded w-20"></div>
          </div>
          <div class="h-4 bg-surface-container-high rounded w-20"></div>
        </div>
      </div>

      <!-- Empty -->
      <div
        v-else-if="!filtered.length"
        class="flex flex-col items-center py-xl text-on-surface-variant p-lg"
      >
        <span class="material-symbols-outlined text-[48px] mb-md opacity-40">receipt_long</span>
        <p class="font-manrope font-semibold text-body-md">No transactions found</p>
        <p class="text-body-sm mt-xs">Try adjusting your filters</p>
      </div>

      <!-- List -->
      <div v-else class="divide-y divide-outline-variant/30">
        <div
          v-for="tx in paginated"
          :key="tx.transactionId"
          class="flex items-center justify-between px-lg py-md hover:bg-surface-container/50 transition-colors"
        >
          <!-- Avatar + label -->
          <div class="flex items-center gap-md flex-1 min-w-0">
            <div :class="['w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 text-[11px] font-bold font-manrope', getAvatarClass(tx)]">
              {{ getInitials(tx) }}
            </div>
            <div class="min-w-0">
              <p class="font-manrope font-semibold text-body-md text-on-surface truncate">
                {{ getLabel(tx) }}
              </p>
              <p class="text-body-sm text-on-surface-variant">
                {{ formatRelativeDate(tx.createdAt) }}, {{ formatTime(tx.createdAt) }}
              </p>
            </div>
          </div>

          <!-- Amount + status badge -->
          <div class="text-right flex-shrink-0 ml-md">
            <p :class="['font-manrope font-bold text-body-md', isMinus(tx) ? 'text-error' : 'text-on-secondary-container']">
              {{ isMinus(tx) ? '−' : '+' }}{{ formatCurrency(tx.amount) }}
            </p>
            <span :class="[
              'inline-block text-[10px] font-bold uppercase tracking-wider px-xs py-[2px] rounded-full',
              tx.status === 'SUCCESS' ? 'bg-secondary-container text-on-secondary-container' :
              tx.status === 'FAILED'  ? 'bg-error-container text-error' :
              'bg-surface-container-high text-on-surface-variant',
            ]">{{ tx.status }}</span>
          </div>
        </div>
      </div>

      <!-- Pagination -->
      <div
        v-if="totalPages > 1"
        class="flex items-center justify-between px-lg py-md border-t border-outline-variant/30"
      >
        <p class="text-body-sm text-on-surface-variant font-inter">
          Showing {{ (currentPage - 1) * pageSize + 1 }} to
          {{ Math.min(currentPage * pageSize, filtered.length) }}
          of {{ filtered.length }} entries
        </p>
        <div class="flex items-center gap-xs">
          <button
            @click="currentPage--"
            :disabled="currentPage === 1"
            class="w-8 h-8 rounded-lg border border-outline-variant flex items-center justify-center hover:bg-surface-container transition-colors disabled:opacity-40"
          >
            <span class="material-symbols-outlined text-[18px]">chevron_left</span>
          </button>

          <button
            v-for="p in visiblePages"
            :key="p"
            @click="currentPage = p"
            :class="[
              'w-8 h-8 rounded-lg font-manrope font-bold text-body-sm transition-all',
              p === currentPage
                ? 'bg-primary text-on-primary'
                : 'border border-outline-variant hover:bg-surface-container text-on-surface-variant',
            ]"
          >{{ p }}</button>

          <button
            @click="currentPage++"
            :disabled="currentPage === totalPages"
            class="w-8 h-8 rounded-lg border border-outline-variant flex items-center justify-center hover:bg-surface-container transition-colors disabled:opacity-40"
          >
            <span class="material-symbols-outlined text-[18px]">chevron_right</span>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useAuthStore }             from '@/stores/auth.store.js'
import { useWalletStore }           from '@/stores/wallet.store.js'
import { formatCurrency }           from '@/utils/formatCurrency.js'
import { formatRelativeDate, formatTime } from '@/utils/formatDate.js'

const auth        = useAuthStore()
const walletStore = useWalletStore()

const search       = ref('')
const statusFilter = ref('')
const typeFilter   = ref('')
const currentPage  = ref(1)
const pageSize     = 10

onMounted(async () => {
  await walletStore.fetchBalance()
  await walletStore.fetchHistory()
})

// ── Filtering ─────────────────────────────────────────────────────────────────
const filtered = computed(() =>
  walletStore.transactions.filter(tx => {
    const q = search.value.toLowerCase()

    const matchSearch = !q ||
      tx.senderName?.toLowerCase().includes(q)   ||
      tx.receiverName?.toLowerCase().includes(q) ||
      String(tx.amount).includes(q)              ||
      String(tx.transactionId).includes(q)

    const matchStatus = !statusFilter.value || tx.status === statusFilter.value

    const matchType = !typeFilter.value ||
      (typeFilter.value === 'SEND'     && tx.type === 'SEND'    && tx.senderWalletId === auth.walletId) ||
      (typeFilter.value === 'RECEIVE'  && tx.type === 'SEND'    && tx.receiverWalletId === auth.walletId) ||
      (typeFilter.value === 'WITHDRAW' && tx.type === 'WITHDRAW') ||
      (typeFilter.value === 'DEPOSIT'  && tx.type === 'DEPOSIT')   // ← new

    return matchSearch && matchStatus && matchType
  })
)

// ── Pagination ────────────────────────────────────────────────────────────────
const totalPages   = computed(() => Math.ceil(filtered.value.length / pageSize))
const paginated    = computed(() =>
  filtered.value.slice((currentPage.value - 1) * pageSize, currentPage.value * pageSize)
)
const visiblePages = computed(() => {
  const pages = []
  for (let i = 1; i <= Math.min(totalPages.value, 5); i++) pages.push(i)
  return pages
})

// ── Display helpers ───────────────────────────────────────────────────────────

/**
 * Whether this transaction is money leaving the user's wallet.
 * DEPOSIT is always incoming (+), so it is intentionally excluded.
 */
const isMinus = (tx) =>
  tx.type === 'WITHDRAW' ||
  (tx.type === 'SEND' && tx.senderWalletId === auth.walletId)

/**
 * Human-readable label for the transaction row.
 * DEPOSIT: senderWallet is null by design — funds come from Paystack, not a peer.
 */
const getLabel = (tx) => {
  if (tx.type === 'DEPOSIT')  return 'Paystack Top Up'
  if (tx.type === 'WITHDRAW') return 'Withdrawal'
  if (tx.senderWalletId === auth.walletId) return `To ${tx.receiverName ?? 'Unknown'}`
  return `From ${tx.senderName ?? 'Unknown'}`
}

/**
 * 1–2 letter initials shown in the avatar circle.
 * DEPOSIT: "PS" (Paystack).  WITHDRAW: "W".
 */
const getInitials = (tx) => {
  if (tx.type === 'DEPOSIT')  return 'PS'
  if (tx.type === 'WITHDRAW') return 'W'
  const name = tx.senderWalletId === auth.walletId ? tx.receiverName : tx.senderName
  return (name ?? '?')
    .trim()
    .split(/\s+/)
    .map(n => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase() || '?'
}

/**
 * Tailwind classes for the avatar background/text.
 * Each transaction type gets a distinct colour so they're instantly recognisable.
 */
const getAvatarClass = (tx) => {
  if (tx.type === 'DEPOSIT')  return 'bg-tertiary-container text-on-tertiary-container'
  if (tx.type === 'WITHDRAW') return 'bg-surface-container-high text-on-surface-variant'
  if (isMinus(tx))            return 'bg-error-container text-error'
  return 'bg-secondary-container text-on-secondary-container'
}

// ── CSV Export ────────────────────────────────────────────────────────────────
function exportCSV() {
  const headers = ['ID', 'Type', 'From', 'To', 'Amount (ZAR)', 'Status', 'Date']
  const rows = walletStore.transactions.map(tx => [
    tx.transactionId,
    tx.type,
    tx.type === 'DEPOSIT'  ? 'Paystack'         : (tx.senderName   ?? ''),
    tx.type === 'WITHDRAW' ? 'External account' : (tx.receiverName ?? ''),
    tx.amount,
    tx.status,
    tx.createdAt,
  ])
  const csv  = [headers, ...rows].map(r => r.join(',')).join('\n')
  const blob = new Blob([csv], { type: 'text/csv' })
  const url  = URL.createObjectURL(blob)
  const a    = document.createElement('a')
  a.href     = url
  a.download = `nyukzin-transactions-${Date.now()}.csv`
  a.click()
  URL.revokeObjectURL(url)
}
</script>