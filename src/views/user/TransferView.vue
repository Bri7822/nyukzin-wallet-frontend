<template>
  <div class="max-w-[1300px] mx-auto">

    <!-- Header row with Scan to Pay button -->
    <div class="mb-lg">
      <div class="flex items-center justify-between">
        <h1 class="font-manrope font-extrabold text-h2 text-on-surface">Send Money</h1>
        <button
          @click="scannerOpen = true"
          class="flex items-center gap-sm px-lg py-sm bg-secondary-container text-on-secondary-container font-manrope font-bold text-body-sm rounded-xl hover:bg-secondary-fixed-dim active:scale-[0.98] transition-all flex-shrink-0"
        >
          <span class="material-symbols-outlined text-[20px]">qr_code_scanner</span>
          Scan to Pay
        </button>
      </div>
      <p class="text-body-md text-on-surface-variant font-inter mt-xs">
        Transfer funds securely to any Nyukzin wallet instantly.
      </p>
    </div>
    <!-- QR Scanner Modal -->
    <QrScanner
      :show="scannerOpen"
      @close="scannerOpen = false"
      @scanned="onScanned"
    />

    <div class="bg-surface-container-lowest rounded-2xl p-lg card-shadow border border-outline-variant/30">

      <!-- Pre-filled notice from QR scan -->
      <Transition name="alert">
        <div v-if="scannedFrom"
          class="flex items-center gap-sm p-md bg-secondary-container rounded-xl border border-secondary-fixed-dim/30 mb-lg">
          <span class="material-symbols-outlined text-on-secondary-container text-[20px]">qr_code_scanner</span>
          <div class="flex-1 min-w-0">
            <p class="font-manrope font-bold text-body-sm text-on-secondary-container">
              Sending to {{ scannedFrom }}
            </p>
            <p class="text-[11px] text-on-secondary-container/70 font-inter">
              Pre-filled from QR scan
            </p>
          </div>
          <button @click="clearScanned"
            class="text-on-secondary-container/60 hover:text-on-secondary-container transition-colors flex-shrink-0">
            <span class="material-symbols-outlined text-[18px]">close</span>
          </button>
        </div>
      </Transition>

      <!-- Alerts -->
      <BaseAlert :message="error"   type="error"   class="mb-md" dismissible @dismiss="clearMessages" />
      <BaseAlert :message="success" type="success" class="mb-md" />

      <form @submit.prevent="handleTransfer" class="space-y-lg">

        <!-- Receiver Email — searchable dropdown -->
        <div class="space-y-xs">
          <label class="font-inter text-label-caps text-on-surface-variant uppercase tracking-widest">
            Recipient Email
          </label>

          <!-- Search input -->
          <div class="relative">
            <div class="flex items-center bg-surface-container-low border rounded-lg overflow-hidden transition-all"
              :class="dropdownOpen ? 'border-secondary-fixed-dim ring-2 ring-secondary-fixed-dim/20' : 'border-outline-variant'">
              <span class="material-symbols-outlined text-on-surface-variant text-[20px] ml-md">mail</span>
              <input
                v-model="emailSearch"
                type="email"
                placeholder="Search by email address..."
                autocomplete="off"
                class="flex-1 py-md px-sm bg-transparent border-none focus:ring-0 outline-none font-inter text-body-md text-on-surface"
                @input="onEmailInput"
                @focus="dropdownOpen = filteredUsers.length > 0"
                @keydown.escape="dropdownOpen = false"
                @keydown.enter.prevent="selectFirstUser"
              />
              <!-- Clear button -->
              <button v-if="emailSearch" type="button" @click="clearEmail"
                class="mr-md text-on-surface-variant hover:text-error transition-colors">
                <span class="material-symbols-outlined text-[18px]">close</span>
              </button>
              <!-- Loading spinner -->
              <span v-if="lookupLoading" class="mr-md material-symbols-outlined text-[18px] animate-spin text-secondary">refresh</span>
            </div>

            <!-- Dropdown list -->
            <Transition name="dropdown">
              <div v-if="dropdownOpen && filteredUsers.length > 0"
                class="absolute top-full left-0 right-0 mt-xs bg-surface-container-lowest border border-outline-variant/50 rounded-xl shadow-lg z-50 overflow-hidden max-h-[220px] overflow-y-auto">
                <button
                  v-for="user in filteredUsers"
                  :key="user.email"
                  type="button"
                  @click="selectUser(user)"
                  class="w-full flex items-center gap-md px-md py-sm hover:bg-surface-container transition-colors text-left"
                >
                  <div class="w-9 h-9 rounded-full bg-primary-container flex items-center justify-center flex-shrink-0">
                    <span class="font-manrope font-bold text-secondary-fixed text-body-sm">
                      {{ user.name.charAt(0).toUpperCase() }}
                    </span>
                  </div>
                  <div>
                    <p class="font-manrope font-semibold text-body-sm text-on-surface">{{ user.name }}</p>
                    <p class="text-[11px] text-on-surface-variant font-inter">{{ user.email }}</p>
                  </div>
                  <span v-if="selectedUser?.email === user.email"
                    class="ml-auto material-symbols-outlined text-[18px] text-secondary">check_circle</span>
                </button>
              </div>
            </Transition>

            <!-- No results -->
            <Transition name="dropdown">
              <div v-if="dropdownOpen && emailSearch.length > 1 && filteredUsers.length === 0 && !lookupLoading"
                class="absolute top-full left-0 right-0 mt-xs bg-surface-container-lowest border border-outline-variant/50 rounded-xl shadow-lg z-50 p-md text-center">
                <p class="text-body-sm text-on-surface-variant font-inter">No users found</p>
              </div>
            </Transition>
          </div>

          <!-- Selected user chip -->
          <div v-if="selectedUser"
            class="flex items-center gap-sm p-sm bg-secondary-container/50 rounded-lg border border-secondary-fixed-dim/30">
            <div class="w-8 h-8 rounded-full bg-primary-container flex items-center justify-center flex-shrink-0">
              <span class="font-manrope font-bold text-secondary-fixed text-[12px]">
                {{ selectedUser.name.charAt(0).toUpperCase() }}
              </span>
            </div>
            <div class="flex-1 min-w-0">
              <p class="font-manrope font-semibold text-body-sm text-on-surface truncate">{{ selectedUser.name }}</p>
              <p class="text-[11px] text-on-surface-variant font-inter truncate">{{ selectedUser.email }}</p>
            </div>
            <span class="material-symbols-outlined text-[16px] text-on-secondary-container"
              style="font-variation-settings: 'FILL' 1">verified</span>
          </div>

          <p v-if="fieldErrors.receiverEmail" class="text-body-sm text-error flex items-center gap-xs">
            <span class="material-symbols-outlined text-[16px]">error</span>
            {{ fieldErrors.receiverEmail }}
          </p>
        </div>

        <!-- Amount -->
        <div class="space-y-xs">
          <label class="font-inter text-label-caps text-on-surface-variant uppercase tracking-widest">
            Amount (ZAR)
          </label>
          <div class="relative flex items-center bg-surface-container-low border border-outline-variant rounded-lg overflow-hidden
            focus-within:border-secondary-fixed-dim focus-within:ring-2 focus-within:ring-secondary-fixed-dim/20">
            <span class="px-md font-manrope font-bold text-on-surface-variant text-body-lg">R</span>
            <input
              v-model="form.amount"
              type="number"
              step="0.01"
              min="0.01"
              placeholder="0.00"
              class="flex-1 py-md pr-md bg-transparent border-none focus:ring-0 outline-none font-manrope font-bold text-h3 text-on-surface"
            />
          </div>
          <p v-if="fieldErrors.amount" class="text-body-sm text-error flex items-center gap-xs">
            <span class="material-symbols-outlined text-[16px]">error</span>
            {{ fieldErrors.amount }}
          </p>

          <!-- Quick select -->
          <div class="flex gap-sm pt-xs">
            <button
              v-for="amount in quickAmounts"
              :key="amount"
              type="button"
              @click="form.amount = amount"
              :class="[
                'flex-1 py-xs rounded-lg border text-body-sm font-bold font-manrope transition-all',
                form.amount == amount
                  ? 'bg-primary text-on-primary border-primary'
                  : 'border-outline-variant text-on-surface-variant hover:bg-surface-container',
              ]"
            >
              R{{ amount }}
            </button>
          </div>
        </div>

        <!-- Balance -->
        <div class="flex items-center justify-between py-sm px-md bg-surface-container rounded-lg">
          <span class="text-body-sm text-on-surface-variant font-inter">Available balance</span>
          <span class="font-manrope font-bold text-body-md text-on-surface">
            {{ formatCurrency(walletStore.balance) }}
          </span>
        </div>

        <!-- Submit -->
        <button
          type="submit"
          :disabled="loading || !selectedUser"
          class="w-full py-md bg-primary text-on-primary font-manrope font-bold rounded-lg hover:bg-primary/90 active:scale-[0.98] transition-all flex justify-center items-center gap-xs disabled:opacity-60 disabled:cursor-not-allowed"
        >
          <span v-if="loading" class="material-symbols-outlined animate-spin text-[18px]">refresh</span>
          <span class="material-symbols-outlined text-[20px]" v-if="!loading">send</span>
          {{ loading ? 'Processing...' : 'Send Money' }}
        </button>
      </form>
    </div>

    <!-- Recent recipients -->
    <div v-if="recentRecipients.length" class="mt-lg">
      <h2 class="font-manrope font-bold text-body-lg text-on-surface mb-md">Recent Recipients</h2>
      <div class="grid grid-cols-2 gap-md">
        <button
          v-for="r in recentRecipients"
          :key="r.walletId"
          @click="prefillRecipient(r)"
          class="flex items-center gap-md p-md bg-surface-container-lowest rounded-xl border border-outline-variant/30 card-shadow hover:border-secondary transition-all text-left"
        >
          <div class="w-10 h-10 rounded-full bg-secondary-container flex items-center justify-center flex-shrink-0">
            <span class="font-manrope font-bold text-on-secondary-container text-body-sm">
              {{ (r.name || '?').charAt(0).toUpperCase() }}
            </span>
          </div>
          <div>
            <p class="font-manrope font-semibold text-body-sm text-on-surface">{{ r.name }}</p>
            <p class="text-[11px] text-on-surface-variant">Wallet #{{ r.walletId }}</p>
          </div>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute, useRouter }  from 'vue-router'
