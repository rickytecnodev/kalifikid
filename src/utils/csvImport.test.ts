import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { MATERIAS_SEED } from '@/data/materias';
import { parseAlumnosCsv, plantillaAlumnosCsv } from '@/utils/csvAlumnos';
import { parseMateriasCsv, plantillaMateriasCsv } from '@/utils/csvMaterias';
import { csvEscape } from '@/utils/csvDownload';
import { hojasBoletas } from '@/utils/csvBoletas';
import type { BoletaGenerada } from '@/types/boleta';

describe('plantillas e importación CSV', () => {
  it('genera plantilla de alumnos con No., Alumno y una columna por materia', () => {
    const filas = plantillaAlumnosCsv(MATERIAS_SEED);
    expect(filas[0]).toEqual(['No.', 'Alumno', ...MATERIAS_SEED.map((m) => m.nombre)]);
    expect(filas[1][0]).toBe(1);
    expect(filas[1][1]).toBe('Nombre del alumno');
  });

  it('genera plantilla de materias con Materia, Numero y Descripcion', () => {
    const filas = plantillaMateriasCsv();
    expect(filas[0]).toEqual(['Materia', 'Numero', 'Descripcion']);
    const csv = filas.map((fila) => fila.map(csvEscape).join(',')).join('\n');
    const { materias, descripciones } = parseMateriasCsv(csv);
    expect(materias.length).toBeGreaterThan(0);
    expect(descripciones.length).toBeGreaterThan(0);
  });

  it('importa el CSV semilla de alumnos', () => {
    const text = readFileSync(
      resolve(__dirname, '../../public/data/alumnos_preescolar_calificaciones.csv'),
      'utf8'
    );
    const alumnos = parseAlumnosCsv(text, MATERIAS_SEED);
    expect(alumnos.length).toBeGreaterThan(0);
    expect(alumnos[0].nombre).toBeTruthy();
    expect(Object.keys(alumnos[0].calificaciones).length).toBe(MATERIAS_SEED.length);
  });

  it('importa el CSV semilla de materias (Nivel + Descripción de evaluación)', () => {
    const text = readFileSync(
      resolve(__dirname, '../../public/data/evaluaciones_preescolar_5_materias.csv'),
      'utf8'
    );
    const { materias, descripciones } = parseMateriasCsv(text);
    expect(materias.map((m) => m.nombre)).toEqual(MATERIAS_SEED.map((m) => m.nombre));
    expect(descripciones.length).toBeGreaterThan(10);
  });

  it('exporta una hoja por materia con nombre y solo la descripción', () => {
    const boletas: BoletaGenerada[] = [{
      alumnoId: '1',
      alumnoNombre: 'Samuel Ortega',
      alumnoNumero: 1,
      calificaciones: [
        {
          materiaId: MATERIAS_SEED[0].id,
          materiaNombre: MATERIAS_SEED[0].nombre,
          nivel: 4,
          etiquetaNivel: '4',
          textoElegido: 'Muestra iniciativa.',
          descripcionId: 'd1'
        }
      ]
    }];
    const hojas = hojasBoletas(boletas, MATERIAS_SEED.slice(0, 2));
    expect(hojas).toHaveLength(2);
    expect(hojas[0].nombre).toBe(MATERIAS_SEED[0].nombre);
    expect(hojas[0].filas[0]).toEqual(['No.', 'Alumno', 'Descripcion']);
    expect(hojas[0].filas[1]).toEqual([1, 'Samuel Ortega', 'Muestra iniciativa.']);
    expect(hojas[1].filas[1][2]).toBe('');
  });
});
