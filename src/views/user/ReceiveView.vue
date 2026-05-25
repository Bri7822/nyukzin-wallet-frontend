<template>
  <div class="min-h-screen bg-background flex flex-col">
    <main class="flex-grow flex items-center justify-center px-container-padding py-xl">
      <div class="w-full max-w-[440px]">
  <div class="max-w-[1300px] mx-auto mb-lg">

    <!-- Header -->
    <div class="mb-lg">
      <h1 class="font-manrope font-extrabold text-h2 text-on-surface">Receive Funds</h1>
      <p class="text-body-md text-on-surface-variant font-inter mt-xs">
        Share your QR code or email address with the sender to receive instant transfers.
      </p>
    </div>

    <!-- Main card -->
    <div class="bg-surface-container-lowest rounded-2xl p-lg card-shadow border border-outline-variant/30 mb-md">

      <!-- QR code -->
      <div class="flex flex-col items-center py-lg">
        <div class="relative">
          <div class="w-52 h-52 bg-surface-container rounded-2xl p-md flex items-center justify-center">
            <img
              v-if="qrUrl"
              :src="qrUrl"
              alt="Your wallet QR code"
              class="w-full h-full rounded-xl"
            />
            <div v-else class="w-full h-full bg-surface-container-high rounded-xl animate-pulse" />
          </div>

          <!-- Scan to pay pill -->
          <div class="absolute -bottom-3 left-1/2 -translate-x-1/2 bg-primary text-on-primary text-[11px] font-bold font-manrope uppercase tracking-wider px-md py-xs rounded-full whitespace-nowrap">
            Scan to pay
          </div>
        </div>

        <!-- Email address (primary identifier) -->
        <div class="mt-xl w-full">
          <p class="font-inter text-label-caps text-on-surface-variant uppercase tracking-widest text-center mb-sm">
            Your Email Address
          </p>
          <div class="flex items-center justify-between bg-surface-container rounded-xl px-lg py-md border border-outline-variant/30">
            <span class="font-manrope font-bold text-body-md text-on-surface truncate mr-md">
              {{ auth.userEmail }}
            </span>
            <button
              @click="copyEmail"
              class="flex items-center gap-xs text-body-sm font-semibold transition-colors flex-shrink-0"
              :class="copiedEmail ? 'text-on-secondary-container' : 'text-on-surface-variant hover:text-secondary'"
            >
              <span class="material-symbols-outlined text-[20px]">
                {{ copiedEmail ? 'check_circle' : 'content_copy' }}
              </span>
              {{ copiedEmail ? 'Copied!' : 'Copy' }}
            </button>
          </div>
        </div>

        <!-- Wallet ID (secondary) -->
        <div class="mt-md w-full">
          <p class="font-inter text-label-caps text-on-surface-variant uppercase tracking-widest text-center mb-sm">
            Wallet ID
          </p>
          <div class="flex items-center justify-between bg-surface-container rounded-xl px-lg py-md border border-outline-variant/30">
            <span class="font-manrope font-extrabold text-h3 text-on-surface tracking-widest">
              {{ formattedWalletId }}
            </span>
            <button
              @click="copyWalletId"
              class="flex items-center gap-xs text-body-sm font-semibold transition-colors flex-shrink-0"
              :class="copiedId ? 'text-on-secondary-container' : 'text-on-surface-variant hover:text-secondary'"
            >
              <span class="material-symbols-outlined text-[20px]">
                {{ copiedId ? 'check_circle' : 'content_copy' }}
              </span>
              {{ copiedId ? 'Copied!' : 'Copy' }}
            </button>
          </div>
        </div>
      </div>

      <!-- Owner info strip -->
      <div class="flex items-center gap-md p-md bg-surface-container rounded-xl border border-outline-variant/30 mt-sm">
        <div class="w-10 h-10 rounded-full bg-primary-container flex items-center justify-center flex-shrink-0">
          <span class="font-manrope font-bold text-secondary-fixed text-body-md">
            {{ (auth.userName || '?').charAt(0).toUpperCase() }}
          </span>
        </div>
        <div>
          <p class="font-manrope font-bold text-body-md text-on-surface">{{ auth.userName }}</p>
          <p class="text-body-sm text-on-surface-variant font-inter">{{ auth.userEmail }}</p>
        </div>
      </div>

      <!-- Action buttons -->
      <div class="grid grid-cols-2 gap-md mt-lg">
        <button
          @click="shareDetails"
          class="flex items-center justify-center gap-sm py-md bg-primary text-on-primary font-manrope font-bold rounded-xl hover:bg-primary/90 active:scale-[0.98] transition-all"
        >
          <span class="material-symbols-outlined text-[20px]">share</span>
          Share Details
        </button>
        <button
          @click="copyEmail"
          class="flex items-center justify-center gap-sm py-md bg-secondary-container text-on-secondary-container font-manrope font-bold rounded-xl hover:bg-secondary-fixed-dim transition-all active:scale-[0.98]"
        >
          <span class="material-symbols-outlined text-[20px]">
            {{ copiedEmail ? 'check_circle' : 'mail' }}
          </span>
          {{ copiedEmail ? 'Copied!' : 'Copy Email' }}
        </button>
      </div>
    </div>

    <!-- Info cards -->
    <div class="space-y-sm">
      <div v-for="info in infoCards" :key="info.title"
        class="flex items-start gap-md p-md bg-surface-container-lowest rounded-xl border border-outline-variant/30 card-shadow">
        <div class="w-10 h-10 rounded-full bg-secondary-container flex items-center justify-center flex-shrink-0">
          <span class="material-symbols-outlined text-on-secondary-container text-[20px]">{{ info.icon }}</span>
        </div>
        <div>
          <p class="font-manrope font-bold text-body-md text-on-surface">{{ info.title }}</p>
          <p class="text-body-sm text-on-surface-variant font-inter mt-xs">{{ info.desc }}</p>
        </div>
      </div>
    </div>
  </div>
    </div>
    </main>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useAuthStore } from '@/stores/auth.store.js'

