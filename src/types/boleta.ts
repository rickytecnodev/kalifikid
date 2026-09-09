import type { Nivel } from './materia';

export interface CalificacionDescriptiva {
  materiaId: string;
  materiaNombre: string;
  nivel: Nivel;
  etiquetaNivel: string;
  textoElegido: string;
  descripcionId: string;
}

export interface BoletaGenerada {
  alumnoId: string;
  alumnoNombre: string;
  alumnoNumero: number;
  calificaciones: CalificacionDescriptiva[];
}
