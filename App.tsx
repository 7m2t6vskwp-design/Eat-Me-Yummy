import { useState } from "react";
import { AdminApp } from "./admin/AdminApp";
import { BottomNav, type Screen } from "./components/BottomNav";
import { StatusBar } from "./components/StatusBar";
import { FavoritesProvider } from "./context/FavoritesContext";
import { RecipesProvider, useRecipes } from "./context/RecipesContext";
import { ToastProvider } from "./context/ToastContext";
import { useHashRoute } from "./hooks/useHashRoute";
import { Favorites } from "./pages/Favorites";
import { Home } from "./pages/Home";
import { Profile } from "./pages/Profile";
import { RecipeDetail } from "./pages/RecipeDetail";
import { Scanner } from "./pages/Scanner";

type NavScreen = Exclude<Screen, "recipe">;

function PublicApp() {
  const { getById, status } = useRecipes();
  const [screen, setScreen] = useState<Screen>("home");
  const [origin, setOrigin] = useState<NavScreen>("home");
  const [recipeId, setRecipeId] = useState<string | null>(null);

  const openRecipe = (id: string, from: NavScreen) => {
    setRecipeId(id);
    setOrigin(from);
    setScreen("recipe");
  };
  const recipe = getById(recipeId);
  const activeNav: NavScreen = screen === "recipe" ? origin : screen;

  return (
    <main className="app-stage">
      <div className={`phone-shell ${screen === "scan" ? "scanner-active" : ""}`}>
        <StatusBar />
        <div className="screen-viewport">
          {screen === "home" && (
            <Home onScan={() => setScreen("scan")} onRecipe={(id) => openRecipe(id, "home")} />
          )}
          {screen === "scan" && (
            <Scanner goBack={() => setScreen("home")} openRecipe={(id) => openRecipe(id, "scan")} />
          )}
          {screen === "saved" && (
            <Favorites onRecipe={(id) => openRecipe(id, "saved")} onBrowse={() => setScreen("home")} />
          )}
          {screen === "recipe" &&
            (recipe ? (
              <RecipeDetail recipe={recipe} goBack={() => setScreen(origin)} />
            ) : (
              <div className="screen-content">
                <div className="empty-search">
                  {status === "loading" ? "Загрузка…" : "Этот рецепт больше недоступен."}
                  <button className="inline-action" onClick={() => setScreen(origin)}>
                    Назад
                  </button>
                </div>
              </div>
            ))}
          {screen === "profile" && <Profile />}
        </div>
        <BottomNav active={activeNav} setScreen={setScreen} />
      </div>
    </main>
  );
}

function Router() {
  const { path, navigate, leaveAdmin } = useHashRoute();
  if (path.startsWith("/admin")) return <AdminApp path={path} navigate={navigate} leaveAdmin={leaveAdmin} />;
  return <PublicApp />;
}

export default function App() {
  return (
    <ToastProvider>
      <RecipesProvider>
        <FavoritesProvider>
          <Router />
        </FavoritesProvider>
      </RecipesProvider>
    </ToastProvider>
  );
}
