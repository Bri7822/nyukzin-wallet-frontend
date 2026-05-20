<template>
  <div class="min-h-screen bg-background flex flex-col">

    <main class="flex-grow flex items-center justify-center px-container-padding py-xl">
      <div class="w-full max-w-[480px]">
        <div class="bg-surface-container-lowest rounded-2xl p-lg md:p-xl card-shadow border border-outline-variant/30">

          <!-- ── Success state — shown after successful registration ── -->
          <div v-if="registered" class="text-center py-md">
            <div class="w-16 h-16 bg-secondary-container rounded-full flex items-center justify-center mx-auto mb-lg">
              <span class="material-symbols-outlined text-on-secondary-container text-[32px]"
                style="font-variation-settings: 'FILL' 1">mark_email_read</span>
            </div>
            <h2 class="font-manrope font-bold text-h3 text-on-surface mb-sm">Check your inbox</h2>
            <p class="text-body-md text-on-surface-variant font-inter mb-lg">
              We sent a verification link to
              <strong class="text-on-surface">{{ registeredEmail }}</strong>.
              Click it to activate your account before logging in.
            </p>
            <p class="text-body-sm text-on-surface-variant font-inter mb-xl">
              Didn't get it? Check your spam folder or
              <button @click="handleResend" :disabled="resendLoading"
                class="text-secondary font-bold hover:underline disabled:opacity-60">
                {{ resendLoading ? 'Sending...' : 'resend the email' }}
              </button>.
            </p>
            <p v-if="resendMessage" class="text-body-sm text-on-secondary-container font-inter mb-lg">
              {{ resendMessage }}
            </p>
            <router-link to="/login"
              class="inline-flex items-center gap-xs text-body-sm text-on-surface-variant hover:text-secondary transition-colors font-semibold">
              <span class="material-symbols-outlined text-[18px]">arrow_back</span>
              Back to Login
            </router-link>
          </div>

          <!-- ── Registration form ── -->
          <div v-else>
            <div class="text-center mb-lg">
              <div class="inline-flex items-center justify-center w-16 h-16 bg-primary-container rounded-xl mb-md">
                <span class="material-symbols-outlined text-secondary-fixed text-[32px]"
                style="font-variation-settings: 'FILL' 1">account_balance_wallet</span>
              </div>
              <h1 class="font-manrope font-extrabold text-h2 text-primary mb-xs">Create your account</h1>
              <p class="text-body-md text-on-surface-variant font-inter">
                Join the future of secure digital finance
              </p>
            </div>

            <BaseAlert :message="error" type="error" class="mb-md" />

            <form @submit.prevent="handleRegister" class="space-y-md">

              <BaseInput
                v-model="form.name"
                label="Full Name"
                icon="person"
                placeholder="John Doe"
                :error="fieldErrors.name"
              />

              <BaseInput
                v-model="form.email"
                label="Email Address"
                type="email"
                icon="mail"
                placeholder="john@example.com"
                :error="fieldErrors.email"
              />

              <BaseInput
                v-model="form.password"
                label="Password"
                type="password"
                icon="lock"
                placeholder="••••••••"
                :showPassword="showPass"
                :error="fieldErrors.password"
              >
                <template #right>
                  <button type="button" @click="showPass = !showPass"
                    class="text-outline hover:text-on-surface transition-colors">
                    <span class="material-symbols-outlined text-[20px]">
                      {{ showPass ? 'visibility_off' : 'visibility' }}
                    </span>
                  </button>
                </template>
              </BaseInput>

              <BaseInput
                v-model="form.confirmPassword"
                label="Confirm Password"
                type="password"
                icon="shield"
                placeholder="••••••••"
                :showPassword="showConfirm"
                :error="fieldErrors.confirmPassword"
              >
                <template #right>
                  <button type="button" @click="showConfirm = !showConfirm"
                    class="text-outline hover:text-on-surface transition-colors">
                    <span class="material-symbols-outlined text-[20px]">
                      {{ showConfirm ? 'visibility_off' : 'visibility' }}
                    </span>
                  </button>
                </template>
              </BaseInput>

              <!-- Terms -->
              <div class="flex items-start gap-sm pt-xs">
                <input v-model="agreedToTerms" type="checkbox" id="terms"
                  class="w-4 h-4 mt-[2px] text-secondary border-outline-variant rounded focus:ring-secondary/20 flex-shrink-0" />
                <label for="terms" class="text-body-sm text-on-surface-variant font-inter">
                  I agree to the
                  <a href="#" class="text-secondary font-bold hover:underline">Terms &amp; Conditions</a>
                  and
                  <a href="#" class="text-secondary font-bold hover:underline">Privacy Policy</a>
                </label>
              </div>

              <div class="pt-sm">
                <button
                  type="submit"
                  :disabled="loading || !agreedToTerms"
                  class="w-full py-md bg-primary text-on-primary font-manrope font-bold rounded-lg hover:bg-primary/90 active:scale-[0.98] transition-all flex justify-center items-center gap-sm disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  <span v-if="loading" class="material-symbols-outlined animate-spin text-[18px]">refresh</span>
                  <span>{{ loading ? 'Creating account...' : 'Create Account' }}</span>
                  <span v-if="!loading" class="material-symbols-outlined text-[20px]">arrow_forward</span>
                </button>
              </div>
            </form>

            <div class="mt-xl text-center">
              <p class="text-body-sm text-on-surface-variant font-inter">
                Already have an account?
                <router-link to="/login" class="text-secondary font-bold hover:underline ml-xs">
                  Sign In
                </router-link>
              </p>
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

      </div>
    </main>

    <footer class="border-t border-outline-variant/30 py-lg px-container-padding">
      <div class="max-w-[1200px] mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
        <p class="font-inter text-body-sm text-on-surface-variant">
          <span class="font-manrope font-bold text-primary mr-sm">Nyukzin</span>
          ©2026 Nyukzin Wallet. Secure Digital Finance.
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
import { ref } from 'vue'
import { useAuthStore } from '@/stores/auth.store.js'
import { authApi } from '@/api/Auth.api.js'
import { getErrorMessage } from '@/utils/handleError.js'
import BaseInput from '@/components/ui/BaseInput.vue'
import BaseAlert from '@/components/ui/BaseAlert.vue'

