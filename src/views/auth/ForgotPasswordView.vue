<template>
  <div class="min-h-screen bg-background flex flex-col">
    <main class="flex-grow flex items-center justify-center px-container-padding py-xl">
      <div class="w-full max-w-[440px]">
        <!-- Card -->
        <div class="bg-surface-container-lowest rounded-2xl p-lg md:p-xl card-shadow border border-outline-variant/30">
          <!-- Logo -->
          <div class="flex flex-col items-center mb-xl">
            <div class="w-12 h-12 bg-primary-container rounded-xl flex items-center justify-center mb-sm">
              <span class="material-symbols-outlined text-secondary-fixed text-[22px]"
                style="font-variation-settings: 'FILL' 1">account_balance_wallet</span>
            </div>
            <h1 class="font-manrope font-extrabold text-h3 text-primary tracking-tight">Nyukzin</h1>
          </div>

          <!-- Success state -->
          <div v-if="emailSent" class="text-center py-md">
            <div class="w-16 h-16 bg-secondary-container rounded-full flex items-center justify-center mx-auto mb-lg">
              <span class="material-symbols-outlined text-on-secondary-container text-[32px]"
                style="font-variation-settings: 'FILL' 1">mark_email_read</span>
            </div>
            <h2 class="font-manrope font-bold text-h3 text-on-surface mb-sm">Check your email</h2>
            <p class="text-body-md text-on-surface-variant font-inter mb-lg">
              We sent a password reset link to
              <strong class="text-on-surface">{{ submittedEmail }}</strong>.
              It expires in 1 hour.
            </p>
            <p class="text-body-sm text-on-surface-variant font-inter mb-xl">
              Didn't receive it? Check your spam folder or
              <button @click="resetForm" class="text-secondary font-bold hover:underline">
                try again
              </button>.
            </p>
            <router-link to="/login"
              class="inline-flex items-center gap-xs text-body-sm text-on-surface-variant hover:text-secondary transition-colors font-semibold">
              <span class="material-symbols-outlined text-[18px]">arrow_back</span>
              Back to Login
            </router-link>
          </div>

          <!-- Form state -->
          <div v-else>
            <div class="text-center mb-lg">
              <h2 class="font-manrope font-bold text-h3 text-on-surface mb-xs">Forgot Password?</h2>
              <p class="text-body-md text-on-surface-variant font-inter">
                Enter your email to receive a reset link
              </p>
            </div>

            <BaseAlert :message="error" type="error" class="mb-md" />

            <form @submit.prevent="handleSubmit" class="space-y-lg">
              <BaseInput
                v-model="email"
                label="Email Address"
                type="email"
                icon="mail"
                placeholder="name@company.com"
                :error="fieldError"
              />

              <button
                type="submit"
                :disabled="loading"
                class="w-full py-md bg-primary text-on-primary font-manrope font-bold rounded-lg hover:bg-primary/90 active:scale-[0.98] transition-all flex justify-center items-center gap-xs disabled:opacity-60 disabled:cursor-not-allowed"
              >
                <span v-if="loading" class="material-symbols-outlined animate-spin text-[18px]">refresh</span>
                <span>{{ loading ? 'Sending...' : 'Send Reset Link' }}</span>
                <span v-if="!loading" class="material-symbols-outlined text-[20px]">arrow_forward</span>
              </button>
            </form>

            <div class="mt-xl pt-lg border-t border-outline-variant/30 text-center">
              <router-link to="/login"
                class="inline-flex items-center gap-xs text-body-md text-on-surface-variant hover:text-secondary transition-colors font-semibold group">
                <span class="material-symbols-outlined text-[20px] transition-transform group-hover:-translate-x-1">
                  arrow_back
                </span>
                Back to Login
              </router-link>
            </div>
          </div>
        </div>

        <!-- Test credentials link -->
        <div class="mt-md flex justify-center">
          <router-link
            to="/"
            class="inline-flex items-center gap-xs px-md py-sm rounded-xl
                   bg-surface-container-lowest border border-outline-variant/40
                   text-body-sm font-semibold text-on-surface-variant
                   hover:text-secondary hover:border-secondary/40 transition-colors"
          >
            <span class="material-symbols-outlined text-[16px]">vpn_key</span>
            View test credentials
          </router-link>
        </div>

        <!-- Trust badges -->
        <div class="mt-lg flex justify-center items-center gap-lg opacity-40">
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
          ©2026 Nyukzin Wallet. Secure Digital Finance.
        </p>
        <div class="flex gap-lg">
          <a href="#" class="font-inter text-body-sm text-on-surface-variant hover:text-secondary transition-colors">Privacy Policy</a>
          <a href="#" class="font-inter text-body-sm text-on-surface-variant hover:text-secondary transition-colors">Terms of Service</a>
          <a href="#" class="font-inter text-body-sm text-on-surface-variant hover:text-secondary transition-colors">Security</a>
        </div>
      </div>
    </footer>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { authApi } from '@/api/Auth.api.js'
import { getErrorMessage } from '@/utils/handleError.js'
import BaseInput from '@/components/ui/BaseInput.vue'
import BaseAlert from '@/components/ui/BaseAlert.vue'

const email          = ref('')
const fieldError     = ref('')
const error          = ref(null)
const loading        = ref(false)
const emailSent      = ref(false)
const submittedEmail = ref('')

async function handleSubmit() {
  fieldError.value = ''
  error.value      = null

  if (!email.value) {
    fieldError.value = 'Email is required'
    return
  }

  loading.value = true
  try {
    // Step 1: Backend generates reset token and returns it
    await authApi.forgotPassword(email.value)
    submittedEmail.value = email.value
    emailSent.value = true

  } catch (err) {
    error.value = getErrorMessage(err)
  } finally {
    loading.value = false
  }
}

function resetForm() {
  email.value = ''
  fieldError.value = ''
  error.value      = null
  emailSent.value  = false
}
</script>