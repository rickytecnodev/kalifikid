import { defineStore } from 'pinia';
import type { Alumno, AlumnoFormPayload } from '@/types/alumno';
import type { Nivel } from '@/types/materia';
import { supabase } from '@/utils/supabase';
import { requireUsuarioId } from '@/stores/authStore';

type AlumnoRow = { id: number; numero: number; nombre: string };
type CalificacionRow = { alumno_id: number; materia_id: number; numero: number };

function throwIfError(error: { message: string } | null): void {
  if (error) throw new Error(error.message);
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
    vaciar() {
      this.alumnos = [];
    },
    async hydrate() {
      const usuarioId = requireUsuarioId();
      const [{ data: alumnos, error: errAlumnos }, { data: calificaciones, error: errCal }] = await Promise.all([
        supabase
          .from('califikid_alumnos')
          .select('id, numero, nombre')
          .eq('usuario_id', usuarioId)
          .order('numero'),
        supabase
          .from('califikid_calificaciones')
          .select('alumno_id, materia_id, numero')
          .eq('usuario_id', usuarioId)
      ]);
      throwIfError(errAlumnos);
      throwIfError(errCal);
      const gradesByAlumno = new Map<number, Record<string, Nivel>>();
      (calificaciones as CalificacionRow[] | null)?.forEach((row) => {
        if (!gradesByAlumno.has(row.alumno_id)) gradesByAlumno.set(row.alumno_id, {});
        gradesByAlumno.get(row.alumno_id)![String(row.materia_id)] = row.numero;
      });
      this.alumnos = (alumnos as AlumnoRow[] | null)?.map((row) => ({
        id: String(row.id),
        numero: row.numero,
        nombre: row.nombre,
        calificaciones: { ...(gradesByAlumno.get(row.id) ?? {}) }
      })) ?? [];
    },
    async crearAlumno(payload: AlumnoFormPayload): Promise<Alumno> {
      const usuarioId = requireUsuarioId();
      const { data, error } = await supabase
        .from('califikid_alumnos')
        .insert({
          usuario_id: usuarioId,
          numero: payload.numero,
          nombre: payload.nombre.trim()
        })
        .select('id, numero, nombre')
        .single();
      throwIfError(error);
      const row = data as AlumnoRow;
      const alumno: Alumno = {
        id: String(row.id),
        numero: row.numero,
        nombre: row.nombre,
        calificaciones: { ...payload.calificaciones }
      };
      await this.guardarCalificaciones(alumno.id, alumno.calificaciones);
      this.alumnos.push(alumno);
      return alumno;
    },
    async guardarCalificaciones(alumnoId: string, calificaciones: Record<string, Nivel>) {
      const usuarioId = requireUsuarioId();
      const { error: delError } = await supabase
        .from('califikid_calificaciones')
        .delete()
        .eq('usuario_id', usuarioId)
        .eq('alumno_id', Number(alumnoId));
      throwIfError(delError);
      const rows = Object.entries(calificaciones)
        .filter(([, nivel]) => nivel != null)
        .map(([materiaId, numero]) => ({
          usuario_id: usuarioId,
          alumno_id: Number(alumnoId),
          materia_id: Number(materiaId),
          numero
        }));
      if (!rows.length) return;
      const { error } = await supabase.from('califikid_calificaciones').insert(rows);
      throwIfError(error);
    },
    async actualizarCalificacion(alumnoId: string, materiaId: string, nivel: Nivel | null) {
      const usuarioId = requireUsuarioId();
      const alumno = this.alumnos.find((a) => a.id === alumnoId);
      if (!alumno) return;

      const alumnoDbId = Number(alumnoId);
      const materiaDbId = Number(materiaId);

      if (nivel == null) {
        alumno.calificaciones = { ...alumno.calificaciones };
        delete alumno.calificaciones[materiaId];
        const { error } = await supabase
          .from('califikid_calificaciones')
          .delete()
          .eq('usuario_id', usuarioId)
          .eq('alumno_id', alumnoDbId)
          .eq('materia_id', materiaDbId);
        throwIfError(error);
        return;
      }

      alumno.calificaciones = { ...alumno.calificaciones, [materiaId]: nivel };

      const { data: existente, error: errBuscar } = await supabase
        .from('califikid_calificaciones')
        .select('id')
        .eq('usuario_id', usuarioId)
        .eq('alumno_id', alumnoDbId)
        .eq('materia_id', materiaDbId)
        .maybeSingle();
      throwIfError(errBuscar);

      if (existente?.id) {
        const { error } = await supabase
          .from('califikid_calificaciones')
          .update({ numero: nivel, updated_at: new Date().toISOString() })
          .eq('id', existente.id)
          .eq('usuario_id', usuarioId);
        throwIfError(error);
        return;
      }

      const { error } = await supabase.from('califikid_calificaciones').insert({
        usuario_id: usuarioId,
        alumno_id: alumnoDbId,
        materia_id: materiaDbId,
        numero: nivel
      });
      throwIfError(error);
    },
    async limpiarCalificaciones() {
      const usuarioId = requireUsuarioId();
      const { error } = await supabase
        .from('califikid_calificaciones')
        .delete()
        .eq('usuario_id', usuarioId);
      throwIfError(error);
      this.alumnos.forEach((alumno) => {
        alumno.calificaciones = {};
      });
    },
    async actualizarNombre(id: string, nombre: string) {
      const usuarioId = requireUsuarioId();
      const trimmed = nombre.trim();
      if (!trimmed) return;
      const { error } = await supabase
        .from('califikid_alumnos')
        .update({ nombre: trimmed, updated_at: new Date().toISOString() })
        .eq('id', Number(id))
        .eq('usuario_id', usuarioId);
      throwIfError(error);
      const alumno = this.alumnos.find((a) => a.id === id);
      if (alumno) alumno.nombre = trimmed;
    },
    async persistirNumeros(lista: Alumno[]) {
      const usuarioId = requireUsuarioId();
      await Promise.all(lista.map((alumno) =>
        supabase
          .from('califikid_alumnos')
          .update({ numero: alumno.numero, updated_at: new Date().toISOString() })
          .eq('id', Number(alumno.id))
          .eq('usuario_id', usuarioId)
          .then(({ error }) => throwIfError(error))
      ));
    },
    async moverAlumno(id: string, direccion: -1 | 1) {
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
      this.alumnos = lista;
      await this.persistirNumeros(lista);
    },
    async actualizarAlumno(id: string, payload: AlumnoFormPayload) {
      const usuarioId = requireUsuarioId();
      const { error } = await supabase
        .from('califikid_alumnos')
        .update({
          numero: payload.numero,
          nombre: payload.nombre.trim(),
          updated_at: new Date().toISOString()
        })
        .eq('id', Number(id))
        .eq('usuario_id', usuarioId);
      throwIfError(error);
      const alumno = this.alumnos.find((a) => a.id === id);
      if (!alumno) return;
      alumno.numero = payload.numero;
      alumno.nombre = payload.nombre.trim();
      alumno.calificaciones = { ...payload.calificaciones };
      await this.guardarCalificaciones(id, alumno.calificaciones);
    },
    async eliminarAlumno(id: string) {
      const usuarioId = requireUsuarioId();
      const { error } = await supabase
        .from('califikid_alumnos')
        .delete()
        .eq('id', Number(id))
        .eq('usuario_id', usuarioId);
      throwIfError(error);
      this.alumnos = this.alumnos.filter((a) => a.id !== id);
      const lista = [...this.alumnos].sort((a, b) => a.numero - b.numero || a.nombre.localeCompare(b.nombre, 'es'));
      lista.forEach((alumno, i) => {
        alumno.numero = i + 1;
      });
      this.alumnos = lista;
      await this.persistirNumeros(lista);
    },
    async reemplazarAlumnos(alumnos: Alumno[]) {
      const usuarioId = requireUsuarioId();
      const { error: errCal } = await supabase
        .from('califikid_calificaciones')
        .delete()
        .eq('usuario_id', usuarioId);
      throwIfError(errCal);
      const { error: errAlumnos } = await supabase
        .from('califikid_alumnos')
        .delete()
        .eq('usuario_id', usuarioId);
      throwIfError(errAlumnos);
      this.alumnos = [];
      for (const alumno of alumnos) {
        await this.crearAlumno({
          numero: alumno.numero,
          nombre: alumno.nombre,
          calificaciones: alumno.calificaciones
        });
      }
    },
    async asegurarCalificacion(materiaId: string, nivelDefault: Nivel = 3) {
      const pendientes = this.alumnos.filter((alumno) => alumno.calificaciones[materiaId] == null);
      await Promise.all(pendientes.map((alumno) => this.actualizarCalificacion(alumno.id, materiaId, nivelDefault)));
    },
    async quitarMateria(materiaId: string) {
      const usuarioId = requireUsuarioId();
      const { error } = await supabase
        .from('califikid_calificaciones')
        .delete()
        .eq('usuario_id', usuarioId)
        .eq('materia_id', Number(materiaId));
      throwIfError(error);
      this.alumnos.forEach((alumno) => {
        delete alumno.calificaciones[materiaId];
      });
    },
    async conservarSoloMaterias(materiaIds: string[]) {
      const usuarioId = requireUsuarioId();
      const permitidas = new Set(materiaIds);
      const { data, error } = await supabase
        .from('califikid_calificaciones')
        .select('id, materia_id')
        .eq('usuario_id', usuarioId);
      throwIfError(error);
      const aBorrar = (data as { id: number; materia_id: number }[] | null)
        ?.filter((row) => !permitidas.has(String(row.materia_id)))
        .map((row) => row.id) ?? [];
      if (aBorrar.length) {
        const { error: delError } = await supabase
          .from('califikid_calificaciones')
          .delete()
          .eq('usuario_id', usuarioId)
          .in('id', aBorrar);
        throwIfError(delError);
      }
      this.alumnos.forEach((alumno) => {
        Object.keys(alumno.calificaciones).forEach((id) => {
          if (!permitidas.has(id)) delete alumno.calificaciones[id];
        });
      });
    }
  }
});
