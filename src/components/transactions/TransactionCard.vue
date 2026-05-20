<template>
  <div class="flex items-center justify-between py-md border-b border-outline-variant/30 last:border-0">
    <!-- Left: icon + info -->
    <div class="flex items-center gap-md">
      <!-- Transaction type icon -->
      <div :class="[
        'w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0',
        isSend     ? 'bg-error-container text-error' : '',
        isReceived ? 'bg-secondary-container text-on-secondary-container' : '',
        isWithdraw ? 'bg-surface-container-high text-on-surface-variant' : '',
      ]">
        <span class="material-symbols-outlined text-[20px]">
          {{ isSend ? 'arrow_upward' : isReceived ? 'arrow_downward' : 'logout' }}
        </span>
      </div>

      <!-- Name + date -->
      <div>
        <p class="font-manrope font-semibold text-body-md text-on-surface">
          {{ label }}
        </p>
        <p class="text-body-sm text-on-surface-variant">
          {{ formatRelativeDate(tx.createdAt) }} · {{ formatTime(tx.createdAt) }}
        </p>
      </div>
    </div>

    <!-- Right: amount + status -->
    <div class="text-right flex-shrink-0">
      <p :class="[
        'font-manrope font-bold text-body-md',
        isSend || isWithdraw ? 'text-error' : 'text-on-secondary-container',
      ]">
        {{ isSend || isWithdraw ? '-' : '+' }}{{ formatCurrency(tx.amount) }}
      </p>
      <span :class="[
        'inline-block px-xs py-[2px] rounded-full text-[10px] font-bold uppercase tracking-wider',
        tx.status === 'SUCCESS' ? 'bg-secondary-container text-on-secondary-container' : '',
        tx.status === 'FAILED'  ? 'bg-error-container text-error' : '',
        tx.status === 'PENDING' ? 'bg-surface-container-high text-on-surface-variant' : '',
      ]">
        {{ tx.status }}
      </span>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useAuthStore } from '@/stores/auth.store.js'
import { formatCurrency } from '@/utils/formatCurrency.js'
import { formatRelativeDate, formatTime } from '@/utils/formatDate.js'

const props  = defineProps({ tx: { type: Object, required: true } })
const auth   = useAuthStore()

const isSend     = computed(() => props.tx.type === 'SEND' && props.tx.senderWalletId === auth.walletId)
const isReceived = computed(() => props.tx.type === 'SEND' && props.tx.receiverWalletId === auth.walletId)
const isWithdraw = computed(() => props.tx.type === 'WITHDRAW')

const label = computed(() => {
  if (isWithdraw.value)  return 'Withdrawal'
  if (isSend.value)      return `To ${props.tx.receiverName}`
  if (isReceived.value)  return `From ${props.tx.senderName}`
  return 'Transaction'
})
</script>