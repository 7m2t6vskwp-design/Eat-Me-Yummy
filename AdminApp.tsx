import { Icon, type IconName } from "../components/Icon";
import { useRecipes } from "../context/RecipesContext";
import { AdminDashboard } from "./AdminDashboard";
import { AdminRecipeList } from "./AdminRecipeList";
import { RecipeForm } from "./RecipeForm";

interface Props {
  path: string;
  navigate: (path: string) => void;
  leaveAdmin: () => void;
}

const links: { to: string; label: string; icon: IconName; match: (path: string) => boolean }[] = [
  { to: "/admin", label: "Обзор", icon: "layout", match: (p) => /^\/admin\/?$/.test(p) },
  { to: "/admin/recipes", label: "Рецепты", icon: "book", match: (p) => p === "/admin/recipes" || p.includes("/edit/") },
  { to: "/admin/recipes/new", label: "Добавить", icon: "plus", match: (p) => p === "/admin/recipes/new" },
];

export function AdminApp({ path, navigate, leaveAdmin }: Props) {
  const { getById, status } = useRecipes();
  const editMatch = path.match(/^\/admin\/recipes\/edit\/(.+)$/);

  let content;
  if (path === "/admin/recipes/new") {
    content = (
      <>
        <PageHeader eyebrow="Новый рецепт" title="Добавление рецепта" />
        <RecipeForm onDone={() => navigate("/admin/recipes")} />
      </>
    );
  } else if (editMatch) {
    const recipe = getById(decodeURIComponent(editMatch[1]));
    content = recipe ? (
      <>
        <PageHeader eyebrow="Редактирование" title={recipe.title} />
        {/* key resets the form when another recipe is opened */}
        <RecipeForm key={recipe.id} recipe={recipe} onDone={() => navigate("/admin/recipes")} />
      </>
    ) : (
      <section className="admin-card">
        <p className="admin-empty">{status === "loading" ? "Загрузка…" : "Рецепт не найден. Возможно, он был удалён."}</p>
        <button className="secondary-button" onClick={() => navigate("/admin/recipes")}>
          К списку рецептов
        </button>
      </section>
    );
  } else if (path === "/admin/recipes") {
    content = <AdminRecipeList navigate={navigate} />;
  } else {
    content = <AdminDashboard navigate={navigate} />;
  }

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <div className="admin-brand">
          <span className="brand-mark">E</span>
          <span>
            <strong>Eat Me Yummy</strong>
            <small>Админ-панель</small>
          </span>
        </div>
        <nav aria-label="Навигация админ-панели">
          {links.map((link) => (
            <button key={link.to} className={link.match(path) ? "active" : ""} onClick={() => navigate(link.to)}>
              <Icon name={link.icon} size={19} />
              <span>{link.label}</span>
            </button>
          ))}
        </nav>
        <button className="back-to-site" onClick={leaveAdmin}>
          <Icon name="arrow-left" size={18} />
          <span>На сайт</span>
        </button>
      </aside>
      <main className="admin-main">{content}</main>
    </div>
  );
}

function PageHeader({ eyebrow, title }: { eyebrow: string; title: string }) {
  return (
    <header className="admin-header">
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h1>{title}</h1>
      </div>
    </header>
  );
}
