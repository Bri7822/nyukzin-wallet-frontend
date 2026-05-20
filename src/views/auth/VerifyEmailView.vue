<template>
  <div class="min-h-screen bg-background flex flex-col">
    <main class="flex-grow flex items-center justify-center px-container-padding py-xl">
      <div class="w-full max-w-[440px]">

        <!-- Logo -->
        <div class="flex flex-col items-center mb-xl">
          <div class="w-12 h-12 bg-primary-container rounded-xl flex items-center justify-center mb-sm">
            <span class="material-symbols-outlined text-secondary-fixed text-[22px]"
              style="font-variation-settings: 'FILL' 1">account_balance_wallet</span>
          </div>
          <h1 class="font-manrope font-extrabold text-h3 text-primary tracking-tight">Nyukzin</h1>
        </div>

        <!-- Card -->
        <div class="bg-surface-container-lowest rounded-2xl p-lg md:p-xl card-shadow border border-outline-variant/30">

          <!-- ── Verifying (spinner while API call runs) ── -->
          <div v-if="status === 'verifying'" class="text-center py-md">
            <div class="w-16 h-16 bg-surface-container rounded-full flex items-center justify-center mx-auto mb-lg">
              <span class="material-symbols-outlined text-primary text-[32px] animate-spin">refresh</span>
            </div>
            <h2 class="font-manrope font-bold text-h3 text-on-surface mb-sm">Verifying your email…</h2>
            <p class="text-body-md text-on-surface-variant font-inter">Just a moment.</p>
          </div>

          <!-- ── Success ── -->
          <div v-else-if="status === 'success'" class="text-center py-md">
            <div class="w-16 h-16 bg-secondary-container rounded-full flex items-center justify-center mx-auto mb-lg">
              <span class="material-symbols-outlined text-on-secondary-container text-[32px]"
                style="font-variation-settings: 'FILL' 1">verified</span>
            </div>
            <h2 class="font-manrope font-bold text-h3 text-on-surface mb-sm">Email Verified!</h2>
            <p class="text-body-md text-on-surface-variant font-inter mb-lg">
              Your Nyukzin Wallet account is now active.
              You can log in and start using the platform.
            </p>
            <router-link to="/login"
              class="inline-flex items-center justify-center gap-xs w-full py-md bg-primary text-on-primary font-manrope font-bold rounded-lg hover:bg-primary/90 transition-all active:scale-[0.98]">
              <span class="material-symbols-outlined text-[20px]">login</span>
              Go to Login
            </router-link>
          </div>

          <!-- ── Invalid / expired token ── -->
          <div v-else-if="status === 'error'" class="text-center py-md">
            <div class="w-16 h-16 bg-error-container rounded-full flex items-center justify-center mx-auto mb-lg">
              <span class="material-symbols-outlined text-error text-[32px]">link_off</span>
            </div>
            <h2 class="font-manrope font-bold text-h3 text-on-surface mb-sm">Link Invalid or Expired</h2>
            <p class="text-body-md text-on-surface-variant font-inter mb-lg">
              {{ errorMessage }}
            </p>

            <!-- Resend form -->
            <div class="space-y-md">
              <BaseInput
                v-model="resendEmail"
                label="Your Email Address"
                type="email"
                icon="mail"
                placeholder="name@company.com"
                :error="resendFieldError"
              />
              <button
                @click="handleResend"
                :disabled="resendLoading"
                class="w-full py-md bg-primary text-on-primary font-manrope font-bold rounded-lg hover:bg-primary/90 active:scale-[0.98] transition-all flex justify-center items-center gap-xs disabled:opacity-60 disabled:cursor-not-allowed"
              >
                <span v-if="resendLoading" class="material-symbols-outlined animate-spin text-[18px]">refresh</span>
                <span>{{ resendLoading ? 'Sending...' : 'Resend Verification Email' }}</span>
              </button>
              <p v-if="resendSuccess" class="text-body-sm text-on-secondary-container font-inter text-center">
                {{ resendSuccess }}
              </p>
            </div>

            <div class="mt-lg text-center">
              <router-link to="/login"
                class="inline-flex items-center gap-xs text-body-sm text-on-surface-variant hover:text-secondary transition-colors font-semibold">
                <span class="material-symbols-outlined text-[18px]">arrow_back</span>
                Back to Login
              </router-link>
            </div>
          </div>

          <!-- ── No token in URL ── -->
          <div v-else class="text-center py-md">
            <div class="w-16 h-16 bg-error-container rounded-full flex items-center justify-center mx-auto mb-lg">
              <span class="material-symbols-outlined text-error text-[32px]">error</span>
            </div>
            <h2 class="font-manrope font-bold text-h3 text-on-surface mb-sm">Invalid Link</h2>
            <p class="text-body-md text-on-surface-variant font-inter mb-lg">
              No verification token was found in this link.
              Please use the link from your welcome email.
            </p>
            <router-link to="/login"
              class="inline-flex items-center gap-xs text-body-sm text-on-surface-variant hover:text-secondary transition-colors font-semibold">
              <span class="material-symbols-outlined text-[18px]">arrow_back</span>
              Back to Login
            </router-link>
          </div>

        </div>

        <!-- Trust badges -->
        <div class="mt-xl flex justify-center items-center gap-lg opacity-40">
          <div class="flex items-center gap-xs">
            <span class="material-symbols-outlined text-[18px]">lock</span>
            <span class="font-inter text-label-caps text-[10px]">AES-256 ENCRYPTED</span>
          </div>
          <div class="flex items-center gap-xs">
            <span class="material-symbols-outlined text-[18px]">verified_user</span>
            <span class="font-inter text-label-caps text-[10px]">SECURE WALLET</span>
          </div>
        </div>
      </div>
    </main>

    <footer class="border-t border-outline-variant/30 py-lg px-container-padding">
      <div class="max-w-[1200px] mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
        <p class="font-inter text-body-sm text-on-surface-variant">
          2026©Nyukzin Wallet. Secure Digital Finance.
        </p>
        <div class="flex gap-lg">
          <a href="#" class="font-inter text-body-sm text-on-surface-variant hover:text-secondary transition-colors">Privacy Policy</a>
          <a href="#" class="font-inter text-body-sm text-on-surface-variant hover:text-secondary transition-colors">Terms of Service</a>
        </div>
      </div>
    </footer>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { authApi } from '@/api/Auth.api.js'
