import type { Difficulty } from "../types/recipe";

export const DEFAULT_CATEGORIES = [
  "Завтраки",
  "Основные блюда",
  "Салаты",
  "Супы",
  "Закуски",
  "Десерты",
];

export const UNITS = ["г", "кг", "мл", "л", "шт", "ст. л.", "ч. л.", "зубчик", "пучок", "щепотка", "по вкусу"];

export const DIFFICULTY_LABELS: Record<Difficulty, string> = {
  easy: "Легко",
  medium: "Средне",
  hard: "Сложно",
};

export const TIME_OPTIONS = [15, 30, 60];
export const CALORIE_OPTIONS = [300, 500, 700];

export const CATEGORY_EMOJI: Record<string, string> = {
  Завтраки: "🥣",
  "Основные блюда": "🍝",
  Салаты: "🥗",
  Супы: "🍲",
  Закуски: "🥙",
  Десерты: "🍮",
};
