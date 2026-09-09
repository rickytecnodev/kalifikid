export function csvEscape(value: string | number): string {
  const text = String(value ?? '');
  if (/[",\n\r]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`;
  }
  return text;
}

export function descargarCsv(nombreArchivo: string, filas: (string | number)[][]): void {
  const cuerpo = filas.map((fila) => fila.map(csvEscape).join(',')).join('\r\n');
  const blob = new Blob(['\uFEFF' + cuerpo], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = nombreArchivo;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
