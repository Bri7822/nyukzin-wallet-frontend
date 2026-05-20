<template>
  <!-- Header: visible on lg+ only -->
  <header class="hidden lg:flex h-16 bg-surface-container-lowest border-b border-outline-variant/30
    fixed top-0 left-0 right-0 z-50 card-shadow items-center justify-between px-lg">

    <!-- Logo -->
    <router-link to="/" class="flex items-center gap-sm">
      <div class="w-9 h-9 bg-primary-container rounded-xl flex items-center justify-center">
        <span
          class="material-symbols-outlined text-secondary-fixed text-[20px]"
          style="font-variation-settings: 'FILL' 1"
        >account_balance_wallet</span>
      </div>
      <span class="font-manrope font-extrabold text-body-lg text-primary tracking-tight">
        Nyukzin Wallet
      </span>
    </router-link>

    <!-- Sign In + Sign Up -->
    <div class="flex items-center gap-sm">
      <router-link
        to="/login"
        class="flex items-center gap-xs px-md py-xs text-body-sm font-semibold
               text-secondary border border-secondary/40 rounded-lg
               hover:bg-secondary-container transition-colors"
      >
        <span class="material-symbols-outlined text-[15px]">login</span>
        Sign In
      </router-link>
      <router-link
        to="/register"
        class="flex items-center gap-xs px-md py-xs text-body-sm font-semibold
               text-on-secondary bg-secondary rounded-lg hover:opacity-90 transition-opacity"
      >
        <span class="material-symbols-outlined text-[15px]">person_add</span>
        Sign Up
      </router-link>
    </div>

  </header>

  <main class="min-h-screen bg-background lg:pt-16">
    <RouterView />
  </main>
</template>