import { defineStore } from 'pinia';
import { MATERIAS_SEED } from '@/data/materias';
import { EVALUACIONES_SEED } from '@/data/evaluaciones';
import type { DescripcionEvaluacion, DescripcionFormPayload, Materia, MateriaFormPayload, Nivel } from '@/types/materia';
import { generateId, slugify } from '@/utils/ids';
import { etiquetaDeNivel } from '@/utils/etiquetasNivel';
import { loadJson, saveJson } from '@/utils/storage';

function cloneMaterias(): Materia[] {
  return MATERIAS_SEED.map((m) => ({ ...m }));
}

function cloneDescripciones(): DescripcionEvaluacion[] {
  return EVALUACIONES_SEED.map((d) => ({ ...d }));
}

export const useMateriasStore = defineStore('materias', {
  state: () => ({
    materias: [] as Materia[],
    descripciones: [] as DescripcionEvaluacion[]
  }),
  getters: {
    descripcionesDeMateria: (state) => {
      return (materiaId: string) => state.descripciones.filter((d) => d.materiaId === materiaId);
    },
    descripcionesDeNivel: (state) => {
      return (materiaId: string, nivel: Nivel) =>
        state.descripciones.filter((d) => d.materiaId === materiaId && d.nivel === nivel);
    },
    valoresDeMateria: (state) => {
      return (materiaId: string): Nivel[] => {
        const unicos = new Set<number>();
        state.descripciones.forEach((d) => {
          if (d.materiaId === materiaId) unicos.add(d.nivel);
        });
        return [...unicos].sort((a, b) => b - a);
      };
    },
    valorPorDefecto: (state) => {
      return (materiaId: string): Nivel | null => {
        const unicos = new Set<number>();
        state.descripciones.forEach((d) => {
          if (d.materiaId === materiaId) unicos.add(d.nivel);
        });
        const lista = [...unicos].sort((a, b) => b - a);
        return lista.length ? lista[0] : null;
      };
    }
  },
  actions: {
    hydrate() {
      const savedMaterias = loadJson<Materia[]>('materias');
      const savedDescripciones = loadJson<DescripcionEvaluacion[]>('descripciones');
      this.materias = savedMaterias !== null ? savedMaterias : cloneMaterias();
      this.descripciones = savedDescripciones !== null ? savedDescripciones : cloneDescripciones();
    },
    persist() {
      saveJson('materias', this.materias);
      saveJson('descripciones', this.descripciones);
    },
    restoreSeed() {
      this.materias = cloneMaterias();
      this.descripciones = cloneDescripciones();
      this.persist();
    },
    reemplazarCatalogo(materias: Materia[], descripciones: DescripcionEvaluacion[]) {
      this.materias = materias;
      this.descripciones = descripciones;
      this.persist();
    },
    crearMateria(payload: MateriaFormPayload): Materia {
      const nombre = payload.nombre.trim();
      let id = slugify(nombre);
      if (this.materias.some((m) => m.id === id)) {
        id = generateId(id);
      }
      const materia: Materia = { id, nombre };
      this.materias.push(materia);
      this.persist();
      return materia;
    },
    actualizarMateria(id: string, payload: MateriaFormPayload) {
      const materia = this.materias.find((m) => m.id === id);
      if (!materia) return;
      materia.nombre = payload.nombre.trim();
      this.persist();
    },
    eliminarMateria(id: string) {
      this.materias = this.materias.filter((m) => m.id !== id);
      this.descripciones = this.descripciones.filter((d) => d.materiaId !== id);
      this.persist();
    },
    crearDescripcion(payload: DescripcionFormPayload): DescripcionEvaluacion {
      const item: DescripcionEvaluacion = {
        id: generateId('desc'),
        materiaId: payload.materiaId,
        nivel: payload.nivel,
        etiquetaNivel: payload.etiquetaNivel || etiquetaDeNivel(payload.nivel),
        texto: payload.texto.trim()
      };
      this.descripciones.push(item);
      this.persist();
      return item;
    },
    actualizarDescripcion(id: string, payload: DescripcionFormPayload) {
      const item = this.descripciones.find((d) => d.id === id);
      if (!item) return;
      item.materiaId = payload.materiaId;
      item.nivel = payload.nivel;
      item.etiquetaNivel = payload.etiquetaNivel || etiquetaDeNivel(payload.nivel);
      item.texto = payload.texto.trim();
      this.persist();
    },
    eliminarDescripcion(id: string) {
      this.descripciones = this.descripciones.filter((d) => d.id !== id);
      this.persist();
    }
  }
});
