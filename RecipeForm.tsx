import { useEffect, useRef, useState } from "react";
import { Icon } from "../components/Icon";
import { RecipeImage } from "../components/RecipeImage";
import { useRecipes } from "../context/RecipesContext";
import { useToast } from "../context/ToastContext";
import { DEFAULT_CATEGORIES, DIFFICULTY_LABELS, UNITS } from "../data/constants";
import { prepareImage } from "../services/ai/imageUtils";
import { uniqueCategories } from "../lib/search";
import type { Difficulty, Recipe } from "../types/recipe";
import {
  draftToInput,
  emptyDraft,
  emptyIngredient,
  emptyStep,
  recipeToDraft,
  type DraftErrors,
  type RecipeDraft,
} from "./recipeDraft";

export function RecipeForm({ recipe, onDone }: { recipe?: Recipe; onDone: () => void }) {
  const { recipes, createRecipe, updateRecipe } = useRecipes();
  const toast = useToast();
  const [draft, setDraft] = useState<RecipeDraft>(() => (recipe ? recipeToDraft(recipe) : emptyDraft()));
  const [errors, setErrors] = useState<DraftErrors>({});
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  // After a failed submit, keep the messages in sync while the admin fixes the fields.
  useEffect(() => {
    setErrors((current) => (Object.keys(current).length ? draftToInput(draft).errors : current));
  }, [draft]);

  const categories = Array.from(new Set([...DEFAULT_CATEGORIES, ...uniqueCategories(recipes)]));
  const set = <K extends keyof RecipeDraft>(key: K, value: RecipeDraft[K]) => setDraft((d) => ({ ...d, [key]: value }));

  const onPhoto = async (file: File | undefined) => {
    if (!file) return;
    setUploading(true);
    try {
      const prepared = await prepareImage(file, 900, 0.8);
      set("image", prepared.dataUrl);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Не удалось загрузить фото.");
    } finally {
      setUploading(false);
    }
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    const { input, errors: found } = draftToInput(draft);
    setErrors(found);
    if (!input) {
      toast.error("Проверьте поля формы — некоторые заполнены неверно.");
      return;
    }
    setSaving(true);
    try {
      if (recipe) {
        await updateRecipe(recipe.id, input);
        toast.success("Рецепт успешно обновлён");
      } else {
        await createRecipe(input);
        toast.success("Рецепт успешно добавлен");
      }
      onDone();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Не удалось сохранить рецепт.");
      setSaving(false);
    }
  };

  const err = (key: keyof DraftErrors) => (errors[key] ? <p className="field-error">{errors[key]}</p> : null);

  return (
    <form className="admin-form" onSubmit={submit} noValidate>
      <section className="admin-card">
        <h2>Основное</h2>
        <label className="field">
          <span>Название</span>
          <input value={draft.title} onChange={(e) => set("title", e.target.value)} placeholder="Например, Паста с курицей" />
          {err("title")}
        </label>
        <div className="field-grid">
          <label className="field">
            <span>Категория</span>
            <input
              list="category-options"
              value={draft.category}
              onChange={(e) => set("category", e.target.value)}
              placeholder="Выберите или введите новую"
            />
            <datalist id="category-options">
              {categories.map((category) => (
                <option key={category} value={category} />
              ))}
            </datalist>
            {err("category")}
          </label>
          <label className="field">
            <span>Сложность</span>
            <select value={draft.difficulty} onChange={(e) => set("difficulty", e.target.value as Difficulty)}>
              {(Object.keys(DIFFICULTY_LABELS) as Difficulty[]).map((key) => (
                <option key={key} value={key}>
                  {DIFFICULTY_LABELS[key]}
                </option>
              ))}
            </select>
          </label>
        </div>
        <label className="field">
          <span>Краткое описание</span>
          <textarea rows={3} value={draft.description} onChange={(e) => set("description", e.target.value)} />
        </label>
        <div className="field-grid">
          <label className="field">
            <span>Время приготовления, мин</span>
            <input inputMode="numeric" value={draft.cookingTime} onChange={(e) => set("cookingTime", e.target.value)} />
            {err("cookingTime")}
          </label>
          <label className="field">
            <span>Количество порций</span>
            <input inputMode="numeric" value={draft.servings} onChange={(e) => set("servings", e.target.value)} />
            {err("servings")}
          </label>
        </div>
      </section>

      <section className="admin-card">
        <h2>Фото</h2>
        <div className="photo-field">
          <div className="photo-preview">
            <RecipeImage src={draft.image} category={draft.category} alt="Предпросмотр фото" />
          </div>
          <div className="photo-controls">
            <label className="field">
              <span>Ссылка на изображение</span>
              <input
                value={draft.image.startsWith("data:") ? "" : draft.image}
                onChange={(e) => set("image", e.target.value)}
                placeholder="https://…"
              />
            </label>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="file-input"
              onChange={(e) => {
                void onPhoto(e.target.files?.[0]);
                e.target.value = "";
              }}
            />
            <div className="photo-actions">
              <button type="button" className="secondary-button" onClick={() => fileRef.current?.click()} disabled={uploading}>
                <Icon name="upload" size={18} /> {uploading ? "Загружаем…" : "Загрузить файл"}
              </button>
              {draft.image && (
                <button type="button" className="text-button" onClick={() => set("image", "")}>
                  Убрать фото
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="admin-card">
        <h2>Ингредиенты</h2>
        <div className="row-list">
          {draft.ingredients.map((item, index) => (
            <div className="ingredient-row" key={item.key}>
              <input
                aria-label={`Ингредиент ${index + 1}`}
                placeholder="Название"
                value={item.name}
                onChange={(e) =>
                  set("ingredients", draft.ingredients.map((x) => (x.key === item.key ? { ...x, name: e.target.value } : x)))
                }
              />
              <input
                aria-label="Количество"
                placeholder="Кол-во"
                inputMode="decimal"
                value={item.amount}
                onChange={(e) =>
                  set("ingredients", draft.ingredients.map((x) => (x.key === item.key ? { ...x, amount: e.target.value } : x)))
                }
              />
              <input
                aria-label="Единица измерения"
                list="unit-options"
                placeholder="Ед."
                value={item.unit}
                onChange={(e) =>
                  set("ingredients", draft.ingredients.map((x) => (x.key === item.key ? { ...x, unit: e.target.value } : x)))
                }
              />
              <button
                type="button"
                className="icon-button"
                aria-label={`Удалить ингредиент ${index + 1}`}
                onClick={() => set("ingredients", draft.ingredients.filter((x) => x.key !== item.key))}
              >
                <Icon name="trash" size={17} />
              </button>
            </div>
          ))}
        </div>
        <datalist id="unit-options">
          {UNITS.map((unit) => (
            <option key={unit} value={unit} />
          ))}
        </datalist>
        {err("ingredients")}
        <button type="button" className="secondary-button add-row" onClick={() => set("ingredients", [...draft.ingredients, emptyIngredient()])}>
          <Icon name="plus" size={17} /> Добавить ингредиент
        </button>
      </section>

      <section className="admin-card">
        <h2>Шаги приготовления</h2>
        <div className="row-list">
          {draft.steps.map((step, index) => (
            <div className="step-row" key={step.key}>
              <span className="step-index">{index + 1}</span>
              <textarea
                aria-label={`Шаг ${index + 1}`}
                rows={2}
                placeholder="Опишите шаг. Фраза вида «10 минут» добавит таймер."
                value={step.text}
                onChange={(e) => set("steps", draft.steps.map((x) => (x.key === step.key ? { ...x, text: e.target.value } : x)))}
              />
              <button
                type="button"
                className="icon-button"
                aria-label={`Удалить шаг ${index + 1}`}
                onClick={() => set("steps", draft.steps.filter((x) => x.key !== step.key))}
              >
                <Icon name="trash" size={17} />
              </button>
            </div>
          ))}
        </div>
        {err("steps")}
        <button type="button" className="secondary-button add-row" onClick={() => set("steps", [...draft.steps, emptyStep()])}>
          <Icon name="plus" size={17} /> Добавить шаг
        </button>
      </section>

      <section className="admin-card">
        <h2>КБЖУ на порцию</h2>
        <div className="field-grid four">
          <label className="field">
            <span>🔥 Калории, ккал</span>
            <input inputMode="decimal" value={draft.calories} onChange={(e) => set("calories", e.target.value)} />
          </label>
          <label className="field">
            <span>🥩 Белки, г</span>
            <input inputMode="decimal" value={draft.protein} onChange={(e) => set("protein", e.target.value)} />
          </label>
          <label className="field">
            <span>🧈 Жиры, г</span>
            <input inputMode="decimal" value={draft.fat} onChange={(e) => set("fat", e.target.value)} />
          </label>
          <label className="field">
            <span>🍞 Углеводы, г</span>
            <input inputMode="decimal" value={draft.carbs} onChange={(e) => set("carbs", e.target.value)} />
          </label>
        </div>
        {err("nutrition")}
      </section>

      <div className="form-actions">
        <button type="button" className="secondary-button" onClick={onDone} disabled={saving}>
          Отмена
        </button>
        <button type="submit" className="primary-button" disabled={saving || uploading}>
          {saving ? "Сохраняем…" : recipe ? "Сохранить изменения" : "Добавить рецепт"}
        </button>
      </div>
    </form>
  );
}
