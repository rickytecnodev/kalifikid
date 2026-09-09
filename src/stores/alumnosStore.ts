import { defineStore } from 'pinia';
import { ALUMNOS_SEED } from '@/data/alumnos';
import type { Alumno, AlumnoFormPayload } from '@/types/alumno';
import type { Nivel } from '@/types/materia';
import { generateId } from '@/utils/ids';
import { loadJson, saveJson } from '@/utils/storage';

function cloneAlumnos(): Alumno[] {
  return ALUMNOS_SEED.map((a) => ({
    ...a,
    calificaciones: { ...a.calificaciones }
  }));
}

export const useAlumnosStore = defineStore('alumnos', {
  state: () => ({
    alumnos: [] as Alumno[]
  }),
  getters: {
    ordenados: (state) => {
      return [...state.alumnos].sort((a, b) => a.numero - b.numero || a.nombre.localeCompare(b.nombre, 'es'));
    }
  },
  actions: {
    hydrate() {
      const saved = loadJson<Alumno[]>('alumnos');
      this.alumnos = saved !== null ? saved : cloneAlumnos();
    },
    persist() {
      saveJson('alumnos', this.alumnos);
    },
    restoreSeed() {
      this.alumnos = cloneAlumnos();
      this.persist();
    },
    crearAlumno(payload: AlumnoFormPayload): Alumno {
      const alumno: Alumno = {
        id: generateId('alumno'),
        numero: payload.numero,
        nombre: payload.nombre.trim(),
        calificaciones: { ...payload.calificaciones }
      };
      this.alumnos.push(alumno);
      this.persist();
      return alumno;
    },
    actualizarCalificacion(alumnoId: string, materiaId: string, nivel: Nivel | null) {
      const alumno = this.alumnos.find((a) => a.id === alumnoId);
      if (!alumno) return;
      if (nivel == null) delete alumno.calificaciones[materiaId];
      else alumno.calificaciones[materiaId] = nivel;
      this.persist();
    },
    limpiarCalificaciones() {
      this.alumnos.forEach((alumno) => {
        alumno.calificaciones = {};
      });
      this.persist();
    },
    actualizarNombre(id: string, nombre: string) {
      const alumno = this.alumnos.find((a) => a.id === id);
      if (!alumno) return;
      const trimmed = nombre.trim();
      if (!trimmed) return;
      alumno.nombre = trimmed;
      this.persist();
    },
    moverAlumno(id: string, direccion: -1 | 1) {
      const lista = [...this.alumnos].sort((a, b) => a.numero - b.numero || a.nombre.localeCompare(b.nombre, 'es'));
      const idx = lista.findIndex((a) => a.id === id);
      const destino = idx + direccion;
      if (idx < 0 || destino < 0 || destino >= lista.length) return;
      const actual = lista[idx];
      lista[idx] = lista[destino];
      lista[destino] = actual;
      lista.forEach((alumno, i) => {
        alumno.numero = i + 1;
      });
      this.persist();
    },
    actualizarAlumno(id: string, payload: AlumnoFormPayload) {
      const alumno = this.alumnos.find((a) => a.id === id);
      if (!alumno) return;
      alumno.numero = payload.numero;
      alumno.nombre = payload.nombre.trim();
      alumno.calificaciones = { ...payload.calificaciones };
      this.persist();
    },
    eliminarAlumno(id: string) {
      this.alumnos = this.alumnos.filter((a) => a.id !== id);
      const lista = [...this.alumnos].sort((a, b) => a.numero - b.numero || a.nombre.localeCompare(b.nombre, 'es'));
      lista.forEach((alumno, i) => {
        alumno.numero = i + 1;
      });
      this.persist();
    },
    reemplazarAlumnos(alumnos: Alumno[]) {
      this.alumnos = alumnos;
      this.persist();
    },
    asegurarCalificacion(materiaId: string, nivelDefault: Nivel = 3) {
      this.alumnos.forEach((alumno) => {
        if (alumno.calificaciones[materiaId] == null) {
          alumno.calificaciones[materiaId] = nivelDefault;
        }
      });
      this.persist();
    },
    quitarMateria(materiaId: string) {
      this.alumnos.forEach((alumno) => {
        delete alumno.calificaciones[materiaId];
      });
      this.persist();
    },
    conservarSoloMaterias(materiaIds: string[]) {
      const permitidas = new Set(materiaIds);
      this.alumnos.forEach((alumno) => {
        Object.keys(alumno.calificaciones).forEach((id) => {
          if (!permitidas.has(id)) delete alumno.calificaciones[id];
        });
      });
      this.persist();
    }
  }
});
