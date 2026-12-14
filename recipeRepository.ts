import { seedRecipes } from "../data/seedRecipes";
import { createId } from "../lib/format";
import type { Recipe, RecipeInput } from "../types/recipe";

/**
 * Data-access contract for recipes.
 * The UI only talks to this interface, so localStorage can later be replaced
 * by a REST/GraphQL/Firebase implementation without touching components.
 */
export interface RecipeRepository {
  list(): Promise<Recipe[]>;
  get(id: string): Promise<Recipe | null>;
  create(input: RecipeInput): Promise<Recipe>;
  update(id: string, input: RecipeInput): Promise<Recipe>;
  remove(id: string): Promise<void>;
  /** Restores the demo recipes (admin "reset" action). */
  reset(): Promise<Recipe[]>;
  /** Optional: lets the store react to changes made in other tabs. */
  subscribe?(listener: () => void): () => void;
}

const STORAGE_KEY = "eatmeyummy.recipes";
const SCHEMA_VERSION = 1;

interface StoredPayload {
  version: number;
  recipes: Recipe[];
}

function readStorage(): Recipe[] {
  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (raw === null) {
    writeStorage(seedRecipes);
    return seedRecipes;
  }
  try {
    const parsed = JSON.parse(raw) as StoredPayload;
    if (parsed.version !== SCHEMA_VERSION || !Array.isArray(parsed.recipes)) throw new Error("schema");
    return parsed.recipes;
  } catch {
    // Corrupted or outdated data: start again from the demo set instead of crashing the app.
    writeStorage(seedRecipes);
    return seedRecipes;
  }
}

function writeStorage(recipes: Recipe[]): void {
  try {
    const payload: StoredPayload = { version: SCHEMA_VERSION, recipes };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch (error) {
    const quota = error instanceof DOMException && error.name === "QuotaExceededError";
    throw new Error(
      quota
        ? "Не хватает места в хранилище браузера. Используйте фото меньшего размера или ссылку на изображение."
        : "Не удалось сохранить данные в браузере.",
    );
  }
}

export const localRecipeRepository: RecipeRepository = {
  async list() {
    return readStorage();
  },

  async get(id) {
    return readStorage().find((recipe) => recipe.id === id) ?? null;
  },

  async create(input) {
    const now = new Date().toISOString();
    const recipe: Recipe = { ...input, id: createId(), createdAt: now, updatedAt: now };
    writeStorage([...readStorage(), recipe]);
    return recipe;
  },

  async update(id, input) {
    const recipes = readStorage();
    const existing = recipes.find((recipe) => recipe.id === id);
    if (!existing) throw new Error("Рецепт не найден. Возможно, он уже удалён.");
    const updated: Recipe = { ...existing, ...input, updatedAt: new Date().toISOString() };
    writeStorage(recipes.map((recipe) => (recipe.id === id ? updated : recipe)));
    return updated;
  },

  async remove(id) {
    const recipes = readStorage();
    if (!recipes.some((recipe) => recipe.id === id)) throw new Error("Рецепт не найден. Возможно, он уже удалён.");
    writeStorage(recipes.filter((recipe) => recipe.id !== id));
  },

  async reset() {
    writeStorage(seedRecipes);
    return seedRecipes;
  },

  subscribe(listener) {
    const handler = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY) listener();
    };
    window.addEventListener("storage", handler);
    return () => window.removeEventListener("storage", handler);
  },
};

/** Swap this single line to switch the whole app to another backend. */
export const recipeRepository: RecipeRepository = localRecipeRepository;
