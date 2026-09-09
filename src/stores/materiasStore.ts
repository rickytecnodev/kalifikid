import { defineStore } from 'pinia';
import type { DescripcionEvaluacion, DescripcionFormPayload, Materia, MateriaFormPayload, Nivel } from '@/types/materia';
import { etiquetaDeNivel } from '@/utils/etiquetasNivel';
import { supabase } from '@/utils/supabase';
import { requireUsuarioId } from '@/stores/authStore';

type MateriaRow = { id: number; nombre: string };
type DescripcionRow = {
  id: number;
  materia_id: number;
  numero: number;
  texto: string;
};

function mapMateria(row: MateriaRow): Materia {
  return { id: String(row.id), nombre: row.nombre };
}

function mapDescripcion(row: DescripcionRow): DescripcionEvaluacion {
  return {
    id: String(row.id),
    materiaId: String(row.materia_id),
    nivel: row.numero,
    etiquetaNivel: etiquetaDeNivel(row.numero),
    texto: row.texto
  };
}

function throwIfError(error: { message: string } | null): void {
  if (error) throw new Error(error.message);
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
    vaciar() {
      this.materias = [];
      this.descripciones = [];
    },
    async hydrate() {
      const usuarioId = requireUsuarioId();
      const [{ data: materias, error: errMaterias }, { data: descripciones, error: errDesc }] = await Promise.all([
        supabase
          .from('califikid_materias')
          .select('id, nombre')
          .eq('usuario_id', usuarioId)
          .order('id'),
        supabase
          .from('califikid_descripciones')
          .select('id, materia_id, numero, texto')
          .eq('usuario_id', usuarioId)
          .order('id')
      ]);
      throwIfError(errMaterias);
      throwIfError(errDesc);
      this.materias = (materias as MateriaRow[] | null)?.map(mapMateria) ?? [];
      this.descripciones = (descripciones as DescripcionRow[] | null)?.map(mapDescripcion) ?? [];
    },
    async crearMateria(payload: MateriaFormPayload): Promise<Materia> {
      const usuarioId = requireUsuarioId();
      const { data, error } = await supabase
        .from('califikid_materias')
        .insert({ usuario_id: usuarioId, nombre: payload.nombre.trim() })
        .select('id, nombre')
        .single();
      throwIfError(error);
      const materia = mapMateria(data as MateriaRow);
      this.materias.push(materia);
      return materia;
    },
    async actualizarMateria(id: string, payload: MateriaFormPayload) {
      const usuarioId = requireUsuarioId();
      const nombre = payload.nombre.trim();
      const { error } = await supabase
        .from('califikid_materias')
        .update({ nombre, updated_at: new Date().toISOString() })
        .eq('id', Number(id))
        .eq('usuario_id', usuarioId);
      throwIfError(error);
      const materia = this.materias.find((m) => m.id === id);
      if (materia) materia.nombre = nombre;
    },
    async eliminarMateria(id: string) {
      const usuarioId = requireUsuarioId();
      const { error } = await supabase
        .from('califikid_materias')
        .delete()
        .eq('id', Number(id))
        .eq('usuario_id', usuarioId);
      throwIfError(error);
      this.materias = this.materias.filter((m) => m.id !== id);
      this.descripciones = this.descripciones.filter((d) => d.materiaId !== id);
    },
    async crearDescripcion(payload: DescripcionFormPayload): Promise<DescripcionEvaluacion> {
      const usuarioId = requireUsuarioId();
      const { data, error } = await supabase
        .from('califikid_descripciones')
        .insert({
          usuario_id: usuarioId,
          materia_id: Number(payload.materiaId),
          numero: payload.nivel,
          texto: payload.texto.trim()
        })
        .select('id, materia_id, numero, texto')
        .single();
      throwIfError(error);
      const item = mapDescripcion(data as DescripcionRow);
      this.descripciones.push(item);
      return item;
    },
    async actualizarDescripcion(id: string, payload: DescripcionFormPayload) {
      const usuarioId = requireUsuarioId();
      const { error } = await supabase
        .from('califikid_descripciones')
        .update({
          materia_id: Number(payload.materiaId),
          numero: payload.nivel,
          texto: payload.texto.trim(),
          updated_at: new Date().toISOString()
        })
        .eq('id', Number(id))
        .eq('usuario_id', usuarioId);
      throwIfError(error);
      const item = this.descripciones.find((d) => d.id === id);
      if (!item) return;
      item.materiaId = payload.materiaId;
      item.nivel = payload.nivel;
      item.etiquetaNivel = payload.etiquetaNivel || etiquetaDeNivel(payload.nivel);
      item.texto = payload.texto.trim();
    },
    async eliminarDescripcion(id: string) {
      const usuarioId = requireUsuarioId();
      const { error } = await supabase
        .from('califikid_descripciones')
        .delete()
        .eq('id', Number(id))
        .eq('usuario_id', usuarioId);
      throwIfError(error);
      this.descripciones = this.descripciones.filter((d) => d.id !== id);
    },
    async reemplazarCatalogo(materias: Materia[], descripciones: DescripcionEvaluacion[]) {
      const usuarioId = requireUsuarioId();
      const { error: errDesc } = await supabase
        .from('califikid_descripciones')
        .delete()
        .eq('usuario_id', usuarioId);
      throwIfError(errDesc);
      const { error: errMat } = await supabase
        .from('califikid_materias')
        .delete()
        .eq('usuario_id', usuarioId);
      throwIfError(errMat);
      this.materias = [];
      this.descripciones = [];
      const idMap = new Map<string, string>();
      for (const materia of materias) {
        const creada = await this.crearMateria({ nombre: materia.nombre });
        idMap.set(materia.id, creada.id);
      }
      for (const desc of descripciones) {
        const materiaId = idMap.get(desc.materiaId);
        if (!materiaId) continue;
        await this.crearDescripcion({
          materiaId,
          nivel: desc.nivel,
          etiquetaNivel: desc.etiquetaNivel,
          texto: desc.texto
        });
      }
    }
  }
});
