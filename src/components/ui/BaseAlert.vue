<template>
  <Transition name="alert">
    <div
      v-if="visible"
      :class="[
        'flex items-start gap-sm p-md rounded-lg text-body-sm font-semibold',
        type === 'success' ? 'bg-secondary-container text-on-secondary-container' : '',
        type === 'error'   ? 'bg-error-container text-on-error-container' : '',
        type === 'info'    ? 'bg-surface-container text-on-surface-variant' : '',
      ]"
    >
      <span class="material-symbols-outlined text-[20px] flex-shrink-0 mt-[1px]">
        {{ type === 'success' ? 'check_circle' : type === 'error' ? 'error' : 'info' }}
      </span>
      <span class="flex-1">{{ message }}</span>

      <button
        class="ml-auto text-current opacity-60 hover:opacity-100 flex-shrink-0 transition-opacity"
        @click="dismiss"
      >
        <span class="material-symbols-outlined text-[18px]">close</span>
      </button>
    </div>
  </Transition>
</template>

<script setup>
import { ref, watch, onUnmounted } from 'vue'

const props = defineProps({
  message:     { type: String, default: null },
  type:        { type: String, default: 'error' }, // error | success | info
  dismissible: { type: Boolean, default: true },
  duration:    { type: Number, default: 5000 },    // ms before auto-dismiss
})

const emit = defineEmits(['dismiss'])

const visible       = ref(false)
const progressWidth = ref(100)

let hideTimer     = null
let progressTimer = null

// Watch the message prop — whenever it changes to a non-empty value, show + start timer
watch(() => props.message, (val) => {
  clearTimers()

  if (!val) {
    visible.value       = false
    progressWidth.value = 100
    return
  }

  visible.value       = true
  progressWidth.value = 100

  // Animate progress bar from 100% → 0% over duration
  const step     = 100 / (props.duration / 100)
  progressTimer  = setInterval(() => {
    progressWidth.value = Math.max(0, progressWidth.value - step)
  }, 100)

  // Auto-dismiss after duration
  hideTimer = setTimeout(() => {
    dismiss()
  }, props.duration)

}, { immediate: true })

function dismiss() {
  clearTimers()
  visible.value = false
  emit('dismiss')
}

function clearTimers() {
  if (hideTimer)    { clearTimeout(hideTimer);  hideTimer    = null }
  if (progressTimer){ clearInterval(progressTimer); progressTimer = null }
}

onUnmounted(clearTimers)
</script>

<style scoped>
.alert-enter-active { transition: all 0.25s ease; }
.alert-leave-active { transition: all 0.2s ease; }
.alert-enter-from, .alert-leave-to { opacity: 0; transform: translateY(-6px); }

div { position: relative; overflow: hidden; }
</style>