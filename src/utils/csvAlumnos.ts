import type { Alumno } from '@/types/alumno';
import type { Materia, Nivel } from '@/types/materia';
import { generateId, slugify } from '@/utils/ids';
import { parseCsv } from '@/utils/parseCsv';
import { descargarCsv } from '@/utils/csvDownload';

export function plantillaAlumnosCsv(materias: Materia[]): (string | number)[][] {
  const header = ['No.', 'Alumno', ...materias.map((m) => m.nombre)];
  const ejemplo = [1, 'Nombre del alumno', ...materias.map(() => '')];
  return [header, ejemplo];
}

export function descargarPlantillaAlumnos(materias: Materia[]): void {
  descargarCsv('plantilla_alumnos.csv', plantillaAlumnosCsv(materias));
}

export function parseAlumnosCsv(text: string, materias: Materia[]): Alumno[] {
  const rows = parseCsv(text);
  if (rows.length < 2) return [];

  const header = rows[0].map((h) => h.trim());
  const nombreIdx = header.findIndex((h) => /^alumno$/i.test(h) || /^nombre$/i.test(h));
  const numeroIdx = header.findIndex((h) => /^no\.?$/i.test(h) || /^numero$/i.test(h));

  if (nombreIdx < 0) {
    throw new Error('El CSV debe incluir una columna Alumno o Nombre. Descarga la plantilla.');
  }

  const materiaCols = materias.map((materia) => {
    const byNombre = header.findIndex((h) => h.toLowerCase() === materia.nombre.toLowerCase());
    if (byNombre >= 0) return { materia, col: byNombre };
    const bySlug = header.findIndex((h) => slugify(h) === materia.id);
    return { materia, col: bySlug };
  });

  return rows.slice(1).map((row, idx) => {
    const nombre = (row[nombreIdx] || '').trim();
    const numero = numeroIdx >= 0 ? Number(row[numeroIdx]) || idx + 1 : idx + 1;
    const calificaciones: Record<string, Nivel> = {};
    for (const { materia, col } of materiaCols) {
      const raw = col >= 0 ? Number(row[col]) : NaN;
      if (Number.isFinite(raw)) calificaciones[materia.id] = Math.round(raw);
    }
    return {
      id: generateId('alumno'),
      numero,
      nombre,
      calificaciones
    };
  }).filter((a) => a.nombre.length > 0);
}
