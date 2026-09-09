import { describe, expect, it } from 'vitest';
import type { Alumno } from '@/types/alumno';
import type { DescripcionEvaluacion, Materia } from '@/types/materia';
import { generarBoletas } from '@/utils/generarBoletas';
import { ALUMNOS_SEED } from '@/data/alumnos';
import { EVALUACIONES_SEED } from '@/data/evaluaciones';
import { MATERIAS_SEED } from '@/data/materias';

describe('generarBoletas', () => {
  it('elige un texto que pertenece al nivel asignado', () => {
    const materias: Materia[] = [{ id: 'artes', nombre: 'Artes' }];
    const descripciones: DescripcionEvaluacion[] = [
      { id: 'a', materiaId: 'artes', nivel: 5, etiquetaNivel: 'N5', texto: 'texto A' },
      { id: 'b', materiaId: 'artes', nivel: 5, etiquetaNivel: 'N5', texto: 'texto B' },
      { id: 'c', materiaId: 'artes', nivel: 5, etiquetaNivel: 'N5', texto: 'texto C' },
      { id: 'd', materiaId: 'artes', nivel: 5, etiquetaNivel: 'N5', texto: 'texto D' },
      { id: 'e', materiaId: 'artes', nivel: 5, etiquetaNivel: 'N5', texto: 'texto E' }
    ];
    const alumnos: Alumno[] = [
      { id: '1', numero: 1, nombre: 'Ana', calificaciones: { artes: 5 } }
    ];

    const boletas = generarBoletas(alumnos, materias, descripciones, () => 0.4);
    const textos = descripciones.map((d) => d.texto);
    expect(textos).toContain(boletas[0].calificaciones[0].textoElegido);
  });

  it('genera una calificación por materia para cada alumno del seed', () => {
    const boletas = generarBoletas(ALUMNOS_SEED, MATERIAS_SEED, EVALUACIONES_SEED, () => 0.2);
    expect(boletas).toHaveLength(20);
    const total = boletas.reduce((acc, b) => acc + b.calificaciones.length, 0);
    expect(total).toBe(100);
  });

  it('no reutiliza el mismo texto en una corrida mientras queden variantes', () => {
    const materias: Materia[] = [{ id: 'artes', nombre: 'Artes' }];
    const descripciones: DescripcionEvaluacion[] = [
      { id: 'a', materiaId: 'artes', nivel: 5, etiquetaNivel: 'N5', texto: 'texto A' },
      { id: 'b', materiaId: 'artes', nivel: 5, etiquetaNivel: 'N5', texto: 'texto B' },
      { id: 'c', materiaId: 'artes', nivel: 5, etiquetaNivel: 'N5', texto: 'texto C' },
      { id: 'd', materiaId: 'artes', nivel: 5, etiquetaNivel: 'N5', texto: 'texto D' },
      { id: 'e', materiaId: 'artes', nivel: 5, etiquetaNivel: 'N5', texto: 'texto E' }
    ];
    const alumnos: Alumno[] = [1, 2, 3, 4, 5].map((n) => ({
      id: String(n),
      numero: n,
      nombre: `Alumno ${n}`,
      calificaciones: { artes: 5 as const }
    }));

    const boletas = generarBoletas(alumnos, materias, descripciones, () => 0);
    const ids = boletas.map((b) => b.calificaciones[0].descripcionId);
    expect(new Set(ids).size).toBe(5);
  });
});
