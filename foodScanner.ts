import { createGeminiProvider } from "./geminiProvider";
import { mockProvider } from "./mockProvider";
import type { FoodScannerProvider } from "./types";

export { prepareImage } from "./imageUtils";
export { ScannerError } from "./types";
export type { FoodScanResult, PreparedImage } from "./types";

export interface ScannerInfo {
  provider: FoodScannerProvider;
  /** True when no real AI is connected and the demo provider answers instead. */
  isDemo: boolean;
  /** Shown to the user when running in demo mode. */
  notice: string | null;
}

/**
 * Chooses the provider from environment variables (see .env.example).
 * No key → demo mode, so the app never breaks and the feature can be shown without an API.
 */
export function getFoodScanner(): ScannerInfo {
  const apiKey = (import.meta.env.VITE_AI_API_KEY ?? "").trim();
  const requested = (import.meta.env.VITE_AI_PROVIDER ?? "").trim().toLowerCase();
  const model = (import.meta.env.VITE_AI_MODEL ?? "").trim() || "gemini-2.5-flash";

  if (requested === "mock") {
    return { provider: mockProvider, isDemo: true, notice: "Демо-режим: результат не основан на анализе фото." };
  }
  if (!apiKey) {
    return {
      provider: mockProvider,
      isDemo: true,
      notice: "AI-анализ временно недоступен. Подключите API-ключ в настройках проекта. Сейчас работает демо-режим.",
    };
  }
  return { provider: createGeminiProvider({ apiKey, model }), isDemo: false, notice: null };
}
