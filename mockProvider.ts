import type { FoodScannerProvider, FoodScanResult, PreparedImage } from "./types";

type MockDish = Omit<FoodScanResult, "provider" | "confidence"> & { keywords: string[] };

const dishes: MockDish[] = [
  {
    dishName: "Паста карбонара",
    description: "Спагетти с яичным соусом, беконом и сыром.",
    ingredients: ["Спагетти", "Бекон", "Яйцо", "Сыр", "Чёрный перец"],
    nutrition: { calories: 520, protein: 22, fat: 25, carbs: 60 },
    keywords: ["pasta", "паст", "spag", "carbonara", "карбонар", "макарон"],
  },
  {
    dishName: "Салат с овощами и авокадо",
    description: "Свежий салат из зелени, овощей и авокадо.",
    ingredients: ["Шпинат", "Огурец", "Авокадо", "Нут", "Лимонный сок"],
    nutrition: { calories: 410, protein: 14, fat: 19, carbs: 46 },
    keywords: ["salad", "салат", "bowl", "боул", "green"],
  },
  {
    dishName: "Запечённый лосось с овощами",
    description: "Филе лосося с картофелем и спаржей.",
    ingredients: ["Лосось", "Картофель", "Спаржа", "Йогурт", "Укроп"],
    nutrition: { calories: 560, protein: 32, fat: 21, carbs: 58 },
    keywords: ["salmon", "лосос", "fish", "рыб"],
  },
  {
    dishName: "Куриный суп с лапшой",
    description: "Прозрачный бульон с курицей, овощами и лапшой.",
    ingredients: ["Курица", "Морковь", "Лук", "Картофель", "Вермишель"],
    nutrition: { calories: 240, protein: 22, fat: 6, carbs: 25 },
    keywords: ["soup", "суп", "broth", "бульон"],
  },
  {
    dishName: "Омлет со шпинатом",
    description: "Омлет из яиц со шпинатом и сыром.",
    ingredients: ["Яйца", "Шпинат", "Сыр", "Молоко"],
    nutrition: { calories: 290, protein: 21, fat: 22, carbs: 3 },
    keywords: ["omelet", "omelette", "омлет", "egg", "яичн", "яйц"],
  },
  {
    dishName: "Сырники",
    description: "Жареные творожные лепёшки.",
    ingredients: ["Творог", "Яйцо", "Мука", "Сахар"],
    nutrition: { calories: 360, protein: 24, fat: 12, carbs: 36 },
    keywords: ["syrnik", "сырник", "pancake", "панкейк", "оладь", "блин"],
  },
  {
    dishName: "Овсяная каша с ягодами",
    description: "Каша из овсяных хлопьев с ягодами и орехами.",
    ingredients: ["Овсяные хлопья", "Молоко", "Ягоды", "Орехи"],
    nutrition: { calories: 326, protein: 11, fat: 9, carbs: 50 },
    keywords: ["oat", "овсян", "porridge", "каша", "berry", "ягод"],
  },
  {
    dishName: "Курица с рисом и брокколи",
    description: "Куриное мясо в глазури с отварным рисом и брокколи.",
    ingredients: ["Курица", "Рис", "Брокколи", "Соевый соус"],
    nutrition: { calories: 520, protein: 38, fat: 12, carbs: 62 },
    keywords: ["chicken", "кури", "teriyaki", "терияк", "rice", "рис"],
  },
];

function hash(text: string): number {
  let h = 0;
  for (let index = 0; index < text.length; index++) h = (h * 31 + text.charCodeAt(index)) >>> 0;
  return h;
}

/**
 * Demo provider: it does NOT look at the picture. It picks a dish from the file name
 * (e.g. "pasta.jpg") or falls back to a stable pseudo-random choice, so the flow can be
 * shown without any API key.
 */
export const mockProvider: FoodScannerProvider = {
  id: "mock",
  async analyze(image: PreparedImage) {
    await new Promise((resolve) => setTimeout(resolve, 1600));
    const name = image.fileName.toLowerCase();
    const byName = dishes.find((dish) => dish.keywords.some((keyword) => name.includes(keyword)));
    const dish = byName ?? dishes[hash(`${image.fileName}${image.fileSize}`) % dishes.length];
    const { keywords: _keywords, ...rest } = dish;
    return { ...rest, confidence: byName ? 0.78 : 0.55, provider: "mock" };
  },
};
