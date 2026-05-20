<template>
  <!-- ── Mobile-only fixed navbar (home page only) ─────────────────────── -->
  <header class="mobile-nav h-16 bg-surface-container-lowest border-b border-outline-variant/30 fixed top-0 left-0 right-0 z-50 card-shadow items-center px-lg">
    <div class="flex items-center justify-between w-full">
      <div class="flex items-center gap-sm">
        <div class="w-9 h-9 bg-primary-container rounded-xl flex items-center justify-center">
          <span
            class="material-symbols-outlined text-secondary-fixed text-[20px]"
            style="font-variation-settings: 'FILL' 1"
          >account_balance_wallet</span>
        </div>
        <span class="font-manrope font-extrabold text-body-lg text-primary tracking-tight">
          Nyukzin Wallet
        </span>
      </div>

      <div class="flex items-center gap-xs">
        <router-link
          to="/login"
          class="px-sm py-xs text-body-sm font-semibold text-secondary border border-secondary/50
                 rounded-lg hover:bg-secondary-container transition-colors"
        >
          Sign In
        </router-link>
        <router-link
          to="/register"
          class="px-sm py-xs text-body-sm font-semibold text-on-secondary bg-secondary
                 rounded-lg hover:opacity-90 transition-opacity"
        >
          Sign Up
        </router-link>
      </div>
    </div>
  </header>

  <!-- ── Page wrapper ──────────────────────────────────────────────────── -->
  <div class="min-h-screen bg-background flex flex-col pt-16 lg:pt-0">

    <main class="flex-1 flex flex-col items-center justify-center gap-xl p-gutter py-xl">

      <!-- Hero -->
      <div class="text-center max-w-lg">
        <p class="text-body-md text-on-surface-variant">
          Demo digital wallet — sign in with any test account below to explore
          the system as a regular user or as an admin.
        </p>
      </div>

      <!-- Credentials card -->
      <div
        class="w-full max-w-xl bg-surface-container-lowest rounded-2xl
               border border-outline-variant/40 shadow-card overflow-hidden"
      >
        <!-- Card header -->
        <div class="px-xl py-md border-b border-outline-variant/30 flex items-center gap-sm">
          <span class="material-symbols-outlined text-secondary text-[20px]">vpn_key</span>
          <span class="font-manrope font-bold text-body-md text-on-surface">
            Test Credentials
          </span>
        </div>

        <!-- Shared password notice -->
        <div
          class="px-xl py-sm bg-secondary-container/25 border-b border-outline-variant/20
                 flex items-center gap-sm"
        >
          <span class="material-symbols-outlined text-on-secondary-container text-[16px]">lock</span>
          <span class="text-body-sm text-on-secondary-container">
            Shared password for all accounts:&nbsp;
            <code
              class="font-mono font-bold bg-surface-container px-xs py-[2px] rounded text-on-surface"
            >Password123!</code>
          </span>
        </div>

        <!-- Account rows -->
        <div class="divide-y divide-outline-variant/20">

          <!-- Admin accounts -->
          <div
            v-for="admin in adminUsers"
            :key="admin.email"
            class="px-xl py-md flex items-center justify-between gap-md"
          >
            <div class="flex items-center gap-sm min-w-0">
              <div
                class="w-9 h-9 rounded-full bg-primary-container flex items-center
                       justify-center flex-shrink-0"
              >
                <span class="material-symbols-outlined text-[15px] text-on-primary-container">
                  shield
                </span>
              </div>
              <div class="min-w-0">
                <p class="text-body-sm font-semibold text-on-surface truncate">
                  {{ admin.email }}
                </p>
                <div class="flex items-center gap-xs mt-[3px]">
                  <span
                    class="text-[10px] font-bold uppercase tracking-wider
                           text-on-primary-container bg-primary-container/80
                           px-xs py-[2px] rounded-full"
                  >Admin</span>
                  <span class="text-[11px] text-on-surface-variant">{{ admin.name }}</span>
                </div>
              </div>
            </div>
            <button
              class="flex-shrink-0 flex items-center gap-xs px-sm py-xs text-body-sm
                     font-semibold text-secondary border border-secondary/30 rounded-lg
                     hover:bg-secondary-container transition-colors"
              @click="copyEmail(admin.email)"
            >
              <span class="material-symbols-outlined text-[14px]">content_copy</span>
              Copy
            </button>
          </div>

          <!-- Loading skeleton -->
          <template v-if="loadingUsers">
            <div
              v-for="i in 3"
              :key="i"
              class="px-xl py-md flex items-center gap-md animate-pulse"
            >
              <div class="w-9 h-9 rounded-full bg-surface-container-high flex-shrink-0"></div>
              <div class="flex-1 space-y-xs">
                <div class="h-3 bg-surface-container-high rounded w-40"></div>
                <div class="h-3 bg-surface-container-high rounded w-28"></div>
              </div>
            </div>
          </template>

          <!-- Regular user accounts -->
          <div
            v-else
            v-for="user in regularUsers"
            :key="user.email"
            class="px-xl py-md flex items-center justify-between gap-md"
          >
            <div class="flex items-center gap-sm min-w-0">
              <div
                class="w-9 h-9 rounded-full bg-secondary-container flex items-center
                       justify-center flex-shrink-0"
              >
                <span
                  class="text-on-secondary-container font-manrope font-bold
                         text-[11px] leading-none select-none"
                >{{ initials(user.name) }}</span>
              </div>
              <div class="min-w-0">
                <p class="text-body-sm font-semibold text-on-surface truncate">
                  {{ user.email }}
                </p>
                <div class="flex items-center gap-xs mt-[3px]">
                  <span
                    class="text-[10px] font-bold uppercase tracking-wider
                           text-on-secondary-container bg-secondary-container/60
                           px-xs py-[2px] rounded-full"
                  >User</span>
                  <span class="text-[11px] text-on-surface-variant">{{ user.name }}</span>
                </div>
              </div>
            </div>
            <button
              class="flex-shrink-0 flex items-center gap-xs px-sm py-xs text-body-sm
                     font-semibold text-secondary border border-secondary/30 rounded-lg
                     hover:bg-secondary-container transition-colors"
              @click="copyEmail(user.email)"
            >
              <span class="material-symbols-outlined text-[14px]">content_copy</span>
              Copy
            </button>
          </div>
        </div>
      </div>
    </main>
  </div>

  <!-- ── Copy toast ────────────────────────────────────────────────────── -->
  <Transition name="toast">
    <div
      v-if="toastVisible"
      class="fixed bottom-xl left-1/2 -translate-x-1/2
             bg-on-surface text-inverse-on-surface text-body-sm font-medium
             px-md py-sm rounded-full shadow-card-hover
             flex items-center gap-xs z-[60] whitespace-nowrap"
    >
      <span class="material-symbols-outlined text-[16px]">check_circle</span>
      Copied to clipboard!
    </div>
  </Transition>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { publicApi } from '@/api/Auth.api.js'

