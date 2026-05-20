<template>
  <header
    class="h-16 bg-surface-container-lowest border-b border-outline-variant/30 fixed top-0 z-50 card-shadow
      left-0 right-0
      lg:left-60"
    :class="{ 'max-lg:hidden': isAuthRoute }" 
  >
    <div class="flex justify-between items-center h-full px-lg">

      <!-- Logo — mobile/tablet only (sidebar has it on desktop) -->
      <router-link
        :to="isAdmin ? '/admin' : '/dashboard'"
        class="flex items-center gap-sm lg:hidden"
      >
        <div class="w-9 h-9 bg-primary-container rounded-xl flex items-center justify-center">
          <span class="material-symbols-outlined text-secondary-fixed text-[20px]"
            style="font-variation-settings: 'FILL' 1">account_balance_wallet</span>
        </div>
        <span class="font-manrope font-extrabold text-body-lg text-primary tracking-tight">
          Nyukzin Wallet
        </span>
      </router-link>

      <!-- Desktop: empty left side (logo lives in sidebar) -->
      <div class="hidden lg:block" />

      <!-- Right side -->
      <div class="flex items-center gap-sm">

        <!-- Role badge — desktop only (sidebar already shows it on desktop) -->
        <div
          v-if="isAdmin"
          class="hidden lg:flex items-center gap-xs bg-primary-container text-on-primary-container text-[10px] font-bold uppercase tracking-wider px-sm py-xs rounded-full"
        >
          <span class="material-symbols-outlined text-[12px]">shield</span>
          Admin
        </div>
        <div
          v-else
          class="hidden lg:flex items-center gap-xs bg-secondary-container text-on-secondary-container text-[10px] font-bold uppercase tracking-wider px-sm py-xs rounded-full"
        >
          <span class="material-symbols-outlined text-[12px]">person</span>
          User
        </div>

        <!-- ── Mobile / tablet only ─────────────────────────────────────── -->

        <!-- User initials avatar -->
        <div
          class="lg:hidden w-9 h-9 rounded-full bg-primary-container flex items-center justify-center flex-shrink-0 cursor-default"
          :title="userName"
        >
          <span class="font-manrope font-extrabold text-on-primary-container text-[13px] leading-none select-none">
            {{ initials }}
          </span>
        </div>

        <!-- Logout button -->
        <button
          class="lg:hidden w-9 h-9 rounded-full flex items-center justify-center text-on-surface-variant hover:bg-error-container hover:text-error transition-colors"
          :title="`Sign out ${userName}`"
          @click="logout"
        >
          <span class="material-symbols-outlined text-[20px]">logout</span>
        </button>

      </div>
    </div>
  </header>
</template>

<script setup>
import { computed } from 'vue'
import { useAuthStore } from '@/stores/auth.store.js'
import { useAuth } from '@/composables/useAuth.js'
import { useRoute }     from 'vue-router' 

const auth            = useAuthStore()
const { logout }      = useAuth()
const route           = useRoute()

const AUTH_ROUTES = new Set(['Login', 'Register', 'ForgotPassword', 'ResetPassword', 'VerifyEmail'])

const isAuthRoute = computed(() => AUTH_ROUTES.has(route.name))  

const isAdmin = computed(() => auth.isAdmin)
const userName = auth.userName

const initials = computed(() =>
  (userName || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map(w => w[0].toUpperCase())
    .join('')
)
</script>