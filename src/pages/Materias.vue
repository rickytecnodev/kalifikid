<template>
  <div class="page-with-navbar">
    <Navbar />
    <div class="container py-4">
      <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
        <h1 class="h4 fw-bold text-primary mb-0">Materias</h1>
        <div class="d-flex flex-wrap align-items-center gap-2">
          <ImportCsvBar @plantilla="onPlantilla" @importar="onImportCsv" />
          <button type="button" class="btn btn-primary btn-sm" @click="openNuevaMateria">
            <i class="fa-solid fa-plus me-1"></i>Nueva materia
          </button>
        </div>
      </div>
      <p class="text-muted small mb-3">
        Descarga la plantilla con las columnas <strong>Materia</strong>, <strong>Numero</strong> y
        <strong>Descripcion</strong>. Una fila por cada texto.
      </p>

      <EstadoCarga v-if="isHydrating" />
      <div v-else-if="materiasStore.materias.length === 0" class="text-center py-5">
        <i class="fa-solid fa-book-open fa-3x text-muted mb-3"></i>
        <p class="text-muted">No hay materias registradas.</p>
      </div>

      <div v-else>
        <div v-for="materia in materiasStore.materias" :key="materia.id" class="card mb-2 shadow-sm border">
          <button type="button" class="btn materia-toggle text-start d-flex align-items-center gap-2"
            @click="toggleMateria(materia.id)">
            <span class="fw-semibold">{{ materia.nombre }}</span>
            <span
              v-for="n in materiasStore.valoresDeMateria(materia.id)"
              :key="n"
              class="badge text-bg-light text-muted"
            >{{ n }}</span>
            <i class="ms-auto fa-solid" :class="materiaAbierta === materia.id ? 'fa-chevron-up' : 'fa-chevron-down'"></i>
          </button>
          <div v-if="materiaAbierta === materia.id" class="card-body border-top">
            <div class="d-flex flex-wrap gap-2 mb-3">
              <button type="button" class="btn btn-outline-primary btn-sm" @click="openNuevaDescripcion(materia.id)">
                <i class="fa-solid fa-plus me-1"></i>Nueva descripción
              </button>
              <button type="button" class="btn btn-outline-secondary btn-sm" @click="openEditarMateria(materia)">
                <i class="fa-solid fa-pen me-1"></i>Renombrar
              </button>
              <button type="button" class="btn btn-outline-danger btn-sm" @click="confirmDeleteMateria(materia)">
                <i class="fa-solid fa-trash me-1"></i>Eliminar materia
              </button>
            </div>

            <p v-if="materiasStore.valoresDeMateria(materia.id).length === 0" class="text-muted small mb-0">
              Aún no hay descripciones. El número que captures se vuelve una opción.
            </p>
            <div v-for="nivel in materiasStore.valoresDeMateria(materia.id)" :key="nivel" class="nivel-grupo mb-3">
              <div class="d-flex align-items-center gap-2 mb-2">
                <NumeroCuadro :valor="nivel" />
                <span class="small text-muted">
                  {{ materiasStore.descripcionesDeNivel(materia.id, nivel).length }}
                  {{ materiasStore.descripcionesDeNivel(materia.id, nivel).length === 1
                    ? 'descripción diferente del'
                    : 'descripciones diferentes del' }}
                  {{ nivel }}
                </span>
                <button type="button" class="btn btn-outline-primary btn-sm ms-auto"
                  @click="openNuevaDescripcion(materia.id, nivel)">
                  <i class="fa-solid fa-plus"></i>
                  <span class="d-none d-md-inline ms-1">Agregar</span>
                </button>
              </div>
              <div class="row g-2">
                <div v-for="desc in materiasStore.descripcionesDeNivel(materia.id, nivel)" :key="desc.id"
                  class="col-12 col-md-4">
                  <div class="desc-item h-100 d-flex flex-column">
                    <span class="flex-grow-1">{{ desc.texto }}</span>
                    <div class="mt-2">
                      <button type="button" class="btn btn-sm btn-outline-secondary me-1" @click="openEditarDescripcion(desc)">
                        <i class="fa-solid fa-pen"></i>
                      </button>
                      <button type="button" class="btn btn-sm btn-outline-danger" @click="confirmDeleteDescripcion(desc)">
                        <i class="fa-solid fa-trash"></i>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <MateriaFormModal :show="showMateriaModal" :es-edicion="esEdicionMateria" :materia="materiaSeleccionada"
      @cerrar="showMateriaModal = false" @submit="onSubmitMateria" />
    <DescripcionFormModal :show="showDescModal" :es-edicion="esEdicionDesc" :descripcion="descSeleccionada"
      :materia-id="materiaIdNuevaDesc" :nivel-inicial="nivelInicialDesc" :materias="materiasStore.materias"
      @cerrar="showDescModal = false" @submit="onSubmitDescripcion" />
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';
import Swal from 'sweetalert2';
import Navbar from '@/components/Navbar.vue';
import MateriaFormModal from '@/components/materias/MateriaFormModal.vue';
import DescripcionFormModal from '@/components/materias/DescripcionFormModal.vue';
import NumeroCuadro from '@/components/NumeroCuadro.vue';
import ImportCsvBar from '@/components/ImportCsvBar.vue';
import EstadoCarga from '@/components/EstadoCarga.vue';
import { hydrateStores, isHydrating } from '@/composables/useHydrateStores';
import { useAlumnosStore } from '@/stores/alumnosStore';
import { useMateriasStore } from '@/stores/materiasStore';
import { useGeneradorStore } from '@/stores/generadorStore';
import type { DescripcionEvaluacion, DescripcionFormPayload, Materia, MateriaFormPayload, Nivel } from '@/types/materia';
import { descargarPlantillaMaterias, parseMateriasCsv } from '@/utils/csvMaterias';

