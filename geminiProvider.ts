import { ScannerError, type FoodScannerProvider, type FoodScanResult, type PreparedImage } from "./types";

const PROMPT = `Ты — помощник по питанию. Посмотри на фотографию и определи блюдо.
Ответь ТОЛЬКО JSON-объектом на русском языке без пояснений и markdown, строго такой формы:
{
  "isFood": true,
  "dishName": "название блюда",
  "description": "одно короткое предложение о том, что изображено",
  "ingredients": ["видимые ингредиенты"],
  "calories": 0,
  "protein": 0,
  "fat": 0,
  "carbs": 0,
  "confidence": 0.0
}
calories — ккал, protein/fat/carbs — граммы, оценка для ВСЕЙ видимой порции.
confidence — от 0 до 1, твоя уверенность в названии блюда.
Если на фото нет еды, верни {"isFood": false}.`;

interface GeminiConfig {
  apiKey: string;
  model: string;
}

function num(value: unknown): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed >= 0 ? Math.round(parsed) : 0;
}

function parseJson(text: string): Record<string, unknown> {
  const cleaned = text.replace(/```json|```/g, "").trim();
  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  if (start === -1 || end === -1) throw new Error("no json");
  return JSON.parse(cleaned.slice(start, end + 1));
}

export function createGeminiProvider({ apiKey, model }: GeminiConfig): FoodScannerProvider {
  return {
    id: "gemini",
    async analyze(image: PreparedImage): Promise<FoodScanResult> {
      let response: Response;
      try {
        response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
          method: "POST",
          headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
          body: JSON.stringify({
            contents: [
              {
                role: "user",
                parts: [{ text: PROMPT }, { inline_data: { mime_type: image.mimeType, data: image.base64 } }],
              },
            ],
            generationConfig: { temperature: 0.2, responseMimeType: "application/json" },
          }),
        });
      } catch {
        throw new ScannerError("network", "Не удалось связаться с AI-сервисом. Проверьте подключение к интернету.");
      }

      if (response.status === 429) {
        throw new ScannerError("quota", "Достигнут лимит бесплатных запросов. Попробуйте через минуту.");
      }
      if (response.status === 400 || response.status === 401 || response.status === 403) {
        throw new ScannerError("invalid_key", "AI-сервис отклонил запрос. Проверьте API-ключ и название модели в .env.");
      }
      if (!response.ok) {
        throw new ScannerError("network", "AI-сервис временно недоступен. Попробуйте позже.");
      }

      try {
        const data = await response.json();
        const parts: { text?: string }[] = data?.candidates?.[0]?.content?.parts ?? [];
        const text = parts.map((part) => part.text ?? "").join("");
        const json = parseJson(text);
        if (json.isFood === false) {
          throw new ScannerError("not_food", "На фото не удалось найти блюдо. Попробуйте другое изображение.");
        }
        const dishName = String(json.dishName ?? "").trim();
        if (!dishName) throw new Error("empty");
        return {
          dishName,
          description: String(json.description ?? "").trim(),
          ingredients: Array.isArray(json.ingredients) ? json.ingredients.map(String).slice(0, 8) : [],
          nutrition: {
            calories: num(json.calories),
            protein: num(json.protein),
            fat: num(json.fat),
            carbs: num(json.carbs),
          },
          confidence: Math.min(1, Math.max(0, Number(json.confidence) || 0.5)),
          provider: "gemini",
        };
      } catch (error) {
        if (error instanceof ScannerError) throw error;
        throw new ScannerError("bad_response", "AI вернул непонятный ответ. Попробуйте ещё раз.");
      }
    },
  };
}
