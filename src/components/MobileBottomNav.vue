<template>
  <nav v-if="isMobile" class="mobile-bottom-nav" aria-label="Navegación principal">
    <router-link to="/" class="nav-item" :class="{ active: isActive('/') }">
      <i class="fa-solid fa-house" aria-hidden="true"></i>
      <span class="nav-label">Inicio</span>
    </router-link>
    <router-link to="/materias" class="nav-item" :class="{ active: isActive('/materias') }">
      <i class="fa-solid fa-book" aria-hidden="true"></i>
      <span class="nav-label">Materias</span>
    </router-link>
    <router-link to="/alumnos" class="nav-item" :class="{ active: isActive('/alumnos') }">
      <i class="fa-solid fa-children" aria-hidden="true"></i>
      <span class="nav-label">Alumnos</span>
    </router-link>
    <router-link to="/generador" class="nav-item" :class="{ active: isActive('/generador') }">
      <i class="fa-solid fa-wand-magic-sparkles" aria-hidden="true"></i>
      <span class="nav-label">Generador</span>
    </router-link>
  </nav>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch } from 'vue';
import { useRoute } from 'vue-router';

const route = useRoute();
const isMobile = ref(false);
const MOBILE_BREAKPOINT = 991;

function checkMobile() {
  isMobile.value = window.innerWidth <= MOBILE_BREAKPOINT;
}

function isActive(path: string) {
  return route.path === path;
}

watch(
  isMobile,
  (mobile) => {
    if (mobile) document.body.classList.add('has-mobile-bottom-nav');
    else document.body.classList.remove('has-mobile-bottom-nav');
  },
  { immediate: true }
);

onMounted(() => {
  checkMobile();
  window.addEventListener('resize', checkMobile);
});

onUnmounted(() => {
  window.removeEventListener('resize', checkMobile);
  document.body.classList.remove('has-mobile-bottom-nav');
});
</script>

<style scoped>
.mobile-bottom-nav {
  display: none;
}

@media (max-width: 991px) {
  .mobile-bottom-nav {
    display: flex;
    position: fixed;
    bottom: 0;
    left: 0;
    right: 0;
    height: 56px;
    padding-bottom: env(safe-area-inset-bottom, 0);
    background: #fff;
    box-shadow: 0 -2px 10px rgba(0, 0, 0, 0.08);
    z-index: 1020;
    align-items: center;
    justify-content: space-around;
  }

  .nav-item {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 2px;
    padding: 6px 4px;
    color: #6c757d;
    text-decoration: none;
    font-size: 0.7rem;
    min-height: 56px;
  }

  .nav-item i {
    font-size: 1.25rem;
  }

  .nav-item.active {
    color: #0f766e;
    font-weight: 600;
  }
}
</style>

<style>
body.has-mobile-bottom-nav {
  padding-bottom: calc(56px + env(safe-area-inset-bottom, 0px));
}
</style>
