<template>
  <div class="page-with-navbar">
    <Navbar />
    <div class="container py-4">
      <div class="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-2">
        <h1 class="h4 fw-bold text-primary mb-0">Alumnos</h1>
        <div class="d-flex flex-wrap justify-content-end align-items-center gap-2">
          <ImportCsvBar @plantilla="onPlantilla" @importar="onImportCsv" />
          <button type="button" class="btn btn-outline-secondary btn-sm text-nowrap" @click="confirmLimpiar">
            <i class="fa-solid fa-eraser"></i>
            <span class="d-none d-md-inline ms-1">Limpiar calificaciones</span>
          </button>
          <button type="button" class="btn btn-primary btn-sm text-nowrap" @click="openCreate">
            <i class="fa-solid fa-plus"></i>
            <span class="d-none d-md-inline ms-1">Nuevo alumno</span>
          </button>
        </div>
      </div>
      <p class="text-muted small mb-3 d-none d-md-block">
        Descarga la plantilla: columnas <strong>No.</strong>, <strong>Alumno</strong>
        y una columna por cada materia. Las calificaciones son opcionales.
      </p>

      <EstadoCarga v-if="isHydrating" />
      <div v-else-if="alumnosStore.ordenados.length === 0" class="text-center py-5">
        <i class="fa-solid fa-children fa-3x text-muted mb-3"></i>
        <p class="text-muted">No hay alumnos registrados.</p>
      </div>

      <template v-else>
        <div class="d-none d-md-block">
          <AlumnosTableDesktop :alumnos="alumnosStore.ordenados" :materias="materiasStore.materias"
            :bloquear-orden="false" @cambiar-nivel="onCambiarNivel"
            @cambiar-nombre="onCambiarNombre" @mover="onMover" @eliminar="confirmDelete" />
        </div>
        <div class="d-md-none">
          <AlumnosTableMobile :alumnos="alumnosStore.ordenados" :materias="materiasStore.materias"
            :bloquear-orden="false" @cambiar-nivel="onCambiarNivel"
            @cambiar-nombre="onCambiarNombre" @mover="onMover" @eliminar="confirmDelete" />
        </div>
      </template>
    </div>

    <AlumnoFormModal :show="showModal" :es-edicion="esEdicion" :alumno="alumnoSeleccionado"
      :materias="materiasStore.materias" :siguiente-numero="siguienteNumero" @cerrar="showModal = false"
      @submit="onSubmit" />
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import Swal from 'sweetalert2';
import Navbar from '@/components/Navbar.vue';
import AlumnosTableDesktop from '@/components/alumnos/AlumnosTableDesktop.vue';
import AlumnosTableMobile from '@/components/alumnos/AlumnosTableMobile.vue';
import AlumnoFormModal from '@/components/alumnos/AlumnoFormModal.vue';
import ImportCsvBar from '@/components/ImportCsvBar.vue';
import EstadoCarga from '@/components/EstadoCarga.vue';
import { hydrateStores, isHydrating } from '@/composables/useHydrateStores';
import { useAlumnosStore } from '@/stores/alumnosStore';
import { useGeneradorStore } from '@/stores/generadorStore';
import { useMateriasStore } from '@/stores/materiasStore';
import type { Alumno, AlumnoFormPayload } from '@/types/alumno';
import type { Nivel } from '@/types/materia';
import { descargarPlantillaAlumnos, parseAlumnosCsv } from '@/utils/csvAlumnos';

const materiasStore = useMateriasStore();
const alumnosStore = useAlumnosStore();
const generadorStore = useGeneradorStore();
const showModal = ref(false);
const esEdicion = ref(false);
const alumnoSeleccionado = ref<Alumno | null>(null);

const siguienteNumero = computed(() => {
  const nums = alumnosStore.alumnos.map((a) => a.numero);
  return nums.length ? Math.max(...nums) + 1 : 1;
});

onMounted(() => {
  void hydrateStores();
});

function onPlantilla() {
  descargarPlantillaAlumnos(materiasStore.materias);
}

async function onImportCsv(file: File) {
  try {
    const text = await file.text();
    const alumnos = parseAlumnosCsv(text, materiasStore.materias);
    if (!alumnos.length) {
      await Swal.fire({
        icon: 'error',
        title: 'CSV vacío o sin columnas reconocidas',
        text: 'Usa la plantilla: No., Alumno y una columna por materia.'
      });
      return;
    }
    const result = await Swal.fire({
      title: `¿Importar ${alumnos.length} alumnos?`,
      text: 'Se reemplazará el listado actual.',
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Importar',
      cancelButtonText: 'Cancelar',
      confirmButtonColor: '#0f766e'
    });
    if (!result.isConfirmed) return;
    await alumnosStore.reemplazarAlumnos(alumnos);
    generadorStore.limpiar();
    await Swal.fire({
      icon: 'success',
      title: 'Alumnos importados',
      timer: 1400,
      showConfirmButton: false
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'No se pudo leer el archivo.';
    await Swal.fire({ icon: 'error', title: 'Error al importar', text: message });
  }
}

function openCreate() {
  esEdicion.value = false;
  alumnoSeleccionado.value = null;
  showModal.value = true;
}

async function onCambiarNivel(alumno: Alumno, materiaId: string, nivel: Nivel | null) {
  try {
    await alumnosStore.actualizarCalificacion(alumno.id, materiaId, nivel);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'No se pudo guardar la calificación.';
    await Swal.fire({ icon: 'error', title: 'Error al guardar', text: message });
    await alumnosStore.hydrate();
  }
}

async function confirmLimpiar() {
  const result = await Swal.fire({
    title: '¿Limpiar calificaciones?',
    text: 'Se quitan todas las calificaciones. Después puedes volver a asignarlas en la tabla.',
    icon: 'warning',
    showCancelButton: true,
    confirmButtonText: 'Limpiar',
    cancelButtonText: 'Cancelar',
    confirmButtonColor: '#0f766e'
  });
  if (!result.isConfirmed) return;
  await alumnosStore.limpiarCalificaciones();
}

function onCambiarNombre(alumno: Alumno, nombre: string) {
  void alumnosStore.actualizarNombre(alumno.id, nombre);
}

function onMover(alumno: Alumno, direccion: -1 | 1) {
  void alumnosStore.moverAlumno(alumno.id, direccion);
}

async function onSubmit(payload: AlumnoFormPayload) {
  try {
    if (esEdicion.value && alumnoSeleccionado.value) {
      await alumnosStore.actualizarAlumno(alumnoSeleccionado.value.id, payload);
    } else {
      await alumnosStore.crearAlumno(payload);
    }
    showModal.value = false;
  } catch (error) {
    const message = error instanceof Error ? error.message : 'No se pudo guardar el alumno.';
    await Swal.fire({ icon: 'error', title: 'Error', text: message });
  }
}

async function confirmDelete(alumno: Alumno) {
  const result = await Swal.fire({
    title: '¿Eliminar alumno?',
    text: alumno.nombre,
    icon: 'warning',
    showCancelButton: true,
    confirmButtonText: 'Eliminar',
    cancelButtonText: 'Cancelar',
    confirmButtonColor: '#dc3545'
  });
  if (!result.isConfirmed) return;
  await alumnosStore.eliminarAlumno(alumno.id);
}
</script>
