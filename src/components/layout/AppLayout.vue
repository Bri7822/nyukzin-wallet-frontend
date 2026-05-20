<template>
  <div class="min-h-screen bg-background">

    <!-- Navbar: fixed top bar -->
    <Navbar />

    <!-- Sidebar: fixed left panel (desktop) or bottom nav (mobile) -->
    <Sidebar />

    <!--
      Main content area:

      Mobile/tablet (default):
        pt-16  — clears the fixed navbar (64px)
        pb-24  — clears the fixed bottom nav
        px-container-padding — side padding

      Desktop (lg):
        ml-60  — clears the fixed sidebar (240px)
        pt-16  — clears the fixed navbar
        pb-0   — no bottom nav on desktop
        px-lg  — more breathing room
    -->
    <main class="pt-20 pb-24 px-container-padding py-lg lg:ml-60 lg:pb-0 lg:px-lg ">
      <!--
        RouterView slot + KeepAlive:
        - RouterView exposes the matched component via the slot
        - KeepAlive caches it in memory after the first mount
        - Navigating away and back reuses the cached instance —
          onMounted does NOT re-fire, no loading skeletons, instant switch
      -->
      <RouterView v-slot="{ Component }">
        <Transition name="page" mode="out-in">
          <KeepAlive>
            <component :is="Component" />
          </KeepAlive>
        </Transition>
      </RouterView>
    </main>

  </div>
</template>

<script setup>
import Navbar  from '@/components/layout/Navbar.vue'
import Sidebar from '@/components/layout/Sidebar.vue'
</script>

<style scoped>
.page-enter-active,
.page-leave-active {
  transition: opacity 0.15s ease, transform 0.15s ease;
}
.page-enter-from {
  opacity: 0;
  transform: translateY(6px);
}
.page-leave-to {
  opacity: 0;
  transform: translateY(-6px);
}
</style>