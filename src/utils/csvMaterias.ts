import type { DescripcionEvaluacion, Materia } from '@/types/materia';
import { generateId, slugify } from '@/utils/ids';
import { parseCsv } from '@/utils/parseCsv';
import { descargarCsv } from '@/utils/csvDownload';
import { etiquetaDeNivel } from '@/utils/etiquetasNivel';

export function plantillaMateriasCsv(): (string | number)[][] {
  return [
    ['Materia', 'Numero', 'Descripcion'],
    ['Conocimiento del medio', 5, 'Texto de ejemplo para el 5'],
    ['Conocimiento del medio', 5, 'Otra descripción distinta del 5'],
    ['Lenguaje y comunicación', 4, 'Texto de ejemplo para el 4']
  ];
}

export function descargarPlantillaMaterias(): void {
  descargarCsv('plantilla_materias.csv', plantillaMateriasCsv());
}

export function parseMateriasCsv(text: string): {
  materias: Materia[];
  descripciones: DescripcionEvaluacion[];
} {
  const rows = parseCsv(text);
  if (rows.length < 2) {
    throw new Error('El CSV no tiene filas de datos. Descarga la plantilla.');
  }

  const header = rows[0].map((h) => h.trim().toLowerCase());
  const materiaIdx = header.findIndex((h) => h === 'materia');
  const numeroIdx = header.findIndex((h) => h === 'numero' || h === 'nivel' || h === 'número');
  const descIdx = header.findIndex((h) =>
    h === 'descripcion' ||
    h === 'descripción' ||
    h === 'descripcion de evaluacion' ||
    h === 'descripción de evaluación'
  );

  if (materiaIdx < 0 || numeroIdx < 0 || descIdx < 0) {
    throw new Error('El CSV debe tener las columnas Materia, Numero y Descripcion. Descarga la plantilla.');
  }

  const materias: Materia[] = [];
  const descripciones: DescripcionEvaluacion[] = [];

  rows.slice(1).forEach((row) => {
    const nombre = (row[materiaIdx] || '').trim();
    const numero = Number(row[numeroIdx]);
    const texto = (row[descIdx] || '').trim();
    if (!nombre || !texto || !Number.isFinite(numero)) return;

    let materia = materias.find((m) => m.nombre.toLowerCase() === nombre.toLowerCase());
    if (!materia) {
      let id = slugify(nombre);
      if (materias.some((m) => m.id === id)) id = generateId(id);
      materia = { id, nombre };
      materias.push(materia);
    }

    descripciones.push({
      id: generateId('desc'),
      materiaId: materia.id,
      nivel: Math.round(numero),
      etiquetaNivel: etiquetaDeNivel(Math.round(numero)),
      texto
    });
  });

  if (!materias.length) {
    throw new Error('No se encontraron filas válidas en el CSV.');
  }

  return { materias, descripciones };
}
