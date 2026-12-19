// Petit utilitaire de persistance (localStorage) utilisé par les services.
// Quand vous aurez un vrai backend/base de données, remplacez load/save par des appels fetch().
export function makeStore<T>(key: string, seed: T[]) {
  return {
    load(): T[] {
      try { const raw = localStorage.getItem(key); return raw ? (JSON.parse(raw) as T[]) : seed; } catch { return seed; }
    },
    save(list: T[]) { localStorage.setItem(key, JSON.stringify(list)); },
  };
}
