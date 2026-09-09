<template>
  <div class="page-with-navbar">
    <Navbar />
    <div class="container py-4">
      <div class="row justify-content-center">
        <div class="col-md-6 col-lg-5">
          <h1 class="h4 fw-bold text-primary text-center mb-3">Mi perfil</h1>
          <div class="card shadow-sm border">
            <div class="card-body p-4">
              <form @submit.prevent="guardar">
                <div class="mb-3">
                  <label for="nombre" class="form-label">Nombre</label>
                  <input id="nombre" v-model="nombre" type="text" class="form-control" required maxlength="100" autocomplete="name">
                </div>
                <div class="mb-4">
                  <label for="email" class="form-label">Correo</label>
                  <input id="email" v-model="email" type="email" class="form-control" required maxlength="100" autocomplete="email">
                </div>

                <h2 class="h6 fw-bold text-primary mb-2">Cambiar contraseña</h2>
                <p class="text-muted small">Déjalo vacío si no quieres cambiarla. Si la cambias, pide la actual y la nueva dos veces.</p>
                <div class="mb-3">
                  <label for="passwordActual" class="form-label">Contraseña actual</label>
                  <PasswordInput
                    id="passwordActual"
                    v-model="passwordActual"
                    autocomplete="current-password"
                    :required="cambiaPassword"
                  />
                </div>
                <div class="mb-3">
                  <label for="passwordNueva" class="form-label">Contraseña nueva</label>
                  <PasswordInput
                    id="passwordNueva"
                    v-model="passwordNueva"
                    autocomplete="new-password"
                    :minlength="6"
                  />
                </div>
                <div class="mb-4">
                  <label for="passwordConfirma" class="form-label">Confirmar contraseña nueva</label>
                  <PasswordInput
                    id="passwordConfirma"
                    v-model="passwordConfirma"
                    autocomplete="new-password"
                    :required="cambiaPassword"
                  />
                </div>

                <button type="submit" class="btn btn-primary w-100" :disabled="guardando">
                  {{ guardando ? 'Guardando...' : 'Guardar cambios' }}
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
import { computed, onMounted, ref } from 'vue';
import Swal from 'sweetalert2';
import Navbar from '@/components/Navbar.vue';
import { hydrateStores } from '@/composables/useHydrateStores';
import { useAuthStore } from '@/stores/authStore';
import PasswordInput from '@/components/PasswordInput.vue';

const authStore = useAuthStore();
const nombre = ref('');
const email = ref('');
const passwordActual = ref('');
const passwordNueva = ref('');
const passwordConfirma = ref('');
const guardando = ref(false);

const cambiaPassword = computed(() =>
  passwordActual.value.length > 0 || passwordNueva.value.length > 0 || passwordConfirma.value.length > 0
);

onMounted(() => {
  void hydrateStores();
  nombre.value = authStore.user?.nombre ?? '';
  email.value = authStore.user?.email ?? '';
});

function limpiarPasswords() {
  passwordActual.value = '';
  passwordNueva.value = '';
  passwordConfirma.value = '';
}

async function guardar() {
  if (cambiaPassword.value) {
    if (!passwordActual.value.trim()) {
      await Swal.fire({ icon: 'warning', title: 'Falta la contraseña actual' });
      return;
    }
    if (passwordNueva.value.length < 6) {
      await Swal.fire({ icon: 'warning', title: 'La nueva contraseña debe tener al menos 6 caracteres' });
      return;
    }
    if (passwordNueva.value !== passwordConfirma.value) {
      await Swal.fire({ icon: 'warning', title: 'La confirmación no coincide', text: 'Escribe la nueva contraseña igual las dos veces.' });
      return;
    }
  }

  guardando.value = true;
  try {
    await authStore.actualizarPerfil({
      nombre: nombre.value,
      email: email.value,
      passwordActual: cambiaPassword.value ? passwordActual.value : undefined,
      passwordNueva: cambiaPassword.value ? passwordNueva.value : undefined
    });
    limpiarPasswords();
    await Swal.fire({
      icon: 'success',
      title: 'Perfil actualizado',
      timer: 1400,
      showConfirmButton: false
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'No se pudo guardar el perfil.';
    await Swal.fire({ icon: 'error', title: 'Error', text: message });
  } finally {
    guardando.value = false;
  }
}
</script>

<style scoped>
.card:hover {
  transform: none;
}
</style>
