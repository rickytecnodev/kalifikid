<template>
  <nav class="navbar navbar-expand-lg navbar-light py-3 bg-white navbar-califikid shadow-sm fixed-top">
    <div class="container d-flex justify-content-between align-items-center">
      <router-link class="navbar-brand d-flex align-items-center" to="/" @click="closeMenu">
        <img :src="logoPath" alt="CalifiKid" width="40" height="40" class="d-inline-block align-text-top me-2">
        <strong>{{ APP.nombre }}</strong>
      </router-link>
      <button class="navbar-toggler" type="button" @click="toggleMenu" aria-label="Abrir menú">
        <span class="navbar-toggler-icon"></span>
      </button>
      <div class="collapse navbar-collapse justify-content-end" :class="{ show: menuOpen }" id="navbarNav">
        <ul class="navbar-nav navbar-califikid-nav ms-auto align-items-center">
          <li class="nav-item">
            <router-link to="/" class="nav-link nav-califikid-link" @click="closeMenu">
              <i class="fa-solid fa-house me-1"></i>Inicio
            </router-link>
          </li>
          <li class="nav-item">
            <router-link to="/materias" class="nav-link nav-califikid-link" @click="closeMenu">
              <i class="fa-solid fa-book me-1"></i>Materias
            </router-link>
          </li>
          <li class="nav-item">
            <router-link to="/alumnos" class="nav-link nav-califikid-link" @click="closeMenu">
              <i class="fa-solid fa-children me-1"></i>Alumnos
            </router-link>
          </li>
          <li class="nav-item">
            <router-link to="/generador" class="nav-link nav-califikid-link" @click="closeMenu">
              <i class="fa-solid fa-wand-magic-sparkles me-1"></i>Generador
            </router-link>
          </li>
          <li class="nav-item">
            <router-link to="/perfil" class="nav-link nav-califikid-link" @click="closeMenu">
              <i class="fa-solid fa-user me-1"></i>Perfil
            </router-link>
          </li>
          <li class="nav-item">
            <button type="button" class="btn btn-outline-secondary btn-sm ms-lg-2" @click="onLogout">
              <i class="fa-solid fa-right-from-bracket me-1"></i>Salir
            </button>
          </li>
        </ul>
      </div>
    </div>
  </nav>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { APP } from '@/data/app';
import { useAuthStore } from '@/stores/authStore';
import { resetHydration } from '@/composables/useHydrateStores';

const router = useRouter();
const authStore = useAuthStore();
const menuOpen = ref(false);
const logoPath = `${import.meta.env.BASE_URL}img/logo.svg`;

function toggleMenu() {
  menuOpen.value = !menuOpen.value;
}

function closeMenu() {
  menuOpen.value = false;
}

function onLogout() {
  closeMenu();
  resetHydration();
  authStore.logout();
  router.push({ path: '/login' });
}
</script>