const materiasStore = useMateriasStore();
const alumnosStore = useAlumnosStore();
const generadorStore = useGeneradorStore();
const materiaAbierta = ref<string | null>(null);

const showMateriaModal = ref(false);
const esEdicionMateria = ref(false);
const materiaSeleccionada = ref<Materia | null>(null);

const showDescModal = ref(false);
const esEdicionDesc = ref(false);
const descSeleccionada = ref<DescripcionEvaluacion | null>(null);
const materiaIdNuevaDesc = ref('');
const nivelInicialDesc = ref<Nivel | null>(null);

onMounted(() => {
  void hydrateStores();
});

function onPlantilla() {
  descargarPlantillaMaterias();
}

async function onImportCsv(file: File) {
  try {
    const text = await file.text();
    const { materias, descripciones } = parseMateriasCsv(text);
    const result = await Swal.fire({
      title: `¿Importar ${materias.length} materias y ${descripciones.length} descripciones?`,
      text: 'Se reemplazará el catálogo actual.',
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Importar',
      cancelButtonText: 'Cancelar',
      confirmButtonColor: '#0f766e'
    });
    if (!result.isConfirmed) return;
    await materiasStore.reemplazarCatalogo(materias, descripciones);
    await alumnosStore.hydrate();
    generadorStore.limpiar();
    materiaAbierta.value = null;
    await Swal.fire({
      icon: 'success',
      title: 'Materias importadas',
      timer: 1400,
      showConfirmButton: false
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'No se pudo leer el archivo.';
    await Swal.fire({ icon: 'error', title: 'Error al importar', text: message });
  }
}

function toggleMateria(id: string) {
  materiaAbierta.value = materiaAbierta.value === id ? null : id;
}

function openNuevaMateria() {
  esEdicionMateria.value = false;
  materiaSeleccionada.value = null;
  showMateriaModal.value = true;
}

function openEditarMateria(materia: Materia) {
  esEdicionMateria.value = true;
  materiaSeleccionada.value = materia;
  showMateriaModal.value = true;
}

async function onSubmitMateria(payload: MateriaFormPayload) {
  try {
    if (esEdicionMateria.value && materiaSeleccionada.value) {
      await materiasStore.actualizarMateria(materiaSeleccionada.value.id, payload);
    } else {
      const materia = await materiasStore.crearMateria(payload);
      const defecto = materiasStore.valorPorDefecto(materia.id);
      if (defecto != null) await alumnosStore.asegurarCalificacion(materia.id, defecto);
    }
    showMateriaModal.value = false;
  } catch (error) {
    const message = error instanceof Error ? error.message : 'No se pudo guardar la materia.';
    await Swal.fire({ icon: 'error', title: 'Error', text: message });
  }
}

async function confirmDeleteMateria(materia: Materia) {
  const result = await Swal.fire({
    title: '¿Eliminar materia?',
    text: `Se eliminarán también las descripciones de ${materia.nombre}.`,
    icon: 'warning',
    showCancelButton: true,
    confirmButtonText: 'Eliminar',
    cancelButtonText: 'Cancelar',
    confirmButtonColor: '#dc3545'
  });
  if (!result.isConfirmed) return;
  try {
    await materiasStore.eliminarMateria(materia.id);
    await alumnosStore.quitarMateria(materia.id);
    if (materiaAbierta.value === materia.id) materiaAbierta.value = null;
  } catch (error) {
    const message = error instanceof Error ? error.message : 'No se pudo eliminar la materia.';
    await Swal.fire({ icon: 'error', title: 'Error', text: message });
  }
}

function openNuevaDescripcion(materiaId: string, nivel?: Nivel) {
  esEdicionDesc.value = false;
  descSeleccionada.value = null;
  materiaIdNuevaDesc.value = materiaId;
  nivelInicialDesc.value = nivel ?? null;
  showDescModal.value = true;
}

function openEditarDescripcion(desc: DescripcionEvaluacion) {
  esEdicionDesc.value = true;
  descSeleccionada.value = desc;
  materiaIdNuevaDesc.value = desc.materiaId;
  showDescModal.value = true;
}

async function onSubmitDescripcion(payload: DescripcionFormPayload) {
  try {
    if (esEdicionDesc.value && descSeleccionada.value) {
      await materiasStore.actualizarDescripcion(descSeleccionada.value.id, payload);
    } else {
      await materiasStore.crearDescripcion(payload);
    }
    showDescModal.value = false;
  } catch (error) {
    const message = error instanceof Error ? error.message : 'No se pudo guardar la descripción.';
    await Swal.fire({ icon: 'error', title: 'Error', text: message });
  }
}

async function confirmDeleteDescripcion(desc: DescripcionEvaluacion) {
  const result = await Swal.fire({
    title: '¿Eliminar descripción?',
    icon: 'warning',
    showCancelButton: true,
    confirmButtonText: 'Eliminar',
    cancelButtonText: 'Cancelar',
    confirmButtonColor: '#dc3545'
  });
  if (!result.isConfirmed) return;
  try {
    await materiasStore.eliminarDescripcion(desc.id);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'No se pudo eliminar la descripción.';
    await Swal.fire({ icon: 'error', title: 'Error', text: message });
  }
}
</script>

<style scoped>
.materia-toggle {
  padding: 0.85rem 1rem;
  background: #fff;
  border: none;
  border-radius: 0.375rem;
}

.materia-toggle:hover,
.materia-toggle:focus {
  background: #f8f9fa;
  box-shadow: none;
}

.card:hover {
  transform: none;
}

.nivel-grupo {
  border: 1px solid #e9ecef;
  border-left: 4px solid #0f766e;
  border-radius: 0.5rem;
  padding: 0.85rem;
  background: #f8faf9;
}

.desc-item {
  background: #fff;
  border: 1px solid #e9ecef;
  border-radius: 0.5rem;
  padding: 0.75rem 0.85rem;
}
</style>
