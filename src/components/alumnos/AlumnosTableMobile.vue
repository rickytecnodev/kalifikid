<template>
  <div class="alumnos-mobile">
    <article v-for="(alumno, idx) in alumnos" :key="alumno.id" class="alumno-item">
      <div class="alumno-item-head">
        <span class="alumno-num">{{ alumno.numero }}</span>
        <input
          type="text"
          class="form-control form-control-sm alumno-nombre"
          :value="alumno.nombre"
          maxlength="80"
          aria-label="Nombre del alumno"
          @change="$emit('cambiar-nombre', alumno, ($event.target as HTMLInputElement).value)"
        >
        <div class="alumno-acciones">
          <button type="button" class="btn-icon" :disabled="idx === 0 || bloquearOrden" title="Subir"
            @click="$emit('mover', alumno, -1)">
            <i class="fa-solid fa-chevron-up"></i>
          </button>
          <button type="button" class="btn-icon" :disabled="idx === alumnos.length - 1 || bloquearOrden" title="Bajar"
            @click="$emit('mover', alumno, 1)">
            <i class="fa-solid fa-chevron-down"></i>
          </button>
          <button type="button" class="btn-icon btn-icon-danger" title="Eliminar"
            @click="$emit('eliminar', alumno)">
            <i class="fa-solid fa-trash"></i>
          </button>
        </div>
      </div>
      <div class="alumno-grados">
        <div v-for="materia in materias" :key="materia.id" class="grado-row">
          <span class="grado-nombre">{{ materia.nombre }}</span>
          <NivelSelect
            :materia-id="materia.id"
            :nivel="alumno.calificaciones[materia.id]"
            @update="$emit('cambiar-nivel', alumno, materia.id, $event)"
          />
        </div>
      </div>
    </article>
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
.alumnos-mobile {
  display: flex;
  flex-direction: column;
  gap: 0.65rem;
}

.alumno-item {
  background: #fff;
  border: 1px solid #e9ecef;
  border-radius: 0.5rem;
  overflow: hidden;
}

.alumno-item-head {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.65rem 0.75rem;
  border-bottom: 1px solid #f1f3f4;
}

.alumno-num {
  flex: 0 0 1.75rem;
  height: 1.75rem;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
  font-size: 0.85rem;
  color: #0f766e;
  background: rgba(15, 118, 110, 0.1);
  border-radius: 0.35rem;
}

.alumno-nombre {
  flex: 1 1 auto;
  min-width: 0;
}

.alumno-acciones {
  display: flex;
  align-items: center;
  gap: 0.15rem;
  flex: 0 0 auto;
}

.btn-icon {
  width: 1.85rem;
  height: 1.85rem;
  padding: 0;
  border: none;
  background: transparent;
  color: #6c757d;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 0.3rem;
}

.btn-icon:disabled {
  opacity: 0.35;
}

.btn-icon-danger {
  color: #dc3545;
}

.alumno-grados {
  padding: 0.35rem 0.75rem 0.5rem;
}

.grado-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  padding: 0.4rem 0;
  border-bottom: 1px solid #f8f9fa;
}

.grado-row:last-child {
  border-bottom: none;
}

.grado-nombre {
  flex: 1 1 auto;
  min-width: 0;
  font-size: 0.82rem;
  color: #495057;
  line-height: 1.25;
}

.grado-row :deep(select) {
  width: 4.25rem;
  flex: 0 0 4.25rem;
}
</style>
