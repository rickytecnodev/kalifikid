import type { Alumno } from '@/types/alumno';
import type { BoletaGenerada, CalificacionDescriptiva } from '@/types/boleta';
import type { DescripcionEvaluacion, Materia, Nivel } from '@/types/materia';

export type RandomFn = () => number;

function pickDescripcion(
  pool: DescripcionEvaluacion[],
  usedIds: Set<string>,
  random: RandomFn
): DescripcionEvaluacion | null {
  if (!pool.length) return null;
  let available = pool.filter((d) => !usedIds.has(d.id));
  if (!available.length) {
    usedIds.clear();
    available = pool;
  }
  const idx = Math.floor(random() * available.length);
  const chosen = available[idx];
  usedIds.add(chosen.id);
  return chosen;
}

export function generarBoletas(
  alumnos: Alumno[],
  materias: Materia[],
  descripciones: DescripcionEvaluacion[],
  random: RandomFn = Math.random
): BoletaGenerada[] {
  const usedByKey = new Map<string, Set<string>>();

  return alumnos.map((alumno) => {
    const calificaciones: CalificacionDescriptiva[] = materias.flatMap((materia) => {
      const nivel = alumno.calificaciones[materia.id] as Nivel | undefined;
      if (nivel == null) return [];
      const pool = descripciones.filter(
        (d) => d.materiaId === materia.id && d.nivel === nivel
      );
      const key = `${materia.id}:${nivel}`;
      if (!usedByKey.has(key)) usedByKey.set(key, new Set());
      const chosen = pickDescripcion(pool, usedByKey.get(key) as Set<string>, random);

      return [{
        materiaId: materia.id,
        materiaNombre: materia.nombre,
        nivel,
        etiquetaNivel: chosen?.etiquetaNivel || String(nivel),
        textoElegido: chosen?.texto || 'No hay descripciones para este número.',
        descripcionId: chosen?.id || ''
      }];
    });

    return {
      alumnoId: alumno.id,
      alumnoNombre: alumno.nombre,
      alumnoNumero: alumno.numero,
      calificaciones
    };
  });
}
