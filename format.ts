export function formatAmount(amount: number, unit: string, factor = 1): string {
  if (amount <= 0) return unit;
  const value = Number((amount * factor).toFixed(1));
  return `${value.toLocaleString("ru-RU")} ${unit}`.trim();
}

export function formatTimer(totalSeconds: number): string {
  return `${Math.floor(totalSeconds / 60)}:${String(totalSeconds % 60).padStart(2, "0")}`;
}

/** Finds the first "N мин" mention in a step so we can offer a timer. */
export function extractMinutes(step: string): number | null {
  const match = step.match(/(\d{1,3})\s*(?:-\s*\d{1,3}\s*)?мин/i);
  return match ? Number(match[1]) : null;
}

export function pluralize(n: number, forms: [string, string, string]): string {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return forms[0];
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return forms[1];
  return forms[2];
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("ru-RU", { day: "numeric", month: "short", year: "numeric" });
}

export function createId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  return `id-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}
