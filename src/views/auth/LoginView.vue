<template>
  <div class="min-h-screen bg-background flex flex-col">
    <main class="flex-grow flex items-center justify-center px-container-padding py-xl">
      <div class="w-full max-w-[480px]">

        <div class="bg-surface-container-lowest p-lg md:p-xl rounded-2xl card-shadow border border-outline-variant/30">

          <!-- Brand -->
          <div class="flex flex-col items-center mb-lg text-center">
            <div class="w-16 h-16 bg-primary-container rounded-xl flex items-center justify-center mb-md">
              <span class="material-symbols-outlined text-secondary-fixed text-[32px]"
                style="font-variation-settings: 'FILL' 1">account_balance_wallet</span>
            </div>
            <h1 class="font-manrope font-extrabold text-h2 text-primary tracking-tight mb-xs">
              Nyukzin
            </h1>
            <p class="text-body-sm text-on-primary-container font-inter">
              Secure Digital Finance at your fingertips.
            </p>
          </div>

          <div class="mb-lg">
            <h2 class="font-manrope font-bold text-h3 text-on-surface">Welcome back</h2>
            <p class="text-body-sm text-on-surface-variant font-inter">
              Please enter your details to sign in.
            </p>
          </div>

          <BaseAlert :message="error" type="error" class="mb-md" />

          <form @submit.prevent="handleLogin" class="space-y-md">

            <BaseInput
              v-model="form.email"
              id="email"
              label="Email Address"
              type="email"
              icon="mail"
              placeholder="name@company.com"
              :error="fieldErrors.email"
            />

            <!-- Password with Forgot Password link -->
            <div class="space-y-xs">
              <div class="flex justify-between items-center">
                <label class="font-inter text-label-caps text-on-surface-variant uppercase tracking-widest">
                  Password
                </label>
                <router-link to="/forgot-password"
                  class="font-inter text-body-sm text-secondary font-semibold hover:underline">
                  Forgot Password?
                </router-link>
              </div>
              <BaseInput
                v-model="form.password"
                id="password"
                type="password"
                icon="lock"
                placeholder="••••••••"
                :showPassword="showPassword"
                :error="fieldErrors.password"
              >
                <template #right>
                  <button type="button" @click="showPassword = !showPassword"
                    class="text-outline hover:text-on-surface transition-colors">
                    <span class="material-symbols-outlined text-[20px]">
                      {{ showPassword ? 'visibility_off' : 'visibility' }}
                    </span>
                  </button>
                </template>
              </BaseInput>
            </div>

            <button
              type="submit"
              :disabled="loading"
              class="w-full py-md bg-primary text-on-primary font-manrope font-bold rounded-lg hover:bg-primary/90 active:scale-[0.98] transition-all flex justify-center items-center gap-xs disabled:opacity-60 disabled:cursor-not-allowed"
            >
              <span v-if="loading" class="material-symbols-outlined animate-spin text-[18px]">refresh</span>
              <span>{{ loading ? 'Signing in...' : 'Sign In' }}</span>
              <span v-if="!loading" class="material-symbols-outlined text-[20px]">login</span>
            </button>
          </form>

          <div class="mt-xl text-center">
            <p class="text-body-sm text-on-surface-variant font-inter">
              Don't have an account?
              <router-link to="/register" class="text-secondary font-bold hover:underline ml-xs">
                Sign Up
              </router-link>
            </p>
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

        <div class="mt-lg flex items-center justify-center gap-sm text-on-surface-variant/60">
          <span class="material-symbols-outlined text-[18px]">verified_user</span>
          <span class="font-inter text-label-caps">Bank-grade security &amp; 256-bit encryption</span>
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
import BaseInput from '@/components/ui/BaseInput.vue'
import BaseAlert from '@/components/ui/BaseAlert.vue'
import { useAuth } from '@/composables/useAuth.js'

const { loading, error, login } = useAuth()

const showPassword = ref(false)
const fieldErrors  = ref({})

const form = ref({ email: '', password: '' })

async function handleLogin() {
  fieldErrors.value = {}
  if (!form.value.email)    { fieldErrors.value.email    = 'Email is required'; return }
  if (!form.value.password) { fieldErrors.value.password = 'Password is required'; return }
  await login(form.value)
}
</script>