<template>
  <div ref="modalEl" class="modal fade" tabindex="-1" aria-hidden="true">
    <div class="modal-dialog">
      <div class="modal-content modal-califikid">
        <div class="modal-header modal-header-califikid">
          <div class="d-flex align-items-center gap-2 w-100">
            <span class="modal-header-califikid-icon">
              <i class="fa-solid fa-book"></i>
            </span>
            <h5 class="modal-title mb-0">{{ esEdicion ? 'Renombrar materia' : 'Nueva materia' }}</h5>
            <button type="button" class="btn-close btn-close-white ms-auto" aria-label="Cerrar" @click="cerrar"></button>
          </div>
        </div>
        <div class="modal-body">
          <form @submit.prevent="submit">
            <div class="mb-3">
              <label class="form-label">Nombre</label>
              <input v-model="nombre" type="text" class="form-control" required maxlength="80">
            </div>
            <div class="d-flex justify-content-end gap-2">
              <button type="button" class="btn btn-outline-secondary" @click="cerrar">Cancelar</button>
              <button type="submit" class="btn btn-primary">{{ esEdicion ? 'Guardar' : 'Crear' }}</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, onBeforeUnmount } from 'vue';
import { Modal } from 'bootstrap';
import { limpiarBackdropModal } from '@/utils/modalCleanup';
import type { Materia, MateriaFormPayload } from '@/types/materia';

const props = defineProps<{
  show: boolean;
  esEdicion: boolean;
  materia: Materia | null;
}>();

const emit = defineEmits<{
  (e: 'cerrar'): void;
  (e: 'submit', payload: MateriaFormPayload): void;
}>();

const modalEl = ref<HTMLElement | null>(null);
const nombre = ref('');
let modalInstance: InstanceType<typeof Modal> | null = null;

watch(
  () => props.show,
  (visible) => {
    if (!modalEl.value) return;
    if (visible) {
      nombre.value = props.esEdicion && props.materia ? props.materia.nombre : '';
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
  emit('submit', { nombre: trimmed });
}
</script>