import { useAuthStore }         from '@/stores/auth.store.js'
import { useWalletStore }       from '@/stores/wallet.store.js'
import { useTransaction }       from '@/composables/useTransaction.js'
import { formatCurrency }       from '@/utils/formatCurrency.js'
import api                      from '@/api/axios.js'
import BaseInput                from '@/components/ui/BaseInput.vue'
import BaseAlert                from '@/components/ui/BaseAlert.vue'
import QrScanner                from '@/components/ui/QrScanner.vue'

const route       = useRoute()
const router      = useRouter()
const auth        = useAuthStore()
const walletStore = useWalletStore()
const { loading, error, success, transfer, clearMessages } = useTransaction()

const quickAmounts    = [50, 100, 500]
const fieldErrors     = ref({})
const scannerOpen     = ref(false)
const scannedFrom     = ref(route.query.name || '')
const emailSearch     = ref('')
const dropdownOpen    = ref(false)
const selectedUser    = ref(null)
const allUsers        = ref([])
const lookupLoading   = ref(false)

const form = ref({
  amount: '',
})

// If navigated from QR scan with ?email=xxx
onMounted(async () => {
  await walletStore.fetchBalance()
  await walletStore.fetchHistory()
  await loadAllUsers()

  // Pre-fill from QR scan query params
  if (route.query.email) {
    const found = allUsers.value.find(u => u.email === route.query.email)
    if (found) selectUser(found)
  }
})

