import * as XLSX from 'xlsx';
import type { BoletaGenerada } from '@/types/boleta';
import type { Materia } from '@/types/materia';

export interface HojaBoleta {
  nombre: string;
  filas: (string | number)[][];
}

function nombreHoja(nombre: string, usados: Set<string>): string {
  let base = nombre.replace(/[:\\/?*[\]]/g, ' ').replace(/\s+/g, ' ').trim();
  if (!base) base = 'Materia';
  base = base.slice(0, 31);
  let candidato = base;
  let i = 2;
  while (usados.has(candidato.toLowerCase())) {
    const suffix = ` ${i}`;
    candidato = `${base.slice(0, 31 - suffix.length)}${suffix}`;
    i += 1;
  }
  usados.add(candidato.toLowerCase());
  return candidato;
}

export function hojasBoletas(boletas: BoletaGenerada[], materias: Materia[]): HojaBoleta[] {
  const usados = new Set<string>();
  return materias.map((materia) => {
    const filas: (string | number)[][] = [
      ['No.', 'Alumno', 'Descripcion'],
      ...boletas.map((boleta) => {
        const item = boleta.calificaciones.find((c) => c.materiaId === materia.id);
        return [boleta.alumnoNumero, boleta.alumnoNombre, item ? item.textoElegido : ''];
      })
    ];
    return {
      nombre: nombreHoja(materia.nombre, usados),
      filas
    };
  });
}

export function descargarBoletasCsv(boletas: BoletaGenerada[], materias: Materia[]): void {
  const libro = XLSX.utils.book_new();
  hojasBoletas(boletas, materias).forEach((hoja) => {
    const ws = XLSX.utils.aoa_to_sheet(hoja.filas);
    ws['!cols'] = [{ wch: 6 }, { wch: 28 }, { wch: 80 }];
    XLSX.utils.book_append_sheet(libro, ws, hoja.nombre);
  });
  XLSX.writeFile(libro, 'calificaciones_descriptivas.xlsx');
}
