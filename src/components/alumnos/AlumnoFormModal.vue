<template>
  <div ref="modalEl" class="modal fade" tabindex="-1" aria-hidden="true">
    <div class="modal-dialog modal-lg modal-dialog-scrollable">
      <div class="modal-content modal-califikid">
        <div class="modal-header modal-header-califikid">
          <div class="d-flex align-items-center gap-2 w-100">
            <span class="modal-header-califikid-icon">
              <i class="fa-solid fa-child"></i>
            </span>
            <h5 class="modal-title mb-0">{{ esEdicion ? 'Editar alumno' : 'Nuevo alumno' }}</h5>
            <button type="button" class="btn-close btn-close-white ms-auto" aria-label="Cerrar" @click="cerrar"></button>
          </div>
        </div>
        <div class="modal-body">
          <form @submit.prevent="submit">
            <div class="row">
              <div class="col-md-3 mb-3">
                <label class="form-label">No.</label>
                <input v-model.number="numero" type="number" min="1" class="form-control" required>
              </div>
              <div class="col-md-9 mb-3">
                <label class="form-label">Nombre</label>
                <input v-model="nombre" type="text" class="form-control" required maxlength="80">
              </div>
            </div>
            <h6 class="fw-semibold mb-1">Calificaciones por materia</h6>
            <p class="small text-muted mb-2">Opcional. Puedes dejarlas vacías y asignarlas después.</p>
            <div class="row">
              <div v-for="materia in materias" :key="materia.id" class="col-md-6 mb-3">
                <label class="form-label">{{ materia.nombre }}</label>
                <NivelSelect
                  :materia-id="materia.id"
                  :nivel="calificaciones[materia.id]"
                  @update="onUpdateNivel(materia.id, $event)"
                />
              </div>
            </div>
            <div class="d-flex justify-content-end gap-2">
              <button type="button" class="btn btn-outline-secondary" @click="cerrar">Cancelar</button>
              <button type="submit" class="btn btn-primary">{{ esEdicion ? 'Guardar cambios' : 'Crear alumno' }}</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref, watch, onBeforeUnmount } from 'vue';
import { Modal } from 'bootstrap';
import { limpiarBackdropModal } from '@/utils/modalCleanup';
import type { Alumno, AlumnoFormPayload } from '@/types/alumno';
import type { Materia, Nivel } from '@/types/materia';
import NivelSelect from './NivelSelect.vue';

const props = defineProps<{
  show: boolean;
  esEdicion: boolean;
  alumno: Alumno | null;
  materias: Materia[];
  siguienteNumero: number;
}>();

const emit = defineEmits<{
  (e: 'cerrar'): void;
  (e: 'submit', payload: AlumnoFormPayload): void;
}>();

const modalEl = ref<HTMLElement | null>(null);
const numero = ref(1);
const nombre = ref('');
const calificaciones = reactive<Record<string, Nivel>>({});
let modalInstance: InstanceType<typeof Modal> | null = null;

function resetForm() {
  numero.value = props.siguienteNumero || 1;
  nombre.value = '';
  Object.keys(calificaciones).forEach((k) => delete calificaciones[k]);
}

function loadAlumno(alumno: Alumno) {
  numero.value = alumno.numero;
  nombre.value = alumno.nombre;
  Object.keys(calificaciones).forEach((k) => delete calificaciones[k]);
  props.materias.forEach((m) => {
    if (alumno.calificaciones[m.id] != null) {
      calificaciones[m.id] = alumno.calificaciones[m.id];
    }
  });
}

function onUpdateNivel(materiaId: string, nivel: Nivel | null) {
  if (nivel == null) delete calificaciones[materiaId];
  else calificaciones[materiaId] = nivel;
}

watch(
  () => props.show,
  (visible) => {
    if (!modalEl.value) return;
    if (visible) {
      if (props.esEdicion && props.alumno) loadAlumno(props.alumno);
      else resetForm();
      modalInstance?.dispose();
      modalInstance = new Modal(modalEl.value, { backdrop: 'static', keyboard: false });
      modalInstance.show();
    } else {
      modalInstance?.hide();
    }
  }
);

onBeforeUnmount(() => {
  modalInstance?.dispose();
  modalInstance = null;
  limpiarBackdropModal();
});

function cerrar() {
  modalInstance?.hide();
  emit('cerrar');
}

function submit() {
  const trimmed = nombre.value.trim();
  if (!trimmed) return;
  emit('submit', {
    numero: Number(numero.value) || 1,
    nombre: trimmed,
    calificaciones: { ...calificaciones }
  });
}
</script>
