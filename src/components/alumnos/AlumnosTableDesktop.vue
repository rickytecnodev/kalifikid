<template>
  <div class="table-responsive">
    <table class="table table-hover table-bordered bg-white align-middle">
      <thead class="table-light">
        <tr>
          <th style="width: 110px;">No.</th>
          <th>Alumno</th>
          <th v-for="materia in materias" :key="materia.id" class="th-materia">{{ materia.nombre }}</th>
          <th class="text-end" style="min-width: 80px;">Acciones</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="(alumno, idx) in alumnos" :key="alumno.id">
          <td>
            <div class="d-flex align-items-center gap-1">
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
          </td>
          <td>
            <input
              type="text"
              class="form-control form-control-sm"
              :value="alumno.nombre"
              maxlength="80"
              @change="$emit('cambiar-nombre', alumno, ($event.target as HTMLInputElement).value)"
            >
          </td>
          <td v-for="materia in materias" :key="materia.id" class="td-materia">
            <NivelSelect
              :materia-id="materia.id"
              :nivel="alumno.calificaciones[materia.id]"
              @update="$emit('cambiar-nivel', alumno, materia.id, $event)"
            />
          </td>
          <td class="text-end">
            <button type="button" class="btn btn-sm btn-outline-danger" @click="$emit('eliminar', alumno)">
              <i class="fa-solid fa-trash"></i>
            </button>
          </td>
        </tr>
      </tbody>
    </table>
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
.th-materia {
  width: 7.5rem;
  max-width: 7.5rem;
  white-space: normal;
  overflow-wrap: normal;
  word-break: normal;
  hyphens: none;
  line-height: 1.2;
  font-weight: 600;
  vertical-align: bottom;
}

.td-materia {
  width: 7.5rem;
  max-width: 7.5rem;
  text-align: center;
}

.td-materia :deep(select) {
  width: 4.25rem;
  display: inline-block;
}
</style>
