import type { Nutrition } from "../../types/recipe";

export type ScannerErrorCode =
  | "invalid_file"
  | "not_food"
  | "quota"
  | "invalid_key"
  | "network"
  | "bad_response";

export class ScannerError extends Error {
  code: ScannerErrorCode;
  constructor(code: ScannerErrorCode, message: string) {
    super(message);
    this.code = code;
  }
}

/** Image prepared for analysis (already resized, JPEG). */
export interface PreparedImage {
  dataUrl: string;
  base64: string;
  mimeType: string;
  fileName: string;
  fileSize: number;
}

export interface FoodScanResult {
  dishName: string;
  description: string;
  /** What is visible on the plate. */
  ingredients: string[];
  /** Always an estimate for the visible portion. */
  nutrition: Nutrition;
  /** 0..1 */
  confidence: number;
  provider: "mock" | "gemini";
}

export interface FoodScannerProvider {
  readonly id: FoodScanResult["provider"];
  analyze(image: PreparedImage): Promise<FoodScanResult>;
}
