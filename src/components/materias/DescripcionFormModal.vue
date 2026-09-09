<template>
  <div ref="modalEl" class="modal fade" tabindex="-1" aria-hidden="true">
    <div class="modal-dialog modal-lg">
      <div class="modal-content modal-califikid">
        <div class="modal-header modal-header-califikid">
          <div class="d-flex align-items-center gap-2 w-100">
            <span class="modal-header-califikid-icon">
              <i class="fa-solid fa-align-left"></i>
            </span>
            <h5 class="modal-title mb-0">{{ esEdicion ? 'Editar descripción' : 'Nueva descripción' }}</h5>
            <button type="button" class="btn-close btn-close-white ms-auto" aria-label="Cerrar" @click="cerrar"></button>
          </div>
        </div>
        <div class="modal-body">
          <form @submit.prevent="submit">
            <div class="mb-3">
              <label class="form-label">Materia</label>
              <select v-model="materiaId" class="form-select" required>
                <option v-for="m in materias" :key="m.id" :value="m.id">{{ m.nombre }}</option>
              </select>
            </div>
            <div class="mb-3">
              <label class="form-label">Número</label>
              <input v-model.number="nivel" type="number" class="form-control" style="max-width: 8rem;" required step="1">
            </div>
            <div class="mb-3">
              <label class="form-label">Descripción de evaluación</label>
              <textarea v-model="texto" class="form-control" rows="4" required></textarea>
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
import type { DescripcionEvaluacion, DescripcionFormPayload, Materia, Nivel } from '@/types/materia';
import { etiquetaDeNivel } from '@/utils/etiquetasNivel';

const props = defineProps<{
  show: boolean;
  esEdicion: boolean;
  descripcion: DescripcionEvaluacion | null;
  materiaId: string;
  nivelInicial?: Nivel | null;
  materias: Materia[];
}>();

const emit = defineEmits<{
  (e: 'cerrar'): void;
  (e: 'submit', payload: DescripcionFormPayload): void;
}>();

const modalEl = ref<HTMLElement | null>(null);
const materiaId = ref('');
const nivel = ref<Nivel>(1);
const texto = ref('');
let modalInstance: InstanceType<typeof Modal> | null = null;

watch(
  () => props.show,
  (visible) => {
    if (!modalEl.value) return;
    if (visible) {
      if (props.esEdicion && props.descripcion) {
        materiaId.value = props.descripcion.materiaId;
        nivel.value = props.descripcion.nivel;
        texto.value = props.descripcion.texto;
      } else {
        materiaId.value = props.materiaId || (props.materias[0]?.id || '');
        nivel.value = props.nivelInicial != null ? props.nivelInicial : 1;
        texto.value = '';
      }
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
  const trimmed = texto.value.trim();
  const numero = Number(nivel.value);
  if (!trimmed || !materiaId.value || !Number.isFinite(numero)) return;
  emit('submit', {
    materiaId: materiaId.value,
    nivel: Math.round(numero),
    etiquetaNivel: etiquetaDeNivel(Math.round(numero)),
    texto: trimmed
  });
}
</script>
