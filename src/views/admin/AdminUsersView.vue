<template>

    <div class="max-w-[1300px] mx-auto">
      <div class="flex justify-between items-start mb-lg">
        <div>
          <h1 class="font-manrope font-extrabold text-page-header text-on-surface">Users</h1>
          <p class="text-body-md text-on-surface-variant font-inter">
            Manage all registered users — {{ users.length }} total
          </p>
        </div>
      </div>

      <!-- Search -->
      <div class="relative mb-lg">
        <span class="material-symbols-outlined absolute left-[0.875rem] top-1/2 -translate-y-1/2 text-outline text-[20px]">search</span>
        <input v-model="search" type="text" placeholder="Search by name or email..."
          class="w-full pl-[2.75rem] pr-md py-sm bg-surface-container-lowest border border-outline-variant rounded-xl text-body-md outline-none focus:border-secondary-fixed-dim focus:ring-2 focus:ring-secondary-fixed-dim/20 transition-all" />
      </div>

      <BaseAlert :message="actionMsg" :type="actionType" class="mb-md" dismissible @dismiss="actionMsg = null" />

      <!-- Table -->
      <div class="bg-surface-container-lowest rounded-2xl card-shadow border border-outline-variant/30 overflow-hidden">
        <div class="hidden md:grid grid-cols-[1fr_1fr_auto_auto] gap-md px-lg py-sm border-b border-outline-variant/30 bg-surface-container">
          <p class="font-inter text-label-caps text-on-surface-variant uppercase tracking-widest">Name</p>
          <p class="font-inter text-label-caps text-on-surface-variant uppercase tracking-widest">Email</p>
          <p class="font-inter text-label-caps text-on-surface-variant uppercase tracking-widest">Role</p>
          <p class="font-inter text-label-caps text-on-surface-variant uppercase tracking-widest">Actions</p>
        </div>

        <div v-if="loading" class="p-lg space-y-md">
          <div v-for="i in 5" :key="i" class="flex items-center gap-md animate-pulse">
            <div class="w-9 h-9 rounded-full bg-surface-container-high flex-shrink-0"></div>
            <div class="flex-1 space-y-xs">
              <div class="h-3 bg-surface-container-high rounded w-32"></div>
              <div class="h-3 bg-surface-container-high rounded w-48"></div>
            </div>
          </div>
        </div>

        <div v-else-if="!filtered.length" class="flex flex-col items-center py-xl text-on-surface-variant">
          <span class="material-symbols-outlined text-[48px] mb-md opacity-40">group</span>
          <p class="font-manrope font-semibold text-body-md">No users found</p>
        </div>

        <div v-else class="divide-y divide-outline-variant/30">
          <div v-for="user in filtered" :key="user.id"
            class="flex flex-col md:grid md:grid-cols-[1fr_1fr_auto_auto] gap-sm md:gap-md items-start md:items-center px-lg py-md hover:bg-surface-container/50 transition-colors">

            <!-- Name + avatar -->
            <div class="flex items-center gap-md">
              <div class="w-9 h-9 rounded-full bg-primary-container flex items-center justify-center flex-shrink-0">
                <span class="font-manrope font-bold text-on-primary-container text-[13px]">
                  {{ user.name?.charAt(0).toUpperCase() }}
                </span>
              </div>
              <div>
                <p class="font-manrope font-semibold text-body-md text-on-surface">{{ user.name }}</p>
                <p class="text-body-sm text-on-surface-variant md:hidden">{{ user.email }}</p>
              </div>
            </div>

            <!-- Email -->
            <p class="hidden md:block text-body-sm text-on-surface-variant font-inter">{{ user.email }}</p>

            <!-- Role badge + Actions: one line on mobile, separate grid cols on md+ -->
            <div class="flex items-center gap-xs md:contents">
              <span :class="[
                'text-[10px] font-bold uppercase tracking-wider px-sm py-xs rounded-full',
                user.role === 'ROLE_ADMIN'
                  ? 'bg-primary-container text-on-primary-container'
                  : 'bg-secondary-container text-on-secondary-container',
              ]">{{ user.role === 'ROLE_ADMIN' ? 'Admin' : 'User' }}</span>

              <!-- Actions -->
              <div class="flex items-center gap-xs">
                <button
                  v-if="user.role === 'ROLE_USER'"
                  @click="promoteUser(user)"
                  :disabled="actionLoading === user.id"
                  class="flex items-center gap-xs text-body-sm text-on-surface-variant border border-outline-variant hover:bg-surface-container px-sm py-xs rounded-lg transition-all disabled:opacity-50 font-semibold"
                >
                  <span v-if="actionLoading === user.id"
                    class="material-symbols-outlined text-[16px] animate-spin">refresh</span>
                  <span v-else class="material-symbols-outlined text-[16px]">arrow_upward</span>
                  Promote
                </button>

                <button
                  v-if="user.role === 'ROLE_ADMIN'"
                  @click="demoteUser(user)"
                  :disabled="actionLoading === user.id"
                  class="flex items-center gap-xs text-body-sm text-on-surface-variant border border-outline-variant hover:bg-surface-container px-sm py-xs rounded-lg transition-all disabled:opacity-50 font-semibold"
                >
                  <span v-if="actionLoading === user.id"
                    class="material-symbols-outlined text-[16px] animate-spin">refresh</span>
                  <span v-else class="material-symbols-outlined text-[16px]">arrow_downward</span>
                  Demote
                </button>

                <button
                  @click="deleteUser(user)"
                  :disabled="actionLoading === user.id"
                  class="flex items-center gap-xs text-body-sm text-error border border-error/30 hover:bg-error-container px-sm py-xs rounded-lg transition-all disabled:opacity-50 font-semibold"
                >
                  <span class="material-symbols-outlined text-[16px]">delete</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Role change notice modal -->
      <Transition name="alert">
        <div v-if="showRoleNotice"
          class="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-container-padding">
          <div class="bg-surface-container-lowest rounded-2xl p-lg card-shadow max-w-[400px] w-full border border-outline-variant/30">
            <div class="flex items-center gap-md mb-md">
              <div class="w-10 h-10 rounded-full bg-secondary-container flex items-center justify-center flex-shrink-0">
                <span class="material-symbols-outlined text-on-secondary-container">info</span>
              </div>
              <h3 class="font-manrope font-bold text-body-lg text-on-surface">Role Updated</h3>
            </div>
            <p class="text-body-md text-on-surface-variant font-inter mb-lg">
              <strong class="text-on-surface">{{ noticeUserName }}</strong>
              {{ noticeMsg }}
              Their session will reflect the new role on next login.
            </p>
            <button
              @click="showRoleNotice = false"
              class="w-full py-sm bg-primary text-on-primary font-manrope font-bold rounded-lg hover:bg-primary/90 transition-all"
            >
              Got it
            </button>
          </div>
        </div>
      </Transition>
    </div>