const authStore     = useAuthStore()
const loading       = ref(false)
const error         = ref(null)
const showPass      = ref(false)
const showConfirm   = ref(false)
const agreedToTerms = ref(false)
const fieldErrors   = ref({})

// Post-registration state
const registered    = ref(false)
const registeredEmail = ref('')
const resendLoading = ref(false)
const resendMessage = ref('')

const form = ref({
  name:            '',
  email:           '',
  password:        '',
  confirmPassword: '',
})

async function handleRegister() {
  fieldErrors.value = {}
  error.value       = null

  if (!form.value.name)               { fieldErrors.value.name = 'Full name is required'; return }
  if (form.value.name.length < 2)     { fieldErrors.value.name = 'Name must be at least 2 characters'; return }
  if (!form.value.email)              { fieldErrors.value.email = 'Email is required'; return }
  if (!form.value.password)           { fieldErrors.value.password = 'Password is required'; return }
  if (form.value.password.length < 6) { fieldErrors.value.password = 'Password must be at least 6 characters'; return }
  if (form.value.password !== form.value.confirmPassword) {
    fieldErrors.value.confirmPassword = 'Passwords do not match'
    return
  }
  if (!agreedToTerms.value) {
    fieldErrors.value.terms = 'You must accept terms'
    return
  }

  loading.value = true
  try {
    await authStore.register({
      name:     form.value.name,
      email:    form.value.email,
      password: form.value.password,
    })

    // Show the "check your inbox" screen instead of navigating away
    registeredEmail.value = form.value.email
    registered.value = true

  } catch (err) {
    error.value = getErrorMessage(err)
  } finally {
    loading.value = false
  }
}

async function handleResend() {
  resendLoading.value = true
  resendMessage.value = ''
  try {
    await authApi.resendVerification(registeredEmail.value)
    resendMessage.value = 'A new verification link has been sent to your inbox.'
  } catch (err) {
    resendMessage.value = 'Could not resend. Please try again in a moment.'
  } finally {
    resendLoading.value = false
  }
}
</script>