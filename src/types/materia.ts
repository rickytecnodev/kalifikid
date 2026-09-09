export type Nivel = number;

export interface Materia {
  id: string;
  nombre: string;
}

export interface DescripcionEvaluacion {
  id: string;
  materiaId: string;
  nivel: Nivel;
  etiquetaNivel: string;
  texto: string;
}

export interface MateriaFormPayload {
  nombre: string;
}

export interface DescripcionFormPayload {
  materiaId: string;
  nivel: Nivel;
  etiquetaNivel: string;
  texto: string;
}
