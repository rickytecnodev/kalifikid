<template>
  <div class="page-with-navbar">
    <Navbar />
    <div class="container py-4">
      <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3 no-print">
        <div>
          <h1 class="h4 fw-bold text-primary mb-1">Generador</h1>
          <p class="text-muted small mb-0">
            <span v-if="isHydrating">Cargando...</span>
            <span v-else>
              {{ alumnosStore.alumnos.length }} alumnos · {{ materiasStore.materias.length }} materias
              <span v-if="generadorStore.tieneResultados"> · {{ generadorStore.totalTextos }} textos</span>
            </span>
          </p>
        </div>
        <div class="d-flex flex-wrap gap-2">
          <button type="button" class="btn btn-primary btn-sm" @click="onGenerar">
            <i class="fa-solid fa-wand-magic-sparkles me-1"></i>
            {{ generadorStore.tieneResultados ? 'Regenerar' : 'Generar' }}
          </button>
          <button type="button" class="btn btn-outline-primary btn-sm" :disabled="!generadorStore.tieneResultados"
            @click="onDescargar">
            <i class="fa-solid fa-file-arrow-down me-1"></i>Descargar
          </button>
          <button type="button" class="btn btn-outline-secondary btn-sm" :disabled="!generadorStore.tieneResultados"
            @click="onLimpiar">
            <i class="fa-solid fa-eraser me-1"></i>Limpiar
          </button>
        </div>
      </div>

      <EstadoCarga v-if="isHydrating" />
      <template v-else>
      <div v-if="pendientes.length" class="alert alert-warning no-print py-2" role="alert">
        <i class="fa-solid fa-circle-info me-1"></i>
        {{ pendientes.length }}
        {{ pendientes.length === 1 ? 'alumno aún no tiene' : 'alumnos aún no tienen' }}
        todas sus calificaciones. Solo se generarán las boletas de los
        {{ alumnosEvaluados.length }} {{ alumnosEvaluados.length === 1 ? 'alumno evaluado' : 'alumnos evaluados' }}.
      </div>

      <div v-if="!generadorStore.tieneResultados" class="text-center py-5 no-print">
        <i class="fa-solid fa-wand-magic-sparkles fa-3x text-muted mb-3"></i>
        <p class="text-muted mb-3">
          <template v-if="alumnosEvaluados.length">
            Genera las calificaciones descriptivas de los
            {{ alumnosEvaluados.length }} {{ alumnosEvaluados.length === 1 ? 'alumno evaluado' : 'alumnos evaluados' }}.
          </template>
          <template v-else>
            Aún no hay alumnos con calificaciones. Captura al menos una para poder generar.
          </template>
        </p>
        <button type="button" class="btn btn-primary" :disabled="!alumnosEvaluados.length" @click="onGenerar">
          Generar calificaciones
        </button>
      </div>

      <BoletasList v-else :boletas="generadorStore.boletas" />
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted } from 'vue';
import Swal from 'sweetalert2';
import Navbar from '@/components/Navbar.vue';
import BoletasList from '@/components/generador/BoletasList.vue';
import EstadoCarga from '@/components/EstadoCarga.vue';
import { hydrateStores, isHydrating } from '@/composables/useHydrateStores';
import { useAlumnosStore } from '@/stores/alumnosStore';
import { useGeneradorStore } from '@/stores/generadorStore';
import { useMateriasStore } from '@/stores/materiasStore';
import { alumnosConCalificaciones, alumnosPendientesDeCalificar } from '@/utils/calificacionesPendientes';
import { descargarBoletasCsv } from '@/utils/csvBoletas';

const materiasStore = useMateriasStore();
const alumnosStore = useAlumnosStore();
const generadorStore = useGeneradorStore();

const pendientes = computed(() =>
  alumnosPendientesDeCalificar(alumnosStore.ordenados, materiasStore.materias)
);

const alumnosEvaluados = computed(() =>
  alumnosConCalificaciones(alumnosStore.ordenados, materiasStore.materias)
);

onMounted(() => {
  void hydrateStores();
});

function onGenerar() {
  if (!alumnosStore.alumnos.length || !materiasStore.materias.length) {
    Swal.fire({
      icon: 'info',
      title: 'Faltan datos',
      text: 'Necesitas al menos un alumno y una materia para generar.'
    });
    return;
  }
  if (!alumnosEvaluados.value.length) {
    Swal.fire({
      icon: 'info',
      title: 'Sin alumnos evaluados',
      text: 'Captura al menos una calificación en Alumnos para poder generar.'
    });
    return;
  }
  generadorStore.generar();
}

function onDescargar() {
  if (!generadorStore.tieneResultados) return;
  descargarBoletasCsv(generadorStore.boletas, materiasStore.materias);
}

async function onLimpiar() {
  if (!generadorStore.tieneResultados) return;
  const result = await Swal.fire({
    title: '¿Limpiar generación?',
    text: 'Se quitan las boletas generadas. Los alumnos y las calificaciones no se tocan.',
    icon: 'warning',
    showCancelButton: true,
    confirmButtonText: 'Limpiar',
    cancelButtonText: 'Cancelar',
    confirmButtonColor: '#0f766e'
  });
  if (!result.isConfirmed) return;
  generadorStore.limpiar();
}
</script>
