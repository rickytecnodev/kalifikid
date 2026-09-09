import { ref } from 'vue';
import { useAlumnosStore } from '@/stores/alumnosStore';
import { useAuthStore } from '@/stores/authStore';
import { useGeneradorStore } from '@/stores/generadorStore';
import { useMateriasStore } from '@/stores/materiasStore';

let hydrated = false;
let hydratingPromise: Promise<void> | null = null;

export const isHydrating = ref(false);

export function resetHydration(): void {
  hydrated = false;
  hydratingPromise = null;
  isHydrating.value = false;
  useMateriasStore().vaciar();
  useAlumnosStore().vaciar();
  useGeneradorStore().vaciar();
}

export async function hydrateStores(force = false): Promise<void> {
  const auth = useAuthStore();
  if (!auth.user) return;
  if (hydrated && !force) return;
  if (hydratingPromise && !force) return hydratingPromise;

  isHydrating.value = true;
  hydratingPromise = (async () => {
    try {
      await Promise.all([
        useMateriasStore().hydrate(),
        useAlumnosStore().hydrate()
      ]);
      useGeneradorStore().hydrate();
      hydrated = true;
    } finally {
      isHydrating.value = false;
      hydratingPromise = null;
    }
  })();

  return hydratingPromise;
}
