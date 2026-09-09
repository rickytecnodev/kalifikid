const STORAGE_PREFIX = 'califikid.';

export function loadJson<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(STORAGE_PREFIX + key);
    if (!raw) return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export function saveJson<T>(key: string, value: T): void {
  localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(value));
}

export function removeJson(key: string): void {
  localStorage.removeItem(STORAGE_PREFIX + key);
}

export function clearAllCalifiKidStorage(): void {
  const keys = ['materias', 'descripciones', 'alumnos', 'boletas'];
  keys.forEach((key) => removeJson(key));
}
