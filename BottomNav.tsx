import { Icon, type IconName } from "./Icon";

export type Screen = "home" | "scan" | "recipe" | "saved" | "profile";
type NavScreen = Exclude<Screen, "recipe">;

const items: { id: NavScreen; label: string; icon: IconName }[] = [
  { id: "home", label: "Главная", icon: "home" },
  { id: "scan", label: "Сканер", icon: "scan" },
  { id: "saved", label: "Избранное", icon: "bookmark" },
  { id: "profile", label: "Профиль", icon: "user" },
];

export function BottomNav({ active, setScreen }: { active: NavScreen; setScreen: (screen: Screen) => void }) {
  return (
    <nav className="bottom-nav" aria-label="Основная навигация">
      <button className="nav-brand" onClick={() => setScreen("home")} aria-label="Eat Me Yummy — на главную">
        <span className="brand-mark">E</span>
        <span>
          <strong>Eat Me Yummy</strong>
          <small>Готовьте уверенно</small>
        </span>
      </button>
      <div className="nav-links">
        <p>Меню</p>
        {items.map((item) => (
          <button key={item.id} className={active === item.id ? "active" : ""} onClick={() => setScreen(item.id)}>
            <Icon name={item.icon} size={21} />
            <span>{item.label}</span>
            <Icon name="chevron-right" size={15} />
          </button>
        ))}
      </div>
      <div className="nav-tip">
        <Icon name="sparkles" size={18} />
        <strong>Умная кухня</strong>
        <span>Сфотографируйте блюдо и найдите похожий рецепт.</span>
        <button onClick={() => setScreen("scan")}>Открыть AI-сканер</button>
      </div>
    </nav>
  );
}
