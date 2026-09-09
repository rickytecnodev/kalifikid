<template>
  <div class="page-with-navbar">
    <Navbar />
    <div class="container py-4">
      <div class="row align-items-center mb-4">
        <div class="col-lg-8">
          <h1 class="h3 fw-bold text-primary mb-2">{{ APP.nombre }}</h1>
          <p class="text-muted mb-0">
            Genera calificaciones descriptivas para preescolar. Los números disponibles
            salen de las descripciones que agregues.
          </p>
        </div>
      </div>

      <div class="row g-3">
        <div class="col-md-4">
          <router-link to="/materias" class="text-decoration-none">
            <div class="card h-100 shadow-sm border-0">
              <div class="card-body p-4">
                <div class="home-icon mb-3">
                  <i class="fa-solid fa-book"></i>
                </div>
                <h2 class="h5 fw-bold text-primary">Materias</h2>
                <p class="text-muted mb-0 small">
                  {{ materiasStore.materias.length }} materias y
                  {{ materiasStore.descripciones.length }} descripciones.
                </p>
              </div>
            </div>
          </router-link>
        </div>
        <div class="col-md-4">
          <router-link to="/alumnos" class="text-decoration-none">
            <div class="card h-100 shadow-sm border-0">
              <div class="card-body p-4">
                <div class="home-icon mb-3">
                  <i class="fa-solid fa-children"></i>
                </div>
                <h2 class="h5 fw-bold text-primary">Alumnos</h2>
                <p class="text-muted mb-0 small">
                  {{ alumnosStore.alumnos.length }} alumnos con nivel asignado por materia.
                </p>
              </div>
            </div>
          </router-link>
        </div>
        <div class="col-md-4">
          <router-link to="/generador" class="text-decoration-none">
            <div class="card h-100 shadow-sm border-0">
              <div class="card-body p-4">
                <div class="home-icon mb-3">
                  <i class="fa-solid fa-wand-magic-sparkles"></i>
                </div>
                <h2 class="h5 fw-bold text-primary">Generador</h2>
                <p class="text-muted mb-0 small">
                  Lista descriptiva por niño y materia, con selección aleatoria.
                </p>
              </div>
            </div>
          </router-link>
        </div>
      </div>

      <div class="mt-4 no-print">
        <button type="button" class="btn btn-outline-secondary btn-sm" @click="onRestore">
          <i class="fa-solid fa-rotate-left me-1"></i>Restaurar datos de ejemplo
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue';
import Swal from 'sweetalert2';
import Navbar from '@/components/Navbar.vue';
import { APP } from '@/data/app';
import { hydrateStores, restoreAllSeeds } from '@/composables/useHydrateStores';
import { useAlumnosStore } from '@/stores/alumnosStore';
import { useMateriasStore } from '@/stores/materiasStore';

const materiasStore = useMateriasStore();
const alumnosStore = useAlumnosStore();

onMounted(() => {
  hydrateStores();
});

async function onRestore() {
  const result = await Swal.fire({
    title: '¿Restaurar datos de ejemplo?',
    text: 'Se reemplazarán materias, alumnos y boletas generadas.',
    icon: 'warning',
    showCancelButton: true,
    confirmButtonText: 'Sí, restaurar',
    cancelButtonText: 'Cancelar',
    confirmButtonColor: '#0f766e'
  });
  if (!result.isConfirmed) return;
  restoreAllSeeds();
  await Swal.fire({
    icon: 'success',
    title: 'Datos restaurados',
    timer: 1400,
    showConfirmButton: false
  });
}
</script>

<style scoped>
.home-icon {
  width: 3rem;
  height: 3rem;
  border-radius: 0.75rem;
  background: rgba(15, 118, 110, 0.12);
  color: #0f766e;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 1.25rem;
}
</style>
