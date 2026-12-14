import { createId } from "../lib/format";
import type { Difficulty, Recipe, RecipeInput } from "../types/recipe";

export interface IngredientDraft {
  key: string;
  name: string;
  amount: string;
  unit: string;
}
export interface StepDraft {
  key: string;
  text: string;
}

/** Form state: numbers are kept as strings so inputs can be empty while typing. */
export interface RecipeDraft {
  title: string;
  image: string;
  category: string;
  description: string;
  cookingTime: string;
  servings: string;
  difficulty: Difficulty;
  ingredients: IngredientDraft[];
  steps: StepDraft[];
  calories: string;
  protein: string;
  fat: string;
  carbs: string;
}

export type DraftErrors = Partial<
  Record<"title" | "category" | "cookingTime" | "servings" | "ingredients" | "steps" | "nutrition", string>
>;

export const emptyIngredient = (): IngredientDraft => ({ key: createId(), name: "", amount: "", unit: "г" });
export const emptyStep = (): StepDraft => ({ key: createId(), text: "" });

export function emptyDraft(): RecipeDraft {
  return {
    title: "",
    image: "",
    category: "",
    description: "",
    cookingTime: "30",
    servings: "2",
    difficulty: "easy",
    ingredients: [emptyIngredient()],
    steps: [emptyStep()],
    calories: "",
    protein: "",
    fat: "",
    carbs: "",
  };
}

export function recipeToDraft(recipe: Recipe): RecipeDraft {
  return {
    title: recipe.title,
    image: recipe.image,
    category: recipe.category,
    description: recipe.description,
    cookingTime: String(recipe.cookingTime),
    servings: String(recipe.servings),
    difficulty: recipe.difficulty,
    ingredients: recipe.ingredients.map((item) => ({
      key: createId(),
      name: item.name,
      amount: item.amount > 0 ? String(item.amount) : "",
      unit: item.unit,
    })),
    steps: recipe.steps.map((text) => ({ key: createId(), text })),
    calories: String(recipe.nutrition.calories),
    protein: String(recipe.nutrition.protein),
    fat: String(recipe.nutrition.fat),
    carbs: String(recipe.nutrition.carbs),
  };
}

const toNumber = (value: string) => Number(value.replace(",", ".").trim());

export function draftToInput(draft: RecipeDraft): { input: RecipeInput | null; errors: DraftErrors } {
  const errors: DraftErrors = {};

  const title = draft.title.trim();
  const category = draft.category.trim();
  if (!title) errors.title = "Укажите название рецепта";
  if (!category) errors.category = "Укажите или выберите категорию";

  const cookingTime = toNumber(draft.cookingTime);
  if (!Number.isFinite(cookingTime) || cookingTime < 1) errors.cookingTime = "Не меньше 1 минуты";
  const servings = toNumber(draft.servings);
  if (!Number.isInteger(servings) || servings < 1) errors.servings = "Целое число от 1";

  const filledIngredients = draft.ingredients.filter((item) => item.name.trim());
  if (!filledIngredients.length) {
    errors.ingredients = "Добавьте хотя бы один ингредиент";
  } else if (
    filledIngredients.some((item) => item.amount.trim() !== "" && !(toNumber(item.amount) >= 0))
  ) {
    errors.ingredients = "Количество должно быть числом не меньше нуля";
  } else if (filledIngredients.some((item) => !item.unit.trim())) {
    errors.ingredients = "Укажите единицу измерения для каждого ингредиента";
  }

  const steps = draft.steps.map((step) => step.text.trim()).filter(Boolean);
  if (!steps.length) errors.steps = "Добавьте хотя бы один шаг";

  const nutritionValues = [draft.calories, draft.protein, draft.fat, draft.carbs].map(toNumber);
  if (nutritionValues.some((value) => !Number.isFinite(value) || value < 0) || [draft.calories, draft.protein, draft.fat, draft.carbs].some((v) => v.trim() === "")) {
    errors.nutrition = "Заполните КБЖУ неотрицательными числами";
  }

  if (Object.keys(errors).length) return { input: null, errors };

  const [calories, protein, fat, carbs] = nutritionValues;
  return {
    errors,
    input: {
      title,
      image: draft.image.trim(),
      category,
      description: draft.description.trim(),
      cookingTime: Math.round(cookingTime),
      servings,
      difficulty: draft.difficulty,
      ingredients: filledIngredients.map((item) => ({
        name: item.name.trim(),
        amount: item.amount.trim() === "" ? 0 : toNumber(item.amount),
        unit: item.unit.trim(),
      })),
      steps,
      nutrition: { calories: Math.round(calories), protein, fat, carbs },
    },
  };
}
