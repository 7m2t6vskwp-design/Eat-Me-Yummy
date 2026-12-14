import { useState } from "react";
import { ConfirmDialog } from "../components/ConfirmDialog";
import { Icon } from "../components/Icon";
import { RecipeImage } from "../components/RecipeImage";
import { useRecipes } from "../context/RecipesContext";
import { useToast } from "../context/ToastContext";
import { formatDate } from "../lib/format";
import { uniqueCategories } from "../lib/search";

export function AdminDashboard({ navigate }: { navigate: (path: string) => void }) {
  const { recipes, status, resetRecipes } = useRecipes();
  const toast = useToast();
  const [confirmReset, setConfirmReset] = useState(false);
  const latest = [...recipes].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 5);

  const reset = async () => {
    try {
      await resetRecipes();
      toast.success("Демо-рецепты восстановлены");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Не удалось восстановить данные.");
    }
    setConfirmReset(false);
  };

  return (
    <>
      <header className="admin-header">
        <div>
          <p className="eyebrow">Eat Me Yummy</p>
          <h1>Панель управления</h1>
        </div>
        <button className="primary-button" onClick={() => navigate("/admin/recipes/new")}>
          <Icon name="plus" size={18} /> Добавить рецепт
        </button>
      </header>

      <div className="stat-grid">
        <div className="stat-card">
          <span>Всего рецептов</span>
          <strong>{status === "ready" ? recipes.length : "—"}</strong>
        </div>
        <div className="stat-card">
          <span>Категорий</span>
          <strong>{status === "ready" ? uniqueCategories(recipes).length : "—"}</strong>
        </div>
      </div>

      <section className="admin-card">
        <div className="admin-card-head">
          <h2>Последние добавленные</h2>
          <button className="text-button" onClick={() => navigate("/admin/recipes")}>
            Все рецепты
          </button>
        </div>
        {latest.length ? (
          <div className="history-list admin-latest">
            {latest.map((recipe) => (
              <button key={recipe.id} onClick={() => navigate(`/admin/recipes/edit/${recipe.id}`)}>
                <span className="thumb">
                  <RecipeImage src={recipe.image} category={recipe.category} />
                </span>
                <span>
                  <strong>{recipe.title}</strong>
                  <small>
                    {recipe.category} · {formatDate(recipe.createdAt)}
                  </small>
                </span>
                <Icon name="pencil" size={16} />
              </button>
            ))}
          </div>
        ) : (
          <p className="admin-empty">Рецептов пока нет.</p>
        )}
      </section>

      <section className="admin-card data-card">
        <div>
          <h2>Данные</h2>
          <p>Рецепты хранятся в localStorage этого браузера. Можно вернуть исходный демо-набор.</p>
        </div>
        <button className="secondary-button" onClick={() => setConfirmReset(true)}>
          Восстановить демо-данные
        </button>
      </section>

      {confirmReset && (
        <ConfirmDialog
          title="Восстановить демо-данные?"
          message="Все добавленные и изменённые рецепты будут заменены исходным набором."
          confirmLabel="Восстановить"
          onConfirm={() => void reset()}
          onCancel={() => setConfirmReset(false)}
        />
      )}
    </>
  );
}