</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { adminApi } from '@/api/admin.api.js'
import BaseAlert from '@/components/ui/BaseAlert.vue'

const users         = ref([])
const loading       = ref(false)
const actionLoading = ref(null)
const search        = ref('')
const actionMsg     = ref(null)
const actionType    = ref('success')

// Role change notice modal
const showRoleNotice  = ref(false)
const noticeUserName  = ref('')
const noticeMsg       = ref('')

onMounted(fetchUsers)

async function fetchUsers() {
  loading.value = true
  try {
    const res   = await adminApi.getAllUsers()
    users.value = res.data
  } finally {
    loading.value = false
  }
}

const filtered = computed(() => {
  const q = search.value.toLowerCase()
  return !q ? users.value : users.value.filter(u =>
    u.name?.toLowerCase().includes(q) || u.email?.toLowerCase().includes(q))
})

async function promoteUser(user) {
  actionLoading.value = user.id
  try {
    await adminApi.promoteUser(user.id)
    actionMsg.value  = `${user.name} promoted to Admin successfully`
    actionType.value = 'success'

    // Show notice — role change only takes effect after the user logs in again
    noticeUserName.value = user.name
    noticeMsg.value = 'has been promoted to Admin.'
    showRoleNotice.value = true

    await fetchUsers()
  } catch (e) {
    actionMsg.value  = e.response?.data?.error || 'Promote failed'
    actionType.value = 'error'
  } finally {
    actionLoading.value = null
  }
}

async function demoteUser(user) {
  actionLoading.value = user.id
  try {
    await adminApi.demoteUser(user.id)
    actionMsg.value  = `${user.name} demoted to User successfully`
    actionType.value = 'success'

    // Show notice — role change only takes effect after the user logs in again
    noticeUserName.value = user.name
    noticeMsg.value = 'has been demoted to User.'
    showRoleNotice.value = true

    await fetchUsers()
  } catch (e) {
    actionMsg.value  = e.response?.data?.error || 'Demote failed'
    actionType.value = 'error'
  } finally {
    actionLoading.value = null
  }
}

async function deleteUser(user) {
  if (!confirm(`Delete ${user.name}? This cannot be undone.`)) return
  actionLoading.value = user.id
  try {
    await adminApi.deleteUser(user.id)
    actionMsg.value  = `${user.name} deleted`
    actionType.value = 'success'
    await fetchUsers()
  } catch (e) {
    actionMsg.value  = e.response?.data?.error || 'Delete failed'
    actionType.value = 'error'
  } finally {
    actionLoading.value = null
  }
}
</script>

<style scoped>
.alert-enter-active, .alert-leave-active { transition: all 0.2s ease; }
.alert-enter-from, .alert-leave-to { opacity: 0; transform: scale(0.95); }
</style>