const allUsers    = ref([])
const loadingUsers = ref(false)

// Split into two lists so admins always render first, above the skeleton
const adminUsers   = computed(() => allUsers.value.filter(u => u.role === 'ROLE_ADMIN'))
const regularUsers = computed(() => allUsers.value.filter(u => u.role !== 'ROLE_ADMIN'))

onMounted(async () => {
  loadingUsers.value = true
  try {
    const res     = await publicApi.getUsers()
    allUsers.value = res.data ?? []
  } catch {
    // /users is public but silently fail if the backend is unreachable
  } finally {
    loadingUsers.value = false
  }
})

function initials(name = '') {
  return name.trim().split(/\s+/).slice(0, 2).map(w => w[0].toUpperCase()).join('')
}

// ── Copy-to-clipboard toast ───────────────────────────────────────────────────
const toastVisible = ref(false)
let toastTimer     = null

async function copyEmail(email) {
  try {
    await navigator.clipboard.writeText(email)
  } catch {
    const el = Object.assign(document.createElement('input'), { value: email })
    document.body.appendChild(el)
    el.select()
    document.execCommand('copy')
    document.body.removeChild(el)
  }
  showToast()
}

function showToast() {
  toastVisible.value = true
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => { toastVisible.value = false }, 2200)
}
</script>

<style scoped>
.mobile-nav          { display: flex; }
@media (min-width: 1024px) {
  .mobile-nav        { display: none; }
}

.toast-enter-active,
.toast-leave-active { transition: opacity 0.22s ease, transform 0.22s ease; }
.toast-enter-from,
.toast-leave-to     { opacity: 0; transform: translateX(-50%) translateY(8px); }
</style>