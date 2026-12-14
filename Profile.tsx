import { useState } from "react";
import { Icon } from "../components/Icon";

const images = {
  pasta: "https://images.unsplash.com/photo-1515003197210-e0cd71810b5f?auto=format&fit=crop&w=300&q=80",
  salad: "https://images.unsplash.com/photo-1572357176061-7c96fd2af22f?auto=format&fit=crop&w=300&q=80",
  veggie: "https://images.unsplash.com/photo-1556040220-4096d522378d?auto=format&fit=crop&w=300&q=80",
};

const logItems = [
  { name: "Зелёная боул-чаша", time: "Сегодня, 12:40", calories: 418, image: images.salad },
  { name: "Овсянка с ягодами", time: "Сегодня, 08:15", calories: 326, image: images.veggie },
  { name: "Паста с курицей", time: "Вчера, 19:20", calories: 520, image: images.pasta },
];

export function Profile() {
  const [period, setPeriod] = useState<"День" | "Неделя">("День");
  const factor = period === "День" ? 1 : 5.8;
  const calories = Math.round(1284 * factor);
  const target = period === "День" ? 2000 : 14000;
  return (
    <div className="screen-content profile-screen">
      <header className="profile-header">
        <div>
          <p className="eyebrow">Дневник питания</p>
          <h1>Ваш баланс</h1>
        </div>
        <button className="avatar" tabIndex={-1}>
          <span>А</span>
        </button>
      </header>
      <div className="period-toggle">
        {(["День", "Неделя"] as const).map((item) => (
          <button key={item} className={period === item ? "active" : ""} onClick={() => setPeriod(item)}>
            {item}
          </button>
        ))}
      </div>
      <section className="summary-card">
        <div className="summary-top">
          <div>
            <span>{period === "День" ? "Сегодня" : "Эта неделя"}</span>
            <strong>{calories.toLocaleString("ru-RU")}</strong>
            <p>из {target.toLocaleString("ru-RU")} ккал</p>
          </div>
          <div
            className="calorie-ring"
            style={{ "--progress": `${Math.min(100, (calories / target) * 100)}%` } as React.CSSProperties}
          >
            <span>{Math.round((calories / target) * 100)}%</span>
          </div>
        </div>
        <div className="daily-bar">
          <i style={{ width: `${Math.min(100, (calories / target) * 100)}%` }} />
        </div>
        <div className="macro-progress">
          {[
            ["Белки", Math.round(72 * factor), Math.round(110 * factor)],
            ["Жиры", Math.round(48 * factor), Math.round(70 * factor)],
            ["Углеводы", Math.round(138 * factor), Math.round(240 * factor)],
          ].map(([name, value, max]) => (
            <div key={name}>
              <div>
                <span>{name}</span>
                <strong>
                  {value} <small>/ {max} г</small>
                </strong>
              </div>
              <p>
                <i style={{ width: `${Math.min(100, (Number(value) / Number(max)) * 100)}%` }} />
              </p>
            </div>
          ))}
        </div>
      </section>
      <div className="section-heading history-heading">
        <div>
          <p>Недавняя активность</p>
          <h2>История питания</h2>
        </div>
      </div>
      <div className="history-list">
        {logItems.map((item) => (
          <button key={item.name}>
            <img src={item.image} alt="" />
            <span>
              <strong>{item.name}</strong>
              <small>{item.time}</small>
            </span>
            <em>{item.calories} ккал</em>
            <Icon name="chevron-right" size={17} />
          </button>
        ))}
      </div>
      <section className="insight">
        <span>
          <Icon name="sparkles" size={20} />
        </span>
        <div>
          <strong>Маленькая победа</strong>
          <p>Вы получаете на 18% больше белка, чем на прошлой неделе. Так держать!</p>
        </div>
      </section>
      <a className="admin-entry" href="#/admin">
        <Icon name="layout" size={18} />
        <span>
          <strong>Админ-панель</strong>
          <small>Управление рецептами сайта</small>
        </span>
        <Icon name="chevron-right" size={16} />
      </a>
    </div>
  );
}
