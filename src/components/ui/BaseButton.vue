<template>
  <button
    :type="type"
    :disabled="disabled || loading"
    :class="[
      'inline-flex items-center justify-center gap-2 font-semibold rounded-lg transition-all active:scale-[0.98] duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2',
      sizeClasses,
      variantClasses,
      (disabled || loading) ? 'opacity-60 cursor-not-allowed' : '',
    ]"
    @click="$emit('click')"
  >
    <!-- Loading spinner -->
    <span v-if="loading" class="material-symbols-outlined animate-spin text-[18px]">refresh</span>
    <!-- Icon left -->
    <span v-if="icon && !loading" class="material-symbols-outlined text-[20px]">{{ icon }}</span>
    <!-- Slot content -->
    <slot />
    <!-- Icon right -->
    <span v-if="iconRight" class="material-symbols-outlined text-[20px]">{{ iconRight }}</span>
  </button>
</template>

<script setup>
defineProps({
  type:      { type: String, default: 'button' },
  variant:   { type: String, default: 'primary' },  // primary | secondary | ghost | danger
  size:      { type: String, default: 'md' },        // sm | md | lg
  icon:      { type: String, default: null },
  iconRight: { type: String, default: null },
  loading:   { type: Boolean, default: false },
  disabled:  { type: Boolean, default: false },
})
defineEmits(['click'])

// Computed classes based on variant
const variantClasses = {
  primary:   'bg-primary text-on-primary hover:bg-primary/90 focus:ring-primary/30',
  secondary: 'bg-secondary text-on-secondary hover:bg-secondary/90 focus:ring-secondary/30',
  ghost:     'bg-transparent border border-outline-variant text-on-surface hover:bg-surface-container focus:ring-outline/30',
  danger:    'bg-error text-on-error hover:bg-error/90 focus:ring-error/30',
  teal:      'bg-secondary-fixed text-on-secondary-container hover:bg-secondary-fixed-dim focus:ring-secondary/30',
}[defineProps.variant]

const sizeClasses = {
  sm: 'px-sm py-xs text-body-sm',
  md: 'px-lg py-md text-body-md',
  lg: 'px-xl py-md text-body-lg',
}[defineProps.size]
</script>