async function loadAllUsers() {
  try {
    const res = await api.get('/wallets/users')
    allUsers.value = res.data
  } catch (e) {
    console.error('Failed to load users', e)
  }
}

// Filter users based on search input
const filteredUsers = computed(() => {
  if (!emailSearch.value || emailSearch.value.length < 1) return allUsers.value.slice(0, 6)
  const q = emailSearch.value.toLowerCase()
  return allUsers.value.filter(u =>
    u.email.toLowerCase().includes(q) || u.name.toLowerCase().includes(q)
  ).slice(0, 6)
})

function onEmailInput() {
  selectedUser.value = null
  dropdownOpen.value = true
}

function selectUser(user) {
  selectedUser.value = user
  emailSearch.value  = user.email
  dropdownOpen.value = false
}

function selectFirstUser() {
  if (filteredUsers.value.length > 0) selectUser(filteredUsers.value[0])
}

function clearEmail() {
  emailSearch.value  = ''
  selectedUser.value = null
  dropdownOpen.value = false
}

// Called when QrScanner emits a successful scan
async function onScanned({ email, name, walletId }) {
  scannedFrom.value = name || email || `Wallet #${walletId}`

  if (email) {
    const found = allUsers.value.find(u => u.email === email)
    if (found) {
      selectUser(found)
      return
    }
    // Try lookup if not in list
    try {
      const res = await api.get(`/wallets/lookup?email=${encodeURIComponent(email)}`)
      selectUser({ name: res.data.name, email: res.data.email })
    } catch (e) {
      error.value = 'User not found for scanned QR code.'
    }
  }
}

