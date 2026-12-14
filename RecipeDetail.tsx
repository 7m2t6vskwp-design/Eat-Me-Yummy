import { useEffect, useState } from "react";
import { Icon } from "../components/Icon";
import { NutritionRow } from "../components/NutritionRow";
import { RecipeImage } from "../components/RecipeImage";
import { useFavorites } from "../context/FavoritesContext";
import { useToast } from "../context/ToastContext";
import { DIFFICULTY_LABELS } from "../data/constants";
import { extractMinutes, formatAmount, formatTimer, pluralize } from "../lib/format";
import type { Recipe } from "../types/recipe";

export function RecipeDetail({ recipe, goBack }: { recipe: Recipe; goBack: () => void }) {
  const { isFavorite, toggle } = useFavorites();
  const toast = useToast();
  const [portions, setPortions] = useState(recipe.servings);
  const [timer, setTimer] = useState<{ step: number; left: number } | null>(null);

  useEffect(() => {
    setPortions(recipe.servings);
    setTimer(null);
  }, [recipe.id, recipe.servings]);

  const running = timer !== null && timer.left > 0;
  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(
      () => setTimer((current) => (current ? { ...current, left: Math.max(0, current.left - 1) } : null)),
      1000,
    );
    return () => window.clearInterval(id);
  }, [running]);

  const finished = timer !== null && timer.left === 0;
  useEffect(() => {
    if (finished) toast.info("Таймер завершён!");
  }, [finished, toast]);

  const saved = isFavorite(recipe.id);
  const factor = portions / recipe.servings;

  return (
    <div className="recipe-detail">
      <div className="detail-photo">
        <RecipeImage src={recipe.image} category={recipe.category} alt={recipe.title} />
        <div className="photo-gradient" />
        <button className="glass-icon back-button" onClick={goBack} aria-label="Назад">
          <Icon name="arrow-left" />
        </button>
        <button
          className={`glass-icon save-button ${saved ? "saved" : ""}`}
          aria-pressed={saved}
          onClick={() => {
            const added = toggle(recipe.id);
            toast.success(added ? "Добавлено в избранное" : "Удалено из избранного");
          }}
          aria-label={saved ? "Убрать из избранного" : "Добавить в избранное"}
        >
          <Icon name="bookmark" filled={saved} />
        </button>
        <div className="photo-caption">
          <span>{recipe.category}</span>
          <h1>{recipe.title}</h1>
        </div>
      </div>
      <div className="detail-body">
        <div className="recipe-intro">
          <p>{recipe.description}</p>
          <div className="quick-meta">
            <span>
              <Icon name="clock" size={16} /> {recipe.cookingTime} мин
            </span>
            <i />
            <span>
              {recipe.servings} {pluralize(recipe.servings, ["порция", "порции", "порций"])}
            </span>
            <i />
            <span>{DIFFICULTY_LABELS[recipe.difficulty]}</span>
          </div>
        </div>

        <NutritionRow nutrition={recipe.nutrition} />
        <p className="macro-note">Пищевая ценность на одну порцию</p>

        <div className="title-row">
          <div>
            <p>Что понадобится</p>
            <h2>Ингредиенты</h2>
          </div>
          <div className="counter">
            <button onClick={() => setPortions((p) => Math.max(1, p - 1))} aria-label="Меньше порций">
              <Icon name="minus" size={16} />
            </button>
            <span>
              <strong>{portions}</strong> {pluralize(portions, ["порция", "порции", "порций"])}
            </span>
            <button onClick={() => setPortions((p) => Math.min(20, p + 1))} aria-label="Больше порций">
              <Icon name="plus" size={16} />
            </button>
          </div>
        </div>
        <div className="ingredient-list">
          {recipe.ingredients.map((ingredient, index) => (
            <div key={`${ingredient.name}-${index}`}>
              <span>{ingredient.name}</span>
              <strong>{formatAmount(ingredient.amount, ingredient.unit, factor)}</strong>
            </div>
          ))}
        </div>

        <div className="steps-heading">
          <p>Следуйте инструкции</p>
          <h2>Готовим</h2>
        </div>
        <ol className="steps">
          {recipe.steps.map((step, index) => {
            const minutes = extractMinutes(step);
            const active = timer?.step === index;
            return (
              <li key={index}>
                <span>{String(index + 1).padStart(2, "0")}</span>
                <div>
                  <p className="step-text">{step}</p>
                  {minutes !== null && (
                    <button onClick={() => setTimer({ step: index, left: minutes * 60 })}>
                      <Icon name="clock" size={16} />{" "}
                      {active ? (timer.left > 0 ? formatTimer(timer.left) : "Готово!") : `Таймер ${minutes} мин`}
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}
