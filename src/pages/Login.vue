<template>
  <div class="login-page">
    <div class="container py-5">
      <div class="row justify-content-center">
        <div class="col-md-5">
          <div class="text-center mb-4">
            <img :src="logoPath" alt="CalifiKid" width="64" height="64" class="mb-2">
            <h1 class="h4 fw-bold text-primary mb-1">CalifiKid</h1>
            <p class="text-muted small mb-0">Inicia sesión para entrar al sistema</p>
          </div>
          <div class="card shadow-sm border">
            <div class="card-body p-4">
              <div v-if="authStore.error" class="alert alert-danger py-2">{{ authStore.error }}</div>
              <form @submit.prevent="submit">
                <div class="mb-3">
                  <label for="email" class="form-label">Correo</label>
                  <input
                    id="email"
                    v-model="email"
                    type="email"
                    class="form-control"
                    required
                    autocomplete="email"
                  >
                </div>
                <div class="mb-3">
                  <label for="password" class="form-label">Contraseña</label>
                  <PasswordInput
                    id="password"
                    v-model="password"
                    autocomplete="current-password"
                    required
                  />
                </div>
                <button type="submit" class="btn btn-primary w-100" :disabled="authStore.loading">
                  {{ authStore.loading ? 'Entrando...' : 'Entrar' }}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import Swal from 'sweetalert2';
import { useAuthStore } from '@/stores/authStore';
import { hydrateStores } from '@/composables/useHydrateStores';
import PasswordInput from '@/components/PasswordInput.vue';

const router = useRouter();
const authStore = useAuthStore();
const email = ref('');
const password = ref('');
const logoPath = `${import.meta.env.BASE_URL}img/logo.svg`;

async function submit() {
  Swal.fire({
    title: 'Iniciando sesión...',
    allowOutsideClick: false,
    allowEscapeKey: false,
    didOpen: () => {
      Swal.showLoading();
    }
  });

  const ok = await authStore.login(email.value, password.value);
  if (!ok) {
    Swal.close();
    await Swal.fire({
      icon: 'error',
      title: 'No se pudo iniciar sesión',
      text: authStore.error || 'Correo o contraseña incorrectos.'
    });
    return;
  }

  await hydrateStores(true);
  Swal.close();
  await Swal.fire({
    icon: 'success',
    title: `Hola, ${authStore.user?.nombre}`,
    timer: 1200,
    showConfirmButton: false
  });
  router.push({ path: '/' });
}
</script>

<style scoped>
.login-page {
  min-height: 100vh;
  background: #f8faf9;
}

.card:hover {
  transform: none;
}
</style>
