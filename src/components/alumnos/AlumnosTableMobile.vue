<template>
  <div>
    <div v-for="(alumno, idx) in alumnos" :key="alumno.id" class="card mb-3 shadow-sm border-0">
      <div class="card-body">
        <div class="d-flex justify-content-between align-items-start gap-2 mb-3">
          <div class="d-flex align-items-center gap-2">
            <span class="fw-semibold">{{ alumno.numero }}</span>
            <div class="btn-group-vertical">
              <button type="button" class="btn btn-sm btn-outline-secondary py-0 px-1"
                :disabled="idx === 0 || bloquearOrden" title="Subir"
                @click="$emit('mover', alumno, -1)">
                <i class="fa-solid fa-chevron-up"></i>
              </button>
              <button type="button" class="btn btn-sm btn-outline-secondary py-0 px-1"
                :disabled="idx === alumnos.length - 1 || bloquearOrden" title="Bajar"
                @click="$emit('mover', alumno, 1)">
                <i class="fa-solid fa-chevron-down"></i>
              </button>
            </div>
          </div>
          <button type="button" class="btn btn-sm btn-outline-danger" @click="$emit('eliminar', alumno)">
            <i class="fa-solid fa-trash"></i>
          </button>
        </div>
        <div class="mb-3">
          <label class="form-label small text-muted mb-1">Nombre</label>
          <input
            type="text"
            class="form-control form-control-sm"
            :value="alumno.nombre"
            maxlength="80"
            @change="$emit('cambiar-nombre', alumno, ($event.target as HTMLInputElement).value)"
          >
        </div>
        <div class="row g-2">
          <div v-for="materia in materias" :key="materia.id" class="col-12">
            <label class="form-label small text-muted mb-1">{{ materia.nombre }}</label>
            <NivelSelect
              :materia-id="materia.id"
              :nivel="alumno.calificaciones[materia.id]"
              @update="$emit('cambiar-nivel', alumno, materia.id, $event)"
            />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { Alumno } from '@/types/alumno';
import type { Materia, Nivel } from '@/types/materia';
import NivelSelect from './NivelSelect.vue';

defineProps<{
  alumnos: Alumno[];
  materias: Materia[];
  bloquearOrden: boolean;
}>();

defineEmits<{
  (e: 'eliminar', alumno: Alumno): void;
  (e: 'cambiar-nivel', alumno: Alumno, materiaId: string, nivel: Nivel | null): void;
  (e: 'cambiar-nombre', alumno: Alumno, nombre: string): void;
  (e: 'mover', alumno: Alumno, direccion: -1 | 1): void;
}>();
</script>

<style scoped>
.card:hover {
  transform: none;
}
</style>
