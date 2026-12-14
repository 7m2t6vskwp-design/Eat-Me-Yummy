import { DIFFICULTY_LABELS } from "../data/constants";
import { useFavorites } from "../context/FavoritesContext";
import { useToast } from "../context/ToastContext";
import type { Recipe } from "../types/recipe";
import { Icon } from "./Icon";
import { RecipeImage } from "./RecipeImage";

export function RecipeCard({
  recipe,
  matchNote,
  onOpen,
}: {
  recipe: Recipe;
  matchNote?: string | null;
  onOpen: () => void;
}) {
  const { isFavorite, toggle } = useFavorites();
  const toast = useToast();
  const saved = isFavorite(recipe.id);

  return (
    <article className="recipe-card">
      <button className="recipe-open" onClick={onOpen}>
        <span className="recipe-image">
          <RecipeImage src={recipe.image} category={recipe.category} />
          <span className="time-pill">
            <Icon name="clock" size={13} /> {recipe.cookingTime} мин
          </span>
        </span>
        <span className="card-title">{recipe.title}</span>
        <span className="card-meta">
          {recipe.nutrition.calories} ккал <i>•</i> {DIFFICULTY_LABELS[recipe.difficulty]}
        </span>
        {matchNote && <span className="card-match">{matchNote}</span>}
      </button>
      <button
        className={`card-save ${saved ? "saved" : ""}`}
        aria-pressed={saved}
        aria-label={saved ? "Убрать из избранного" : "Добавить в избранное"}
        onClick={() => {
          const added = toggle(recipe.id);
          toast.success(added ? "Добавлено в избранное" : "Удалено из избранного");
        }}
      >
        <Icon name="bookmark" size={16} filled={saved} />
      </button>
    </article>
  );
}

export function RecipeGridSkeleton() {
  return (
    <div className="recipe-grid" aria-busy="true" aria-label="Загрузка рецептов">
      {Array.from({ length: 4 }, (_, index) => (
        <div className="recipe-card skeleton" key={index}>
          <span className="recipe-image" />
          <span className="skeleton-line" />
          <span className="skeleton-line short" />
        </div>
      ))}
    </div>
  );
}
