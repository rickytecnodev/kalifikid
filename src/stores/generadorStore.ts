import { defineStore } from 'pinia';
import type { BoletaGenerada } from '@/types/boleta';
import { generarBoletas } from '@/utils/generarBoletas';
import { alumnosPendientesDeCalificar } from '@/utils/calificacionesPendientes';
import { loadJson, saveJson } from '@/utils/storage';
import { useAlumnosStore } from '@/stores/alumnosStore';
import { useMateriasStore } from '@/stores/materiasStore';

export const useGeneradorStore = defineStore('generador', {
  state: () => ({
    boletas: [] as BoletaGenerada[]
  }),
  getters: {
    tieneResultados: (state) => state.boletas.length > 0,
    totalTextos: (state) => state.boletas.reduce((acc, b) => acc + b.calificaciones.length, 0)
  },
  actions: {
    hydrate() {
      const saved = loadJson<BoletaGenerada[]>('boletas');
      this.boletas = saved !== null ? saved : [];
    },
    persist() {
      saveJson('boletas', this.boletas);
    },
    generar() {
      const alumnosStore = useAlumnosStore();
      const materiasStore = useMateriasStore();
      const pendientes = alumnosPendientesDeCalificar(
        alumnosStore.ordenados,
        materiasStore.materias
      );
      if (pendientes.length) return;
      this.boletas = generarBoletas(
        alumnosStore.ordenados,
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
