import type { Nivel } from './materia';

export interface Alumno {
  id: string;
  numero: number;
  nombre: string;
  calificaciones: Record<string, Nivel>;
}

export interface AlumnoFormPayload {
  numero: number;
  nombre: string;
  calificaciones: Record<string, Nivel>;
}
