import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

const STORAGE_KEY = "eatmeyummy.favorites";

interface FavoritesApi {
  ids: string[];
  isFavorite(id: string): boolean;
  /** Returns true if the recipe is now a favorite. */
  toggle(id: string): boolean;
}

const FavoritesContext = createContext<FavoritesApi | null>(null);

function load(): string[] {
  try {
    const parsed = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "[]");
    return Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === "string") : [];
  } catch {
    return [];
  }
}

export function FavoritesProvider({ children }: { children: ReactNode }) {
  const [ids, setIds] = useState<string[]>(load);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
    } catch {
      /* storage unavailable – favorites just won't persist */
    }
  }, [ids]);

  useEffect(() => {
    const handler = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY) setIds(load());
    };
    window.addEventListener("storage", handler);
    return () => window.removeEventListener("storage", handler);
  }, []);

  const toggle = useCallback(
    (id: string) => {
      const willBeFavorite = !ids.includes(id);
      setIds((list) => (list.includes(id) ? list.filter((item) => item !== id) : [id, ...list]));
      return willBeFavorite;
    },
    [ids],
  );

  const api = useMemo<FavoritesApi>(
    () => ({ ids, isFavorite: (id) => ids.includes(id), toggle }),
    [ids, toggle],
  );

  return <FavoritesContext.Provider value={api}>{children}</FavoritesContext.Provider>;
}

export function useFavorites(): FavoritesApi {
  const api = useContext(FavoritesContext);
  if (!api) throw new Error("useFavorites must be used inside FavoritesProvider");
  return api;
}
