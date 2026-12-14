import type { Alumno } from '@/types/alumno';
import type { Materia } from '@/types/materia';

export function alumnosPendientesDeCalificar(alumnos: Alumno[], materias: Materia[]): Alumno[] {
  if (!materias.length) return [];
  return alumnos.filter((alumno) =>
    materias.some((materia) => alumno.calificaciones[materia.id] == null)
  );
}

/**
 * Alumnos que ya tienen al menos una calificación capturada.
 * Son los únicos que se consideran para generar boletas.
 */
export function alumnosConCalificaciones(alumnos: Alumno[], materias: Materia[]): Alumno[] {
  if (!materias.length) return [];
  return alumnos.filter((alumno) =>
    materias.some((materia) => alumno.calificaciones[materia.id] != null)
  );
}
