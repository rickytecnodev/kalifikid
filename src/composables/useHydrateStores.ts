import { useAlumnosStore } from '@/stores/alumnosStore';
import { useGeneradorStore } from '@/stores/generadorStore';
import { useMateriasStore } from '@/stores/materiasStore';
import { clearAllCalifiKidStorage } from '@/utils/storage';

let hydrated = false;

export function hydrateStores(): void {
  if (hydrated) return;
  hydrated = true;
  useMateriasStore().hydrate();
  useAlumnosStore().hydrate();
  useGeneradorStore().hydrate();
}

export function restoreAllSeeds(): void {
  clearAllCalifiKidStorage();
  hydrated = false;
  useMateriasStore().restoreSeed();
  useAlumnosStore().restoreSeed();
  useGeneradorStore().limpiar();
  hydrated = true;
}
