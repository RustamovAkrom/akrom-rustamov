import { L, area, fail, fromBase64, fromUtf8, hex, num, select, toBase64, utf8 } from "./shared";
import type { Tool } from "./types";

const MODE = ["encode", "decode"] as const;
const MORSE: Record<string, string> = {
  a: ".-", b: "-...", c: "-.-.", d: "-..", e: ".", f: "..-.", g: "--.", h: "....", i: "..", j: ".---", k: "-.-", l: ".-..", m: "--",
  n: "-.", o: "---", p: ".--.", q: "--.-", r: ".-.", s: "...", t: "-", u: "..-", v: "...-", w: ".--", x: "-..-", y: "-.--", z: "--..",
  "0": "-----", "1": ".----", "2": "..---", "3": "...--", "4": "....-", "5": ".....", "6": "-....", "7": "--...", "8": "---..", "9": "----.",
  ".": ".-.-.-", ",": "--..--", "?": "..--..",
};

const grouped = (input: string, radix: number, width: number) =>
  Array.from(utf8(input), (b) => b.toString(radix).padStart(width, "0")).join(" ");

function ungrouped(input: string, radix: number, width: number, pattern: RegExp): string {
  const clean = input.replace(/[\s,:]/g, "");
  if (clean.length % width || !pattern.test(clean)) fail();
  const bytes = new Uint8Array(clean.length / width);
  for (let i = 0; i < bytes.length; i++) bytes[i] = parseInt(clean.slice(i * width, (i + 1) * width), radix);
  return fromUtf8(bytes);
}

const codec = (id: string, name: string, sample: string, encode: (v: string) => string, decode: (v: string) => string, description: Tool["description"]): Tool => ({
  id, category: "encoding", name: [name, name, name], description,
  fields: [select("mode", L.mode, MODE), area(sample)],
  run: ({ mode, input }) => ({ text: input ? (mode === "encode" ? encode(input) : decode(input)) : "" }),
});

export const encodingTools: Tool[] = [
  codec("base64", "Base64", "Hello, world!", (v) => toBase64(utf8(v)), (v) => fromUtf8(fromBase64(v)),
    ["Matnni Base64’ga o‘girish va qaytarish (UTF-8).", "Кодирование и декодирование Base64 (UTF-8).", "Encode and decode Base64 (UTF-8)."]),
  codec("url-encode", "URL encode", "name=Akrom Rustamov&q=a+b", encodeURIComponent,
    (v) => { try { return decodeURIComponent(v); } catch { return fail(); } },
    ["URL uchun maxsus belgilarni kodlash.", "Экранирование символов для URL.", "Percent-encode text for URLs."]),
  codec("html-entities", "HTML entities", "<a href=\"#\">A & B</a>",
    (v) => v.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`),
    (v) => v.replace(/&(#x?[0-9a-f]+|amp|lt|gt|quot|apos|nbsp);/gi, (all, code: string) => {
      const named: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: "\"", apos: "'", nbsp: " " };
      if (code[0] !== "#") return named[code.toLowerCase()] ?? all;
      const point = code[1].toLowerCase() === "x" ? parseInt(code.slice(2), 16) : Number(code.slice(1));
      return point <= 0x10ffff ? String.fromCodePoint(point) : all;
    }),
    ["XSS’dan himoya uchun HTML belgilarini kodlash.", "Экранирование HTML для защиты от XSS.", "Escape HTML characters to prevent XSS."]),
  codec("hex", "Text ↔ Hex", "Akrom", (v) => grouped(v, 16, 2), (v) => ungrouped(v.replace(/0x/gi, ""), 16, 2, /^[0-9a-f]*$/i),
    ["Matnni o‘n oltilik baytlarga o‘girish.", "Преобразование текста в hex-байты.", "Convert text to hex bytes."]),
  codec("binary", "Text ↔ Binary", "Hi", (v) => grouped(v, 2, 8), (v) => ungrouped(v, 2, 8, /^[01]*$/),
    ["Matnni ikkilik kodga o‘girish.", "Преобразование текста в двоичный код.", "Convert text to binary."]),
  codec("morse", "Morse", "SOS 2026",
    (v) => [...v.toLowerCase()].map((c) => (c === " " ? "/" : MORSE[c] ?? "?")).join(" "),
    (v) => v.trim().split(/\s+/).map((s) => (s === "/" ? " " : Object.keys(MORSE).find((k) => MORSE[k] === s) ?? "?")).join(""),
    ["Morze alifbosiga o‘girish.", "Перевод в азбуку Морзе и обратно.", "Translate to and from Morse code."]),
  {
    id: "caesar", category: "encoding", name: ["Caesar / ROT13", "Шифр Цезаря / ROT13", "Caesar / ROT13"],
    description: ["CTF’lar uchun: harflarni N ta suradi.", "Для CTF: сдвиг букв на N позиций.", "For CTFs: shift letters by N places."],
    fields: [num("shift", ["Surish", "Сдвиг", "Shift"], "13"), area("Uryyb, jbeyq!")],
    run: ({ shift, input }) => {
      const by = ((Math.trunc(Number(shift)) % 26) + 26) % 26;
      return { text: input.replace(/[a-z]/gi, (c) => { const base = c <= "Z" ? 65 : 97; return String.fromCharCode(((c.charCodeAt(0) - base + by) % 26) + base); }) };
    },
  },
  {
    id: "unicode", category: "encoding", name: ["Unicode inspektor", "Инспектор Unicode", "Unicode inspector"],
    description: ["Har bir belgining kodi va UTF-8 baytlari; yashirin belgilarni topadi.", "Код и байты UTF-8 каждого символа; находит невидимые символы.", "Code point and UTF-8 bytes of every character; reveals hidden ones."],
    fields: [area("A‘ ​ 🚀")],
    run: ({ input }) => ({ rows: [...input].slice(0, 200).map((c) => [c.trim() ? c : "␠", `U+${c.codePointAt(0)!.toString(16).toUpperCase().padStart(4, "0")} · ${hex(utf8(c))}`]) }),
  },
];
