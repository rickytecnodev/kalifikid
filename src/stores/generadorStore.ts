import { defineStore } from 'pinia';
import type { BoletaGenerada } from '@/types/boleta';
import { generarBoletas } from '@/utils/generarBoletas';
import { alumnosConCalificaciones } from '@/utils/calificacionesPendientes';
import { loadJson, saveJson } from '@/utils/storage';
import { useAlumnosStore } from '@/stores/alumnosStore';
import { useMateriasStore } from '@/stores/materiasStore';
import { requireUsuarioId } from '@/stores/authStore';

function storageKey(): string {
  return `boletas-${requireUsuarioId()}`;
}

export const useGeneradorStore = defineStore('generador', {
  state: () => ({
    boletas: [] as BoletaGenerada[]
  }),
  getters: {
    tieneResultados: (state) => state.boletas.length > 0,
    totalTextos: (state) => state.boletas.reduce((acc, b) => acc + b.calificaciones.length, 0)
  },
  actions: {
    vaciar() {
      this.boletas = [];
    },
    hydrate() {
      const saved = loadJson<BoletaGenerada[]>(storageKey());
      this.boletas = saved !== null ? saved : [];
    },
    persist() {
      saveJson(storageKey(), this.boletas);
    },
    generar() {
      const alumnosStore = useAlumnosStore();
      const materiasStore = useMateriasStore();
      // Solo se generan los alumnos que ya tienen al menos una calificación.
      const evaluados = alumnosConCalificaciones(
        alumnosStore.ordenados,
        materiasStore.materias
      );
      this.boletas = generarBoletas(
        evaluados,
        materiasStore.materias,
        materiasStore.descripciones
      );
      this.persist();
    },
    regenerar() {
      this.generar();
    },
    limpiar() {
      this.boletas = [];
      this.persist();
    }
  }
});
