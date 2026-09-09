<template>
  <div>
    <article v-for="boleta in boletas" :key="boleta.alumnoId" class="card boleta-card mb-2 shadow-sm border">
      <button type="button" class="btn alumno-toggle text-start d-flex align-items-center gap-2"
        @click="toggleAlumno(boleta.alumnoId)">
        <span class="fw-semibold">{{ boleta.alumnoNumero }}. {{ boleta.alumnoNombre }}</span>
        <span
          v-for="item in boleta.calificaciones"
          :key="item.materiaId"
          class="badge text-bg-light text-muted d-none d-md-inline-flex"
        >{{ item.nivel }}</span>
        <i class="ms-auto fa-solid no-print"
          :class="estaAbierto(boleta.alumnoId) ? 'fa-chevron-up' : 'fa-chevron-down'"></i>
      </button>
      <div v-show="estaAbierto(boleta.alumnoId)" class="card-body border-top alumno-body">
        <p v-if="boleta.calificaciones.length === 0" class="text-muted small mb-0">
          Este alumno no tiene calificaciones asignadas.
        </p>
        <template v-else>
          <div class="boleta-materias-mobile d-md-none">
            <div v-for="item in boleta.calificaciones" :key="item.materiaId" class="boleta-materia">
              <div class="d-flex align-items-center gap-2 mb-2">
                <NumeroCuadro :valor="item.nivel" />
                <span class="fw-semibold">{{ item.materiaNombre }}</span>
              </div>
              <p class="boleta-materia-texto">{{ item.textoElegido }}</p>
            </div>
          </div>
          <div class="row g-2 d-none d-md-flex">
            <div v-for="item in boleta.calificaciones" :key="item.materiaId" class="col-4">
              <div class="desc-item h-100 d-flex flex-column">
                <div class="d-flex align-items-center gap-2 mb-2">
                  <NumeroCuadro :valor="item.nivel" />
                  <span class="fw-semibold">{{ item.materiaNombre }}</span>
                </div>
                <span class="flex-grow-1">{{ item.textoElegido }}</span>
              </div>
            </div>
          </div>
        </template>
      </div>
    </article>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';
import type { BoletaGenerada } from '@/types/boleta';
import NumeroCuadro from '@/components/NumeroCuadro.vue';

const props = defineProps<{
  boletas: BoletaGenerada[];
}>();

const abiertos = ref<string[]>([]);

watch(
  () => props.boletas.map((b) => b.alumnoId).join('|'),
  () => {
    abiertos.value = props.boletas.map((b) => b.alumnoId);
  },
  { immediate: true }
);

function estaAbierto(alumnoId: string): boolean {
  return abiertos.value.includes(alumnoId);
}

function toggleAlumno(alumnoId: string) {
  if (estaAbierto(alumnoId)) {
    abiertos.value = abiertos.value.filter((id) => id !== alumnoId);
    return;
  }
  abiertos.value = [...abiertos.value, alumnoId];
}
</script>

<style scoped>
.alumno-toggle {
  padding: 0.85rem 1rem;
  background: #fff;
  border: none;
  border-radius: 0.375rem;
  width: 100%;
}

.alumno-toggle:hover,
.alumno-toggle:focus {
  background: #f8f9fa;
  box-shadow: none;
}

.card:hover {
  transform: none;
}

.desc-item {
  background: #fff;
  border: 1px solid #e9ecef;
  border-radius: 0.5rem;
  padding: 0.75rem 0.85rem;
}

.boleta-materias-mobile {
  display: flex;
  flex-direction: column;
  gap: 0.65rem;
}

.boleta-materia {
  background: #fff;
  border: 1px solid #e9ecef;
  border-radius: 0.5rem;
  padding: 0.75rem 0.85rem;
}

.boleta-materia-texto {
  margin: 0;
  font-size: 0.92rem;
  line-height: 1.45;
  color: #343a40;
  overflow-wrap: break-word;
  word-break: normal;
}

@media print {
  .alumno-toggle {
    pointer-events: none;
  }

  .alumno-body {
    display: block !important;
  }

  .boleta-materias-mobile {
    display: none !important;
  }

  .row.d-none {
    display: flex !important;
  }
}
</style>