import { getErrorMessage } from '@/utils/handleError.js'
import BaseInput from '@/components/ui/BaseInput.vue'

const route = useRoute()

// 'verifying' | 'success' | 'error' | 'no-token'
const status         = ref('no-token')
const errorMessage   = ref('')
const resendEmail    = ref('')
const resendFieldError = ref('')
const resendLoading  = ref(false)
const resendSuccess  = ref('')

onMounted(async () => {
  const token = route.query.token

  if (!token) {
    status.value = 'no-token'
    return
  }

  status.value = 'verifying'
  try {
    await authApi.verifyEmail(token)
    status.value = 'success'
  } catch (err) {
    status.value    = 'error'
    errorMessage.value = getErrorMessage(err) ||
        'This verification link is invalid or has expired. Request a new one below.'
  }
})

async function handleResend() {
  resendFieldError.value = ''
  resendSuccess.value    = ''

  if (!resendEmail.value) {
    resendFieldError.value = 'Email is required'
    return
  }

  resendLoading.value = true
  try {
    await authApi.resendVerification(resendEmail.value)
    resendSuccess.value = 'A new verification link has been sent. Check your inbox.'
  } catch (err) {
    resendSuccess.value = 'If that email is registered and unverified, we sent a new link.'
  } finally {
    resendLoading.value = false
  }
}
</script>