import type { Nutrition, Recipe, RecipeFilters } from "../types/recipe";

export const EMPTY_FILTERS: RecipeFilters = {
  category: null,
  maxTime: null,
  maxCalories: null,
  difficulty: null,
};

export function normalize(text: string): string {
  return text.toLowerCase().replace(/ё/g, "е");
}

export function words(text: string): string[] {
  return normalize(text)
    .split(/[^\p{L}\p{N}]+/u)
    .filter(Boolean);
}

/**
 * Very small Russian "stemmer": cuts the ending so that
 * "курица" finds "куриное филе" and "паста" finds "пасту".
 */
export function stem(word: string): string {
  const length = word.length;
  if (length <= 3) return word;
  if (length <= 5) return word.slice(0, length - 1);
  return word.slice(0, length - 2);
}

function queryStems(query: string): string[] {
  return words(query).map(stem);
}

function matchesAll(stems: string[], haystack: string[]): boolean {
  return stems.every((s) => haystack.some((word) => word.startsWith(s)));
}

function titleWords(recipe: Recipe) {
  return words(recipe.title);
}

function ingredientWords(recipe: Recipe) {
  return recipe.ingredients.flatMap((ingredient) => words(ingredient.name));
}

export function matchesQuery(recipe: Recipe, query: string): boolean {
  const stems = queryStems(query);
  if (!stems.length) return true;
  const haystack = [
    ...titleWords(recipe),
    ...ingredientWords(recipe),
    ...words(recipe.category),
    ...words(recipe.description),
  ];
  return matchesAll(stems, haystack);
}

/** Explains why a recipe was found, to show "в ингредиентах: Куриное филе" on the card. */
export function describeMatch(recipe: Recipe, query: string): string | null {
  const stems = queryStems(query);
  if (!stems.length || matchesAll(stems, titleWords(recipe))) return null;
  const found = recipe.ingredients.find((ingredient) => matchesAll(stems, words(ingredient.name)));
  return found ? `В ингредиентах: ${found.name}` : null;
}

export function matchesFilters(recipe: Recipe, filters: RecipeFilters): boolean {
  if (filters.category && recipe.category !== filters.category) return false;
  if (filters.maxTime !== null && recipe.cookingTime > filters.maxTime) return false;
  if (filters.maxCalories !== null && recipe.nutrition.calories > filters.maxCalories) return false;
  if (filters.difficulty && recipe.difficulty !== filters.difficulty) return false;
  return true;
}

export function filterRecipes(recipes: Recipe[], query: string, filters: RecipeFilters): Recipe[] {
  return recipes.filter((recipe) => matchesQuery(recipe, query) && matchesFilters(recipe, filters));
}

export function countActiveFilters(filters: RecipeFilters): number {
  return Object.values(filters).filter((value) => value !== null).length;
}

export function uniqueCategories(recipes: Recipe[]): string[] {
  return Array.from(new Set(recipes.map((recipe) => recipe.category))).sort((a, b) => a.localeCompare(b, "ru"));
}

export interface SimilarityTarget {
  dishName: string;
  ingredients?: string[];
  nutrition?: Nutrition;
}

/** Ranks site recipes by how close they are to a dish recognised on a photo. */
export function findSimilarRecipes(recipes: Recipe[], target: SimilarityTarget, limit = 3): Recipe[] {
  const nameStems = words(target.dishName).map(stem);
  const ingredientStems = (target.ingredients ?? []).flatMap((item) => words(item)).map(stem);

  const scored = recipes.map((recipe) => {
    const title = titleWords(recipe);
    const body = [...ingredientWords(recipe), ...words(recipe.description)];
    let score = 0;
    for (const s of nameStems) {
      if (title.some((word) => word.startsWith(s))) score += 4;
      else if (body.some((word) => word.startsWith(s))) score += 1;
    }
    for (const s of ingredientStems) {
      if (ingredientWords(recipe).some((word) => word.startsWith(s))) score += 1;
    }
    if (score > 0 && target.nutrition) {
      const diff = Math.abs(recipe.nutrition.calories - target.nutrition.calories);
      score += Math.max(0, 1 - diff / 600);
    }
    return { recipe, score };
  });

  return scored
    .filter((entry) => entry.score >= 1)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((entry) => entry.recipe);
}
