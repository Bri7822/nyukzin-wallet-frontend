<template>
  <Transition name="notif">
    <div
      v-if="notification"
      class="fixed top-20 right-4 z-[100] max-w-[320px] w-full"
    >
      <div :class="[
        'flex items-center gap-sm px-md py-sm rounded-xl card-shadow border font-inter text-body-sm font-semibold',
        notification.type === 'success'
          ? 'bg-surface-container-lowest border-secondary-fixed-dim text-on-secondary-container'
          : 'bg-surface-container-lowest border-outline-variant text-on-surface-variant',
      ]">
        <!-- Animated pulse dot -->
        <span class="relative flex h-2 w-2 flex-shrink-0">
          <span :class="[
            'animate-ping absolute inline-flex h-full w-full rounded-full opacity-75',
            notification.type === 'success' ? 'bg-secondary' : 'bg-outline',
          ]"></span>
          <span :class="[
            'relative inline-flex rounded-full h-2 w-2',
            notification.type === 'success' ? 'bg-secondary' : 'bg-outline',
          ]"></span>
        </span>
        <span class="flex-1">{{ notification.message }}</span>
        <button
          @click="$emit('dismiss')"
          class="text-on-surface-variant/50 hover:text-on-surface transition-colors flex-shrink-0"
        >
          <span class="material-symbols-outlined text-[16px]">close</span>
        </button>
      </div>
    </div>
  </Transition>
</template>

<script setup>
defineProps({
  notification: { type: Object, default: null },
})
defineEmits(['dismiss'])
</script>

<style scoped>
.notif-enter-active { transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1); }
.notif-leave-active { transition: all 0.2s ease; }
.notif-enter-from   { opacity: 0; transform: translateX(100%); }
.notif-leave-to     { opacity: 0; transform: translateX(100%); }
</style>