const auth      = useAuthStore()
const copiedEmail = ref(false)
const copiedId    = ref(false)

const formattedWalletId = computed(() => {
  const id = String(auth.walletId || '').padStart(8, '0')
  return `NX-${id.slice(0, 4)}-${id.slice(4)}`
})

/**
 * QR code encodes email-based transfer URL.
 * When scanned, the sender's Transfer page opens with email pre-filled.
 * Format: /transfer?email={email}&name={name}
 */
const transferUrl = computed(() => {
  const base   = window.location.origin
  const params = new URLSearchParams({
    email: auth.userEmail,
    name:  auth.userName,
  })
  return `${base}/transfer?${params.toString()}`
})

const qrUrl = computed(() => {
  if (!auth.userEmail) return null
  const encoded = encodeURIComponent(transferUrl.value)
  return `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encoded}&bgcolor=ffffff&color=0d1c32&margin=8`
})

async function copyEmail() {
  try {
    await navigator.clipboard.writeText(auth.userEmail)
  } catch {
    const el = document.createElement('input')
    el.value = auth.userEmail
    document.body.appendChild(el)
    el.select()
    document.execCommand('copy')
    document.body.removeChild(el)
  }
  copiedEmail.value = true
  setTimeout(() => { copiedEmail.value = false }, 2500)
}

async function copyWalletId() {
  try {
    await navigator.clipboard.writeText(String(auth.walletId))
  } catch {
    const el = document.createElement('input')
    el.value = String(auth.walletId)
    document.body.appendChild(el)
    el.select()
    document.execCommand('copy')
    document.body.removeChild(el)
  }
  copiedId.value = true
  setTimeout(() => { copiedId.value = false }, 2500)
}

async function shareDetails() {
  const text = `Send money to ${auth.userName} on Nyukzin Wallet.\nEmail: ${auth.userEmail}\nWallet ID: ${auth.walletId}\n\nOpen this link: ${transferUrl.value}`
  if (navigator.share) {
    try {
      await navigator.share({ title: `Pay ${auth.userName}`, text, url: transferUrl.value })
    } catch { /* user cancelled */ }
  } else {
    await navigator.clipboard.writeText(text)
    alert('Payment details copied to clipboard!')
  }
}

const infoCards = [
  {
    icon:  'qr_code_scanner',
    title: 'Scan to Transfer',
    desc:  'The sender scans your QR code — their Transfer page opens with your email already filled in. They only need to enter the amount.',
  },
  {
    icon:  'mail',
    title: 'Send by Email',
    desc:  'Share your email address directly. The sender can search for you by email on the Transfer page.',
  },
  {
    icon:  'bolt',
    title: 'Instant Settlement',
    desc:  'Funds appear in your balance immediately after the sender confirms the transaction.',
  },
]
</script>