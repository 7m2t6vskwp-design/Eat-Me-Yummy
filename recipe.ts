export type Difficulty = "easy" | "medium" | "hard";

export interface Ingredient {
  name: string;
  /** 0 means "to taste" – the unit is then shown on its own. */
  amount: number;
  unit: string;
}

/** Nutrition values per one serving. */
export interface Nutrition {
  calories: number;
  protein: number;
  fat: number;
  carbs: number;
}

export interface Recipe {
  id: string;
  title: string;
  image: string;
  category: string;
  description: string;
  /** Minutes. */
  cookingTime: number;
  servings: number;
  difficulty: Difficulty;
  ingredients: Ingredient[];
  steps: string[];
  nutrition: Nutrition;
  createdAt: string;
  updatedAt: string;
}

/** What the admin form produces; id and timestamps are assigned by the repository. */
export type RecipeInput = Omit<Recipe, "id" | "createdAt" | "updatedAt">;

export interface RecipeFilters {
  category: string | null;
  maxTime: number | null;
  maxCalories: number | null;
  difficulty: Difficulty | null;
}
