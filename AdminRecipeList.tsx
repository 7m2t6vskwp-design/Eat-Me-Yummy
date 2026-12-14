import { useState } from "react";
import { ConfirmDialog } from "../components/ConfirmDialog";
import { Icon } from "../components/Icon";
import { RecipeImage } from "../components/RecipeImage";
import { useRecipes } from "../context/RecipesContext";
import { useToast } from "../context/ToastContext";
import { matchesQuery } from "../lib/search";
import type { Recipe } from "../types/recipe";

export function AdminRecipeList({ navigate }: { navigate: (path: string) => void }) {
  const { recipes, status, deleteRecipe } = useRecipes();
  const toast = useToast();
  const [query, setQuery] = useState("");
  const [target, setTarget] = useState<Recipe | null>(null);
  const [deleting, setDeleting] = useState(false);

  const visible = recipes.filter((recipe) => matchesQuery(recipe, query));

  const confirmDelete = async () => {
    if (!target) return;
    setDeleting(true);
    try {
      await deleteRecipe(target.id);
      toast.success(`Рецепт «${target.title}» удалён`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Не удалось удалить рецепт.");
    } finally {
      setDeleting(false);
      setTarget(null);
    }
  };

  return (
    <>
      <header className="admin-header">
        <div>
          <p className="eyebrow">Управление</p>
          <h1>Рецепты</h1>
        </div>
        <button className="primary-button" onClick={() => navigate("/admin/recipes/new")}>
          <Icon name="plus" size={18} /> Добавить рецепт
        </button>
      </header>

      <label className="search admin-search">
        <Icon name="search" size={20} />
        <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Найти рецепт…" aria-label="Поиск по рецептам" />
      </label>

      <section className="admin-card list-card">
        {status === "loading" && <p className="admin-empty">Загрузка…</p>}
        {status === "error" && <p className="admin-empty">Не удалось загрузить рецепты.</p>}
        {status === "ready" && visible.length === 0 && (
          <p className="admin-empty">{recipes.length ? "Ничего не найдено." : "Рецептов пока нет. Добавьте первый."}</p>
        )}
        {visible.map((recipe) => (
          <div className="admin-row" key={recipe.id}>
            <span className="thumb">
              <RecipeImage src={recipe.image} category={recipe.category} />
            </span>
            <div className="admin-row-main">
              <strong>{recipe.title}</strong>
              <small>
                {recipe.category} · {recipe.cookingTime} мин · {recipe.nutrition.calories} ккал
              </small>
            </div>
            <div className="admin-row-actions">
              <button className="icon-button" aria-label={`Редактировать «${recipe.title}»`} onClick={() => navigate(`/admin/recipes/edit/${recipe.id}`)}>
                <Icon name="pencil" size={17} />
              </button>
              <button className="icon-button danger" aria-label={`Удалить «${recipe.title}»`} onClick={() => setTarget(recipe)}>
                <Icon name="trash" size={17} />
              </button>
            </div>
          </div>
        ))}
      </section>

      {target && (
        <ConfirmDialog
          title="Удалить рецепт?"
          message={`Рецепт «${target.title}» будет удалён с сайта без возможности восстановления.`}
          confirmLabel="Удалить"
          busy={deleting}
          onConfirm={() => void confirmDelete()}
          onCancel={() => setTarget(null)}
        />
      )}
    </>
  );
}
