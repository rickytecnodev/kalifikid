<template>
  <div id="app">
    <main>
      <RouterView />
    </main>
    <MobileBottomNav v-if="mostrarNav" />
  </div>
</template>

<script setup lang="ts">
import { computed, watch } from 'vue';
import { RouterView, useRoute } from 'vue-router';
import MobileBottomNav from '@/components/MobileBottomNav.vue';
import { useAuthStore } from '@/stores/authStore';
import { hydrateStores } from '@/composables/useHydrateStores';

const route = useRoute();
const authStore = useAuthStore();
const mostrarNav = computed(() => route.path !== '/login' && !!authStore.user);

watch(
  () => authStore.user,
  (user) => {
    if (user) void hydrateStores();
  },
  { immediate: true }
);
</script>

<style>
.navbar.fixed-top {
  z-index: 1030;
}
</style>
