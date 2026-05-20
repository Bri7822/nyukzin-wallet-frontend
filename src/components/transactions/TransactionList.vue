<template>
  <div>
    <!-- Loading -->
    <div v-if="loading" class="space-y-md py-md">
      <div v-for="i in 4" :key="i"
        class="flex items-center gap-md animate-pulse">
        <div class="w-10 h-10 rounded-full bg-surface-container-high flex-shrink-0"></div>
        <div class="flex-1 space-y-xs">
          <div class="h-3 bg-surface-container-high rounded w-32"></div>
          <div class="h-3 bg-surface-container-high rounded w-20"></div>
        </div>
        <div class="h-4 bg-surface-container-high rounded w-16"></div>
      </div>
    </div>

    <!-- Empty state -->
    <div v-else-if="!transactions.length"
      class="flex flex-col items-center py-xl text-on-surface-variant">
      <span class="material-symbols-outlined text-[48px] mb-md opacity-40">receipt_long</span>
      <p class="font-manrope font-semibold text-body-md">No transactions yet</p>
      <p class="text-body-sm mt-xs">Your transaction history will appear here</p>
    </div>

    <!-- Transaction list -->
    <div v-else>
      <TransactionCard
        v-for="tx in displayed"
        :key="tx.transactionId"
        :tx="tx"
      />

      <!-- View all link -->
      <div v-if="limit && transactions.length > limit" class="pt-md text-center">
        <router-link
          to="/history"
          class="text-secondary font-semibold text-body-sm hover:underline"
        >
          View all {{ transactions.length }} transactions →
        </router-link>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import TransactionCard from './TransactionCard.vue'

const props = defineProps({
  transactions: { type: Array, default: () => [] },
  loading:      { type: Boolean, default: false },
  limit:        { type: Number, default: null },
})

const displayed = computed(() =>
  props.limit ? props.transactions.slice(0, props.limit) : props.transactions
)
</script>