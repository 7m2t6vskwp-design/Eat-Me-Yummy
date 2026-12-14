import { useMemo, useState } from "react";
import { Icon } from "../components/Icon";
import { RecipeCard, RecipeGridSkeleton } from "../components/RecipeCard";
import { FilterPanel } from "../components/FilterPanel";
import { useRecipes } from "../context/RecipesContext";
import { DEFAULT_CATEGORIES } from "../data/constants";
import { pluralize } from "../lib/format";
import { EMPTY_FILTERS, countActiveFilters, describeMatch, filterRecipes, uniqueCategories } from "../lib/search";
import type { RecipeFilters } from "../types/recipe";

export function Home({ onScan, onRecipe }: { onScan: () => void; onRecipe: (id: string) => void }) {
  const { recipes, status, reload } = useRecipes();
  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState<RecipeFilters>(EMPTY_FILTERS);
  const [panelOpen, setPanelOpen] = useState(false);

  const categories = useMemo(
    () => Array.from(new Set([...DEFAULT_CATEGORIES, ...uniqueCategories(recipes)])).filter((c) => recipes.some((r) => r.category === c)),
    [recipes],
  );
  const results = useMemo(() => filterRecipes(recipes, query, filters), [recipes, query, filters]);
  const isFiltering = query.trim() !== "" || countActiveFilters(filters) > 0;
  const panelFilters = countActiveFilters({ ...filters, category: null });

  const reset = () => {
    setQuery("");
    setFilters(EMPTY_FILTERS);
  };

  return (
    <div className="screen-content home-screen">
      <header className="home-header">
        <div>
          <p className="eyebrow">Доброе утро, Анна</p>
          <h1>
            Eat Me <span>Yummy.</span>
          </h1>
          <p className="slogan">Рецепты, которые получаются с первой попытки</p>
        </div>
        <button className="avatar" aria-label="Профиль" tabIndex={-1}>
          <span>А</span>
        </button>
      </header>

      <div className="search-row">
        <label className="search">
          <Icon name="search" size={20} />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Поиск рецептов и ингредиентов…"
            aria-label="Поиск рецептов"
          />
          {query && (
            <button type="button" className="search-clear" onClick={() => setQuery("")} aria-label="Очистить поиск">
              <Icon name="x" size={16} />
            </button>
          )}
        </label>
        <button
          className={`filter-toggle ${panelOpen || panelFilters ? "active" : ""}`}
          onClick={() => setPanelOpen((open) => !open)}
          aria-expanded={panelOpen}
          aria-label="Фильтры"
        >
          <Icon name="sliders" size={20} />
          {panelFilters > 0 && <b>{panelFilters}</b>}
        </button>
      </div>

      {panelOpen && <FilterPanel filters={filters} onChange={setFilters} />}

      <div className="chip-row category-row" role="group" aria-label="Категории">
        <button
          className={`chip ${filters.category === null ? "active" : ""}`}
          onClick={() => setFilters({ ...filters, category: null })}
        >
          Все
        </button>
        {categories.map((category) => (
          <button
            key={category}
            className={`chip ${filters.category === category ? "active" : ""}`}
            onClick={() => setFilters({ ...filters, category: filters.category === category ? null : category })}
          >
            {category}
          </button>
        ))}
      </div>

      <button className="scan-banner" onClick={onScan}>
        <span className="scan-art">
          <span className="scan-ring">
            <Icon name="camera" size={28} />
          </span>
          <span className="dot dot-one" />
          <span className="dot dot-two" />
        </span>
        <span className="scan-copy">
          <small>
            <Icon name="sparkles" size={13} /> На основе AI
          </small>
          <strong>
            Сканируйте еду
            <br />
            с помощью AI-камеры
          </strong>
          <em>Узнайте, что у вас на тарелке</em>
        </span>
        <span className="round-arrow">
          <Icon name="chevron-right" size={18} />
        </span>
      </button>

      <div className="section-heading">
        <div>
          <p>{isFiltering ? "Результаты поиска" : "Подобрано для вас"}</p>
          <h2>{isFiltering ? "Найденные рецепты" : "Популярные рецепты"}</h2>
        </div>
        {isFiltering ? (
          <button onClick={reset}>Сбросить</button>
        ) : (
          status === "ready" && (
            <span className="count-note">
              {recipes.length} {pluralize(recipes.length, ["рецепт", "рецепта", "рецептов"])}
            </span>
          )
        )}
      </div>

      {status === "loading" && <RecipeGridSkeleton />}
      {status === "error" && (
        <div className="empty-search">
          Не удалось загрузить рецепты.
          <button className="inline-action" onClick={() => void reload()}>
            Повторить
          </button>
        </div>
      )}
      {status === "ready" && (
        <>
          {isFiltering && results.length > 0 && (
            <p className="result-count" aria-live="polite">
              Найдено: {results.length}
            </p>
          )}
          <div className="recipe-grid">
            {results.length ? (
              results.map((recipe) => (
                <RecipeCard
                  key={recipe.id}
                  recipe={recipe}
                  matchNote={describeMatch(recipe, query)}
                  onOpen={() => onRecipe(recipe.id)}
                />
              ))
            ) : (
              <div className="empty-search" aria-live="polite">
                {recipes.length === 0
                  ? "Пока нет ни одного рецепта. Добавьте первый в админ-панели."
                  : "Ничего не найдено. Попробуйте другое название или ингредиент, либо смягчите фильтры."}
                {isFiltering && (
                  <button className="inline-action" onClick={reset}>
                    Сбросить поиск и фильтры
                  </button>
                )}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