function clearScanned() {
  scannedFrom.value = ''
  clearEmail()
  router.replace({ path: '/transfer' })
}

function prefillRecipient(r) {
  // Try to find by walletId in allUsers — fallback to name only
  const found = allUsers.value.find(u => u.name === r.name)
  if (found) selectUser(found)
}

const recentRecipients = computed(() => {
  const seen = new Set()
  return walletStore.transactions
    .filter(tx =>
      tx.type === 'SEND' &&
      tx.senderWalletId === auth.walletId &&
      tx.receiverWalletId !== auth.walletId
    )
    .filter(tx => {
      if (seen.has(tx.receiverWalletId)) return false
      seen.add(tx.receiverWalletId)
      return true
    })
    .slice(0, 4)
    .map(tx => ({ walletId: tx.receiverWalletId, name: tx.receiverName }))
})

async function handleTransfer() {
  fieldErrors.value = {}

  if (!selectedUser.value) {
    fieldErrors.value.receiverEmail = 'Please select a recipient'
    return
  }
  if (!form.value.amount || form.value.amount <= 0) {
    fieldErrors.value.amount = 'Amount must be greater than 0'
    return
  }

  // Resolve wallet ID from email
  try {
    lookupLoading.value = true
    const res = await api.get(`/wallets/lookup?email=${encodeURIComponent(selectedUser.value.email)}`)
    const receiverWalletId = res.data.walletId

    const result = await transfer({
      receiverWalletId: Number(receiverWalletId),
      amount:           Number(form.value.amount),
    })

    if (result) {
      form.value         = { amount: '' }
      selectedUser.value = null
      emailSearch.value  = ''
      scannedFrom.value  = ''
      router.replace({ path: '/transfer' })
    }
  } catch (e) {
    error.value = e?.response?.data?.error || 'Failed to resolve recipient wallet.'
  } finally {
    lookupLoading.value = false
  }
}

// Close dropdown on outside click
function handleOutsideClick(e) {
  if (!e.target.closest('.relative')) dropdownOpen.value = false
}
onMounted(() => document.addEventListener('click', handleOutsideClick))
</script>

<style scoped>
.alert-enter-active, .alert-leave-active { transition: all 0.2s ease; }
.alert-enter-from, .alert-leave-to { opacity: 0; transform: translateY(-8px); }

.dropdown-enter-active, .dropdown-leave-active { transition: all 0.15s ease; }
.dropdown-enter-from, .dropdown-leave-to { opacity: 0; transform: translateY(-4px); }
</style>