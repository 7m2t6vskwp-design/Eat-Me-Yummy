import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { recipeRepository } from "../services/recipeRepository";
import type { Recipe, RecipeInput } from "../types/recipe";

type Status = "loading" | "ready" | "error";

interface RecipesApi {
  recipes: Recipe[];
  status: Status;
  reload(): Promise<void>;
  getById(id: string | null): Recipe | undefined;
  createRecipe(input: RecipeInput): Promise<Recipe>;
  updateRecipe(id: string, input: RecipeInput): Promise<Recipe>;
  deleteRecipe(id: string): Promise<void>;
  resetRecipes(): Promise<void>;
}

const RecipesContext = createContext<RecipesApi | null>(null);

export function RecipesProvider({ children }: { children: ReactNode }) {
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [status, setStatus] = useState<Status>("loading");

  const reload = useCallback(async () => {
    try {
      setRecipes(await recipeRepository.list());
      setStatus("ready");
    } catch {
      setStatus("error");
    }
  }, []);

  useEffect(() => {
    void reload();
    return recipeRepository.subscribe?.(() => void reload());
  }, [reload]);

  const api = useMemo<RecipesApi>(
    () => ({
      recipes,
      status,
      reload,
      getById: (id) => (id ? recipes.find((recipe) => recipe.id === id) : undefined),
      async createRecipe(input) {
        const created = await recipeRepository.create(input);
        setRecipes((list) => [...list, created]);
        return created;
      },
      async updateRecipe(id, input) {
        const updated = await recipeRepository.update(id, input);
        setRecipes((list) => list.map((recipe) => (recipe.id === id ? updated : recipe)));
        return updated;
      },
      async deleteRecipe(id) {
        await recipeRepository.remove(id);
        setRecipes((list) => list.filter((recipe) => recipe.id !== id));
      },
      async resetRecipes() {
        setRecipes(await recipeRepository.reset());
      },
    }),
    [recipes, status, reload],
  );

  return <RecipesContext.Provider value={api}>{children}</RecipesContext.Provider>;
}

export function useRecipes(): RecipesApi {
  const api = useContext(RecipesContext);
  if (!api) throw new Error("useRecipes must be used inside RecipesProvider");
  return api;
}
