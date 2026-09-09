import type { Alumno } from '@/types/alumno';
import type { Materia } from '@/types/materia';

export function alumnosPendientesDeCalificar(alumnos: Alumno[], materias: Materia[]): Alumno[] {
  if (!materias.length) return [];
  return alumnos.filter((alumno) =>
    materias.some((materia) => alumno.calificaciones[materia.id] == null)
  );
}
