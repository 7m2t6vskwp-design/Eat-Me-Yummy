import type { Nutrition } from "../types/recipe";

const cells = [
  { key: "calories", emoji: "🔥", label: "Калории", unit: "ккал" },
  { key: "protein", emoji: "🥩", label: "Белки", unit: "г" },
  { key: "fat", emoji: "🧈", label: "Жиры", unit: "г" },
  { key: "carbs", emoji: "🍞", label: "Углеводы", unit: "г" },
] as const;

/** The КБЖУ block. `approximate` adds "~" for AI estimates. */
export function NutritionRow({ nutrition, approximate = false }: { nutrition: Nutrition; approximate?: boolean }) {
  return (
    <div className="macro-row">
      {cells.map((cell) => (
        <div key={cell.key}>
          <em aria-hidden="true">{cell.emoji}</em>
          <strong>
            {approximate ? "~" : ""}
            {nutrition[cell.key]} {cell.unit}
          </strong>
          <span>{cell.label}</span>
        </div>
      ))}
    </div>
  );
}
