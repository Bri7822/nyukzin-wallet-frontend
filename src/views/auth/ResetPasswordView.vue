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

          <!-- Invalid token state -->
          <div v-if="tokenInvalid" class="text-center py-md">
            <div class="w-16 h-16 bg-error-container rounded-full flex items-center justify-center mx-auto mb-lg">
              <span class="material-symbols-outlined text-error text-[32px]">link_off</span>
            </div>
            <h2 class="font-manrope font-bold text-h3 text-on-surface mb-sm">Link Expired</h2>
            <p class="text-body-md text-on-surface-variant font-inter mb-lg">
              This reset link is invalid or has expired. Reset links are only valid for 1 hour.
            </p>
            <router-link to="/forgot-password"
              class="inline-flex items-center justify-center gap-xs w-full py-md bg-primary text-on-primary font-manrope font-bold rounded-lg hover:bg-primary/90 transition-all">
              Request New Link
            </router-link>
          </div>

          <!-- Success state -->
          <div v-else-if="resetDone" class="text-center py-md">
            <div class="w-16 h-16 bg-secondary-container rounded-full flex items-center justify-center mx-auto mb-lg">
              <span class="material-symbols-outlined text-on-secondary-container text-[32px]"
                style="font-variation-settings: 'FILL' 1">check_circle</span>
            </div>
            <h2 class="font-manrope font-bold text-h3 text-on-surface mb-sm">Password Reset!</h2>
            <p class="text-body-md text-on-surface-variant font-inter mb-lg">
              Your password has been updated successfully.
              You can now log in with your new password.
            </p>
            <router-link to="/login"
              class="inline-flex items-center justify-center gap-xs w-full py-md bg-primary text-on-primary font-manrope font-bold rounded-lg hover:bg-primary/90 transition-all active:scale-[0.98]">
              <span class="material-symbols-outlined text-[20px]">login</span>
              Back to Login
            </router-link>
          </div>

          <!-- Reset form -->
          <div v-else>
            <div class="text-center mb-lg">
              <div class="w-14 h-14 bg-secondary-container rounded-full flex items-center justify-center mx-auto mb-md">
                <span class="material-symbols-outlined text-on-secondary-container text-[28px]">lock_reset</span>
              </div>
              <h2 class="font-manrope font-bold text-h3 text-on-surface mb-xs">Reset Password</h2>
              <p class="text-body-md text-on-surface-variant font-inter">
                Secure your Nyukzin Wallet with a strong new password.
              </p>
            </div>

            <BaseAlert :message="error" type="error" class="mb-md" />

            <form @submit.prevent="handleReset" class="space-y-md">

              <!-- New password -->
              <BaseInput
                v-model="newPassword"
                label="New Password"
                type="password"
                icon="lock"
                placeholder="••••••••"
                :showPassword="showNew"
                :error="fieldErrors.newPassword"
              >
                <template #right>
                  <button type="button" @click="showNew = !showNew"
                    class="text-outline hover:text-on-surface transition-colors">
                    <span class="material-symbols-outlined text-[20px]">
                      {{ showNew ? 'visibility_off' : 'visibility' }}
                    </span>
                  </button>
                </template>
              </BaseInput>

              <!-- Confirm password -->
              <BaseInput
                v-model="confirmPassword"
                label="Confirm New Password"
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

              <!-- Security requirements checklist -->
              <div class="bg-surface-container rounded-lg p-md space-y-sm">
                <p class="font-inter text-label-caps text-on-surface-variant uppercase tracking-widest mb-xs">
                  Security Requirements
                </p>
                <div v-for="req in requirements" :key="req.label"
                  class="flex items-center gap-sm text-body-sm transition-colors"
                  :class="req.met ? 'text-on-secondary-container' : 'text-on-surface-variant'">
                  <span class="material-symbols-outlined text-[16px]"
                    :style="req.met ? `font-variation-settings: 'FILL' 1` : ''">
                    {{ req.met ? 'check_circle' : 'radio_button_unchecked' }}
                  </span>
                  {{ req.label }}
                </div>
              </div>

              <button
                type="submit"
                :disabled="loading || !allRequirementsMet"
                class="w-full py-md bg-primary text-on-primary font-manrope font-bold rounded-lg hover:bg-primary/90 active:scale-[0.98] transition-all flex justify-center items-center gap-xs disabled:opacity-60 disabled:cursor-not-allowed"
              >
                <span v-if="loading" class="material-symbols-outlined animate-spin text-[18px]">refresh</span>
                <span>{{ loading ? 'Updating...' : 'Update Password' }}</span>
                <span v-if="!loading" class="material-symbols-outlined text-[20px]">arrow_forward</span>
              </button>
            </form>

            <div class="mt-lg text-center">
              <router-link to="/login"
                class="text-body-sm font-semibold text-secondary hover:underline transition-all">
                Back to Sign In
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
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { authApi } from '@/api/Auth.api.js'
import { getErrorMessage } from '@/utils/handleError.js'
import BaseInput from '@/components/ui/BaseInput.vue'
import BaseAlert from '@/components/ui/BaseAlert.vue'

const route  = useRoute()
const router = useRouter()

const token           = ref(route.query.token || '')
const newPassword     = ref('')
const confirmPassword = ref('')
const showNew         = ref(false)
const showConfirm     = ref(false)
const loading         = ref(false)
const error           = ref(null)
const fieldErrors     = ref({})
const tokenInvalid    = ref(false)
const resetDone       = ref(false)

// Check token exists in URL on mount
onMounted(() => {
  if (!token.value) {
    tokenInvalid.value = true
  }
})

// Live password requirements check
const requirements = computed(() => [
  {
    label: 'At least 6 characters long',
    met:   newPassword.value.length >= 6,
  },
  {
    label: 'Contains at least one uppercase letter',
    met:   /[A-Z]/.test(newPassword.value),
  },
  {
    label: 'Includes a number or special character',
    met:   /[\d!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(newPassword.value),
  },
  {
    label: 'Passwords match',
    met:   newPassword.value.length > 0 && newPassword.value === confirmPassword.value,
  },
])

const allRequirementsMet = computed(() => requirements.value.every(r => r.met))

async function handleReset() {
  fieldErrors.value = {}
  error.value       = null

  if (!newPassword.value) {
    fieldErrors.value.newPassword = 'New password is required'
    return
  }
  if (newPassword.value.length < 6) {
    fieldErrors.value.newPassword = 'Password must be at least 6 characters'
    return
  }
  if (newPassword.value !== confirmPassword.value) {
    fieldErrors.value.confirmPassword = 'Passwords do not match'
    return
  }

  loading.value = true
  try {
    // Step 1: Reset password on backend
    await authApi.resetPassword(token.value, newPassword.value)

    resetDone.value = true

    setTimeout(() => {
      router.push('/login')
    }, 3000)

  } catch (err) {
    const msg = getErrorMessage(err)
    // If token is invalid/expired, show the invalid state
    if (msg.toLowerCase().includes('invalid') || msg.toLowerCase().includes('expired')) {
      tokenInvalid.value = true
    } else {
      error.value = msg
    }
  } finally {
    loading.value = false
  }
}
</script>