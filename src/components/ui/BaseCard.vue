<template>
  <div
    :class="[
      'bg-surface-container-lowest rounded-xl border border-outline-variant/30',
      shadow ? 'card-shadow' : '',
      hover ? 'card-shadow-hover transition-base cursor-pointer' : '',
      padding ? 'p-lg' : '',
    ]"
  >
    <slot />
  </div>
</template>

<script setup>
defineProps({
  shadow:  { type: Boolean, default: true },
  hover:   { type: Boolean, default: false },
  padding: { type: Boolean, default: true },
})
</script>