import type { Recipe } from "../types/recipe";
import { RecipeCard } from "../components/RecipeCard";
import { useFavorites } from "../context/FavoritesContext";
import { useRecipes } from "../context/RecipesContext";

export function Favorites({ onRecipe, onBrowse }: { onRecipe: (id: string) => void; onBrowse: () => void }) {
  const { recipes } = useRecipes();
  const { ids } = useFavorites();
  // Keep the order in which the user saved them; ignore recipes deleted by the admin.
  const saved = ids.map((id) => recipes.find((recipe) => recipe.id === id)).filter((recipe): recipe is Recipe => recipe !== undefined);

  return (
    <div className="screen-content saved-screen">
      <header className="profile-header">
        <div>
          <p className="eyebrow">Ваша коллекция</p>
          <h1>Избранное</h1>
        </div>
      </header>
      <div className="saved-body">
        {saved.length ? (
          <div className="recipe-grid">
            {saved.map((recipe) => (
              <RecipeCard key={recipe.id} recipe={recipe} onOpen={() => onRecipe(recipe.id)} />
            ))}
          </div>
        ) : (
          <div className="empty-search">
            Здесь пока пусто. Нажмите на закладку на карточке рецепта, чтобы сохранить его.
            <button className="inline-action" onClick={onBrowse}>
              Перейти к рецептам
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
