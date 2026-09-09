import fs from 'fs';
import path from 'path';

const root = 'c:/Users/didie/OneDrive/Documentos/CalifiKid';

function parseCsv(text) {
  const rows = [];
  let row = [];
  let cell = '';
  let inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const next = text[i + 1];
    if (inQuotes) {
      if (ch === '"' && next === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cell += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(cell);
      cell = '';
    } else if (ch === '\n') {
      row.push(cell.replace(/\r$/, ''));
      rows.push(row);
      row = [];
      cell = '';
    } else {
      cell += ch;
    }
  }
  if (cell.length || row.length) {
    row.push(cell.replace(/\r$/, ''));
    rows.push(row);
  }
  return rows.filter((r) => r.some((c) => c.trim() !== ''));
}

function slugify(texto) {
  return texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

const evalRows = parseCsv(
  fs.readFileSync(path.join(root, 'public/data/evaluaciones_preescolar_5_materias.csv'), 'utf8')
);
const alumRows = parseCsv(
  fs.readFileSync(path.join(root, 'public/data/alumnos_preescolar_calificaciones.csv'), 'utf8')
);

const evalData = evalRows.slice(1);
const materiaNombres = [];
for (const r of evalData) {
  const nombre = r[0].trim();
  if (!materiaNombres.includes(nombre)) materiaNombres.push(nombre);
}

const materias = materiaNombres.map((nombre) => ({ id: slugify(nombre), nombre }));

const evaluaciones = evalData.map((r, idx) => {
  const nombre = r[0].trim();
  const nivel = Number(r[1]);
  const etiqueta = r[2].trim();
  const texto = r[3].trim();
  const materiaId = slugify(nombre);
  return {
    id: `${materiaId}-n${nivel}-${idx + 1}`,
    materiaId,
    nivel,
    etiquetaNivel: etiqueta,
    texto,
  };
});

const alumHeader = alumRows[0].map((h) => h.trim());
const alumnos = alumRows.slice(1).map((r) => {
  const numero = Number(r[0]);
  const nombre = r[1].trim();
  const calificaciones = {};
  for (let i = 2; i < alumHeader.length; i++) {
    calificaciones[slugify(alumHeader[i])] = Number(r[i]);
  }
  return {
    id: `alumno-${numero}`,
    numero,
    nombre,
    calificaciones,
  };
});

function toTs(varName, typeName, importLine, data) {
  return `${importLine}\n\nexport const ${varName}: ${typeName}[] = ${JSON.stringify(data, null, 2)};\n`;
}

fs.writeFileSync(
  path.join(root, 'src/data/materias.ts'),
  toTs('MATERIAS_SEED', 'Materia', "import type { Materia } from '@/types/materia';", materias)
);
fs.writeFileSync(
  path.join(root, 'src/data/evaluaciones.ts'),
  toTs(
    'EVALUACIONES_SEED',
    'DescripcionEvaluacion',
    "import type { DescripcionEvaluacion } from '@/types/materia';",
    evaluaciones
  )
);
fs.writeFileSync(
  path.join(root, 'src/data/alumnos.ts'),
  toTs('ALUMNOS_SEED', 'Alumno', "import type { Alumno } from '@/types/alumno';", alumnos)
);

console.log('materias', materias.length, 'evals', evaluaciones.length, 'alumnos', alumnos.length);
