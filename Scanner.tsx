import { useMemo, useRef, useState } from "react";
import { Icon } from "../components/Icon";
import { NutritionRow } from "../components/NutritionRow";
import { RecipeImage } from "../components/RecipeImage";
import { useRecipes } from "../context/RecipesContext";
import { useToast } from "../context/ToastContext";
import { findSimilarRecipes } from "../lib/search";
import {
  ScannerError,
  getFoodScanner,
  prepareImage,
  type FoodScanResult,
  type PreparedImage,
} from "../services/ai/foodScanner";
import type { Recipe } from "../types/recipe";

const PLACEHOLDER =
  "https://images.unsplash.com/photo-1572357176061-7c96fd2af22f?auto=format&fit=crop&w=900&q=88";

type ScanState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "ready" }
  | { status: "analyzing" }
  | { status: "success"; result: FoodScanResult; similar: Recipe[] }
  | { status: "error"; message: string };

export function Scanner({ goBack, openRecipe }: { goBack: () => void; openRecipe: (id: string) => void }) {
  const { recipes } = useRecipes();
  const toast = useToast();
  const scanner = useMemo(getFoodScanner, []);
  const inputRef = useRef<HTMLInputElement>(null);
  const requestId = useRef(0);
  const [image, setImage] = useState<PreparedImage | null>(null);
  const [state, setState] = useState<ScanState>({ status: "idle" });

  const onFile = async (file: File | undefined) => {
    if (!file) return;
    const id = ++requestId.current;
    setState({ status: "loading" });
    try {
      const prepared = await prepareImage(file);
      if (id !== requestId.current) return;
      setImage(prepared);
      setState({ status: "ready" });
    } catch (error) {
      if (id !== requestId.current) return;
      const message = error instanceof ScannerError ? error.message : "Не удалось загрузить фото.";
      setState({ status: "error", message });
      toast.error(message);
    }
  };

  const analyze = async () => {
    if (!image) return;
    const id = ++requestId.current;
    setState({ status: "analyzing" });
    try {
      const result = await scanner.provider.analyze(image);
      if (id !== requestId.current) return;
      const similar = findSimilarRecipes(recipes, {
        dishName: result.dishName,
        ingredients: result.ingredients,
        nutrition: result.nutrition,
      });
      setState({ status: "success", result, similar });
    } catch (error) {
      if (id !== requestId.current) return;
      const message =
        error instanceof ScannerError ? error.message : "Не удалось проанализировать фото. Попробуйте ещё раз.";
      setState({ status: "error", message });
    }
  };

  const { status } = state;
  const busy = status === "analyzing" || status === "loading";
  const result = status === "success" ? state.result : null;
  const topRecipe = status === "success" ? state.similar[0] : undefined;

  return (
    <div className={`scanner-screen ${result ? "has-result" : ""}`}>
      <div className="scanner-image">
        <img src={image?.dataUrl ?? PLACEHOLDER} alt={image ? "Загруженное фото блюда" : "Пример блюда для сканирования"} />
        <div className="scanner-shade" />
        <div className="floating-header">
          <button className="glass-icon" onClick={goBack} aria-label="Назад">
            <Icon name="arrow-left" />
          </button>
          <div>
            <strong>AI-сканер еды</strong>
            <span>Загрузите фото блюда</span>
          </div>
          <button
            className="glass-icon"
            aria-label="Режим сканера"
            onClick={() => toast.info(scanner.isDemo ? "Работает демо-режим без реального AI." : "Подключён AI-анализ фото.")}
          >
            <Icon name="sparkles" />
          </button>
        </div>
        {scanner.notice && <p className="scan-notice">{scanner.notice}</p>}
        <div className="viewfinder">
          <i />
          <i />
          <i />
          <i />
        </div>
        {status === "analyzing" && <span className="analyzing-pill">Анализируем фото…</span>}
        {result && (
          <>
            <div className="nutrition-tag calories">
              <span>Калории</span>
              <strong>
                ~{result.nutrition.calories} <small>ккал</small>
              </strong>
            </div>
            <div className="nutrition-tag protein">
              <span>Белки</span>
              <strong>
                ~{result.nutrition.protein}
                <small>г</small>
              </strong>
            </div>
            <div className="nutrition-tag fat">
              <span>Жиры</span>
              <strong>
                ~{result.nutrition.fat}
                <small>г</small>
              </strong>
            </div>
            <div className="nutrition-tag carbs">
              <span>Углеводы</span>
              <strong>
                ~{result.nutrition.carbs}
                <small>г</small>
              </strong>
            </div>
          </>
        )}
        <span className="scan-line" />
      </div>

      <div className={`scanner-sheet ${result || status === "error" ? "expanded" : ""}`}>
        <div className="sheet-handle" />
        <div className="scanner-sheet-inner">
          {status === "idle" && (
            <StatusRow icon="image" title="Загрузите фото блюда" text="JPG, PNG или WebP · до 12 МБ" />
          )}
          {status === "loading" && <StatusRow icon="image" title="Загружаем фото…" text="Подождите секунду" spinner />}
          {status === "ready" && (
            <StatusRow icon="check" title="Фото готово к анализу" text={image?.fileName ?? "Нажмите «Анализировать»"} />
          )}
          {status === "analyzing" && (
            <StatusRow icon="sparkles" title="Анализируем блюдо…" text="Обычно это занимает несколько секунд" spinner />
          )}
          {status === "error" && <StatusRow icon="alert" title="Не получилось" text={state.message} tone="error" />}

          {result && (
            <>
              <StatusRow
                icon="check"
                title={`Возможно, это: ${result.dishName}`}
                text={`Уверенность: ~${Math.round(result.confidence * 100)}%${scanner.isDemo ? " · демо" : ""}`}
              />
              {result.description && <p className="scan-description">{result.description}</p>}
              {result.ingredients.length > 0 && (
                <div className="chip-row detected-chips" aria-label="Что видно на фото">
                  {result.ingredients.map((item) => (
                    <span className="chip static" key={item}>
                      {item}
                    </span>
                  ))}
                </div>
              )}
              <NutritionRow nutrition={result.nutrition} approximate />
              <p className="scan-disclaimer">
                <Icon name="alert" size={14} /> Результат является приблизительной оценкой и зависит от состава и
                размера порции.
              </p>
              <div className="similar-block">
                <h3>Похожие рецепты на сайте</h3>
                {status === "success" && state.similar.length > 0 ? (
                  <div className="history-list similar-list">
                    {state.similar.map((recipe) => (
                      <button key={recipe.id} onClick={() => openRecipe(recipe.id)}>
                        <span className="thumb">
                          <RecipeImage src={recipe.image} category={recipe.category} />
                        </span>
                        <span>
                          <strong>{recipe.title}</strong>
                          <small>
                            {recipe.cookingTime} мин · {recipe.category}
                          </small>
                        </span>
                        <em>{recipe.nutrition.calories} ккал</em>
                        <Icon name="chevron-right" size={17} />
                      </button>
                    ))}
                  </div>
                ) : (
                  <p className="scan-description">Похожих рецептов пока нет. Попробуйте загрузить другое фото.</p>
                )}
              </div>
            </>
          )}

          <div className="scanner-actions">
            <input
              ref={inputRef}
              type="file"
              accept="image/*"
              className="file-input"
              onChange={(event) => {
                void onFile(event.target.files?.[0]);
                event.target.value = "";
              }}
            />
            <button className="secondary-button" onClick={() => inputRef.current?.click()} disabled={busy}>
              <Icon name="image" size={20} /> {image ? "Другое фото" : "Загрузить фото"}
            </button>
            {result && topRecipe ? (
              <button className="primary-button" onClick={() => openRecipe(topRecipe.id)}>
                Открыть рецепт <Icon name="chevron-right" size={19} />
              </button>
            ) : (
              <button className="primary-button" onClick={() => void analyze()} disabled={!image || busy}>
                {status === "error" && image ? "Повторить" : "Анализировать"} <Icon name="chevron-right" size={19} />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function StatusRow({
  icon,
  title,
  text,
  tone,
  spinner,
}: {
  icon: "image" | "check" | "alert" | "sparkles";
  title: string;
  text: string;
  tone?: "error";
  spinner?: boolean;
}) {
  return (
    <div className={`detected-row ${tone === "error" ? "is-error" : ""}`} aria-live="polite">
      <div className="detected-icon">{spinner ? <span className="spinner" /> : <Icon name={icon} size={19} />}</div>
      <div>
        <strong>{title}</strong>
        <span>{text}</span>
      </div>
    </div>
  );
}
