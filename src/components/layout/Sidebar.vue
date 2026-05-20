<template>
  <!-- ── Mobile / Tablet: bottom bar ──────────────────────────────────────── -->
  <nav class="lg:hidden fixed bottom-0 left-0 right-0 bg-surface-container-lowest border-t border-outline-variant/30 z-50 card-shadow">
    <div class="flex items-center justify-around py-sm px-container-padding">
      <router-link
        v-for="link in links"
        :key="link.to"
        :to="link.to"
        class="flex flex-col items-center gap-[2px] min-w-[52px]"
        :class="$route.path === link.to ? 'text-primary' : 'text-on-surface-variant'"
      >
        <span
          class="material-symbols-outlined text-[24px]"
          :class="$route.path === link.to ? 'text-primary' : 'text-on-surface-variant'"
          :style="$route.path === link.to ? `font-variation-settings: 'FILL' 1` : ''"
        >{{ link.icon }}</span>
        <span class="text-[10px] font-bold uppercase tracking-wider">{{ link.label }}</span>
      </router-link>
    </div>
  </nav>

  <!-- ── Desktop: left sidebar ─────────────────────────────────────────────── -->
  <aside class="hidden lg:flex flex-col fixed left-0 top-0 h-screen w-60 bg-surface-container-lowest border-r border-outline-variant/30 z-[60]">

    <!-- Logo — h-16 matches navbar height so they align perfectly -->
    <div class="h-16 flex items-center px-lg border-b border-outline-variant/30 flex-shrink-0">
      <router-link :to="isAdmin ? '/admin' : '/dashboard'" class="flex items-center gap-sm">
        <div class="w-9 h-9 bg-primary-container rounded-xl flex items-center justify-center flex-shrink-0">
          <span class="material-symbols-outlined text-secondary-fixed text-[20px]"
            style="font-variation-settings: 'FILL' 1">account_balance_wallet</span>
        </div>
        <span class="font-manrope font-extrabold text-body-lg text-primary tracking-tight">
          Nyukzin Wallet
        </span>
      </router-link>
    </div>

    <!-- User info -->
    <div class="px-lg py-md border-b border-outline-variant/30 flex-shrink-0">
      <div class="flex items-center gap-sm">
        <div class="w-9 h-9 rounded-full bg-primary-container flex items-center justify-center flex-shrink-0">
          <span class="material-symbols-outlined text-secondary-fixed text-[18px]">person</span>
        </div>
        <div class="min-w-0">
          <p class="font-manrope font-bold text-body-sm text-on-surface truncate">{{ userName }}</p>
          <p class="text-[11px] text-on-surface-variant truncate">{{ userEmail }}</p>
        </div>
      </div>
      <div v-if="isAdmin"
        class="mt-sm inline-flex items-center gap-xs bg-primary-container text-on-primary-container text-[10px] font-bold uppercase tracking-wider px-sm py-xs rounded-full">
        <span class="material-symbols-outlined text-[12px]">shield</span>
        Admin
      </div>
    </div>

    <!-- Nav links -->
    <nav class="flex-1 overflow-y-auto px-md py-lg space-y-xs">
      <router-link
        v-for="link in links"
        :key="link.to"
        :to="link.to"
        class="flex items-center gap-sm px-md py-sm rounded-xl text-body-sm font-semibold transition-colors"
        :class="$route.path === link.to
          ? 'bg-primary-container text-on-primary-container'
          : 'text-on-surface-variant hover:bg-surface-container hover:text-on-surface'"
      >
        <span class="material-symbols-outlined text-[20px]"
          :style="$route.path === link.to ? `font-variation-settings: 'FILL' 1` : ''"
        >{{ link.icon }}</span>
        {{ link.label }}
      </router-link>
    </nav>

    <!-- Logout at bottom -->
    <div class="px-md py-md border-t border-outline-variant/30 flex-shrink-0">
      <button @click="logout"
        class="w-full flex items-center gap-sm px-md py-sm rounded-xl text-body-sm font-semibold text-on-surface-variant hover:bg-error-container hover:text-error transition-colors">
        <span class="material-symbols-outlined text-[20px]">logout</span>
        Logout
      </button>
      <p class="text-[11px] text-on-surface-variant/40 font-inter mt-sm px-md">Nyukzin Wallet v1.0</p>
    </div>
  </aside>
</template>

<script setup>
import { useAuthStore } from '@/stores/auth.store.js'
import { useAuth } from '@/composables/useAuth.js'

const auth       = useAuthStore()
const { logout } = useAuth()
const isAdmin    = auth.isAdmin
const userName   = auth.userName
const userEmail  = auth.userEmail

const userLinks = [
  { to: '/dashboard', label: 'Dashboard', icon: 'home' },
  { to: '/transfer',  label: 'Send',      icon: 'send' },
  { to: '/receive',   label: 'Receive',   icon: 'qr_code' },
  { to: '/topup',     label: 'Top Up',    icon: 'add_card' },
  { to: '/withdraw',  label: 'Withdraw',  icon: 'outbox' },
  { to: '/history',   label: 'History',   icon: 'history' },
]

const adminLinks = [
  { to: '/admin',              label: 'Dashboard',    icon: 'dashboard' },
  { to: '/admin/users',        label: 'Users',        icon: 'group' },
  { to: '/admin/transactions', label: 'Transactions', icon: 'receipt_long' },
]

const links = isAdmin ? adminLinks : userLinks
</script>