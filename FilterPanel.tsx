import { CALORIE_OPTIONS, DIFFICULTY_LABELS, TIME_OPTIONS } from "../data/constants";
import type { Difficulty, RecipeFilters } from "../types/recipe";

function ChipGroup<T extends string | number>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: { value: T | null; text: string }[];
  value: T | null;
  onChange: (value: T | null) => void;
}) {
  return (
    <div className="filter-group" role="group" aria-label={label}>
      <p>{label}</p>
      <div className="chip-row">
        {options.map((option) => (
          <button
            key={option.text}
            className={`chip ${value === option.value ? "active" : ""}`}
            aria-pressed={value === option.value}
            onClick={() => onChange(option.value)}
          >
            {option.text}
          </button>
        ))}
      </div>
    </div>
  );
}

/** Time / calories / difficulty filters (categories live in the always-visible chip row). */
export function FilterPanel({
  filters,
  onChange,
}: {
  filters: RecipeFilters;
  onChange: (filters: RecipeFilters) => void;
}) {
  return (
    <div className="filter-panel">
      <ChipGroup<number>
        label="Время приготовления"
        value={filters.maxTime}
        onChange={(maxTime) => onChange({ ...filters, maxTime })}
        options={[
          { value: null, text: "Любое" },
          ...TIME_OPTIONS.map((minutes) => ({ value: minutes, text: `до ${minutes} мин` })),
        ]}
      />
      <ChipGroup<number>
        label="Калории на порцию"
        value={filters.maxCalories}
        onChange={(maxCalories) => onChange({ ...filters, maxCalories })}
        options={[
          { value: null, text: "Любые" },
          ...CALORIE_OPTIONS.map((kcal) => ({ value: kcal, text: `до ${kcal} ккал` })),
        ]}
      />
      <ChipGroup<Difficulty>
        label="Сложность"
        value={filters.difficulty}
        onChange={(difficulty) => onChange({ ...filters, difficulty })}
        options={[
          { value: null, text: "Любая" },
          ...(Object.keys(DIFFICULTY_LABELS) as Difficulty[]).map((key) => ({
            value: key,
            text: DIFFICULTY_LABELS[key],
          })),
        ]}
      />
    </div>
  );
}
