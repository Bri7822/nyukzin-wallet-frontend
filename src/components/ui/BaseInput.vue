<template>
  <div class="space-y-xs">
    <!-- Label -->
    <label
      v-if="label"
      :for="inputId"
      class="block font-inter text-label-caps text-on-surface-variant uppercase tracking-widest"
    >{{ label }}</label>

    <!-- Input wrapper -->
    <div class="relative flex items-center">

      <!-- Left icon — absolutely positioned, vertically centred -->
      <span
        v-if="icon"
        class="material-symbols-outlined absolute left-[0.875rem] top-1/2 -translate-y-1/2 text-outline text-[20px] pointer-events-none select-none"
      >{{ icon }}</span>

      <!-- Input -->
      <input
        :id="inputId"
        :type="inputType"
        :value="modelValue"
        :placeholder="placeholder"
        :disabled="disabled"
        :class="[
          'w-full py-sm',
          'bg-surface-container-low border border-outline-variant rounded-lg',
          'font-inter text-body-md text-on-surface',
          'placeholder:text-on-surface-variant/40',
          'transition-all outline-none',
          'focus:border-secondary-fixed-dim focus:ring-2 focus:ring-secondary-fixed-dim/20',
          // Icon present: left padding = icon width (20px) + left offset (14px) + gap (10px) = ~44px = 2.75rem
          icon ? 'pl-[2.75rem]' : 'pl-md',
          hasRightSlot ? 'pr-[2.75rem]' : 'pr-md',
          error    ? 'border-error focus:border-error focus:ring-error/20' : '',
          disabled ? 'opacity-50 cursor-not-allowed' : '',
        ]"
        @input="$emit('update:modelValue', $event.target.value)"
        @blur="$emit('blur')"
      />

      <!-- Right slot — password toggle button etc. -->
      <div v-if="hasRightSlot" class="absolute right-[0.875rem] top-1/2 -translate-y-1/2">
        <slot name="right" />
      </div>
    </div>

    <!-- Error message -->
    <p v-if="error" class="text-body-sm text-error flex items-center gap-xs">
      <span class="material-symbols-outlined text-[16px]">error</span>
      {{ error }}
    </p>
  </div>
</template>

<script setup>
import { computed, useSlots } from 'vue'

const props = defineProps({
  id:           { type: String, default: null },
  label:        { type: String, default: null },
  modelValue:   { type: [String, Number], default: '' },
  type:         { type: String, default: 'text' },
  placeholder:  { type: String, default: '' },
  icon:         { type: String, default: null },
  error:        { type: String, default: null },
  disabled:     { type: Boolean, default: false },
  showPassword: { type: Boolean, default: false },
})

defineEmits(['update:modelValue', 'blur'])

const slots      = useSlots()
const hasRightSlot = computed(() => !!slots.right)

// Stable ID: use provided id or generate one
const inputId = computed(() =>
  props.id || `input-${Math.random().toString(36).slice(2, 8)}`
)

// Toggle between password and text when showPassword changes
const inputType = computed(() =>
  props.type === 'password'
    ? (props.showPassword ? 'text' : 'password')
    : props.type
)
</script>