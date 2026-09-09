import type { Nivel } from '@/types/materia';

export const NIVELES: Nivel[] = [5, 4, 3, 2, 1];

export function etiquetaDeNivel(nivel: Nivel): string {
  return String(nivel);
}

export function badgeClassDeNivel(_nivel: Nivel): string {
  return 'badge text-bg-light text-muted border';
}
