import { ToolError, type Field, type Text } from "./types";

export const INVALID: Text = ["Kiritilgan qiymat noto‘g‘ri.", "Некорректное значение.", "Invalid input."];

export function fail(text: Text = INVALID): never {
  throw new ToolError(text);
}

export const L = {
  input: ["Matn", "Текст", "Input"],
  mode: ["Amal", "Действие", "Mode"],
  run: ["Bajarish", "Выполнить", "Run"],
  generate: ["Yaratish", "Сгенерировать", "Generate"],
  length: ["Uzunlik", "Длина", "Length"],
  count: ["Soni", "Количество", "Count"],
  secret: ["Maxfiy kalit", "Секретный ключ", "Secret key"],
  password: ["Parol", "Пароль", "Password"],
  file: ["Fayl", "Файл", "File"],
  second: ["Ikkinchi matn", "Второй текст", "Second text"],
} satisfies Record<string, Text>;

export const area = (value = "", id = "input", label: Text = L.input): Field => ({ id, type: "area", label, value });
export const text = (id: string, label: Text, value = ""): Field => ({ id, type: "text", label, value });
export const num = (id: string, label: Text, value: string): Field => ({ id, type: "number", label, value });
export const select = (id: string, label: Text, options: readonly string[]): Field => ({ id, type: "select", label, options, value: options[0] });

export const utf8 = (value: string) => new TextEncoder().encode(value);
export const fromUtf8 = (bytes: Uint8Array) => new TextDecoder("utf-8", { fatal: true }).decode(bytes);
export const hex = (bytes: Uint8Array) => Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");

export function toBase64(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i += 0x8000) binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(binary);
}

export function fromBase64(value: string): Uint8Array<ArrayBuffer> {
  const clean = value.replace(/\s/g, "").replace(/-/g, "+").replace(/_/g, "/");
  try {
    return Uint8Array.from(atob(clean), (c) => c.charCodeAt(0));
  } catch {
    return fail();
  }
}

export function clamp(value: string, min: number, max: number): number {
  const n = Math.floor(Number(value));
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : min;
}

/** Uniform random integer in [0, max) without modulo bias. */
export function randomInt(max: number): number {
  const limit = Math.floor(0x100000000 / max) * max;
  const buffer = new Uint32Array(1);
  do crypto.getRandomValues(buffer);
  while (buffer[0] >= limit);
  return buffer[0] % max;
}
