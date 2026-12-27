import { L, area, fail, select, text } from "./shared";
import type { Tool } from "./types";

function parseJson(input: string): unknown {
  try { return JSON.parse(input); } catch (error) {
    const detail = error instanceof Error ? error.message : "";
    return fail([`JSON xato: ${detail}`, `Ошибка JSON: ${detail}`, `Invalid JSON: ${detail}`]);
  }
}

function typeScript(value: unknown, name: string, out: string[]): string {
  if (Array.isArray(value)) {
    const kinds = [...new Set(value.map((item) => typeScript(item, name, out)))];
    return kinds.length === 1 ? `${kinds[0]}[]` : `(${kinds.join(" | ") || "unknown"})[]`;
  }
  if (value === null) return "null";
  if (typeof value !== "object") return typeof value;
  const type = name.replace(/(^|[^a-z0-9])([a-z0-9])/gi, (_, __, c: string) => c.toUpperCase()) || "Item";
  const lines = Object.entries(value).map(([key, item]) => `  ${/^[a-z_$][\w$]*$/i.test(key) ? key : JSON.stringify(key)}: ${typeScript(item, key, out)};`);
  const body = `{\n${lines.join("\n")}\n}`;
  const existing = out.find((block) => block.endsWith(body));
  if (existing) return existing.split(" ")[1];
  let unique = type;
  for (let i = 2; out.some((block) => block.startsWith(`interface ${unique} `)); i++) unique = `${type}${i}`;
  out.push(`interface ${unique} ${body}`);
  return unique;
}

function parseCsv(input: string): string[][] {
  const rows: string[][] = [[""]];
  let quoted = false;
  for (let i = 0; i < input.length; i++) {
    const c = input[i];
    const row = rows[rows.length - 1];
    if (quoted) {
      if (c === "\"" && input[i + 1] === "\"") { row[row.length - 1] += "\""; i++; }
      else if (c === "\"") quoted = false;
      else row[row.length - 1] += c;
    } else if (c === "\"") quoted = true;
    else if (c === ",") row.push("");
    else if (c === "\n") rows.push([""]);
    else if (c !== "\r") row[row.length - 1] += c;
  }
  return rows.filter((row) => row.length > 1 || row[0]);
}

const csvCell = (value: unknown) => {
  const cell = value === undefined || value === null ? "" : typeof value === "object" ? JSON.stringify(value) : String(value);
  return /[",\n]/.test(cell) ? `"${cell.replace(/"/g, "\"\"")}"` : cell;
};

/** Longest-common-subsequence line diff. */
function diff(a: string[], b: string[]): string {
  const table = Array.from({ length: a.length + 1 }, () => new Uint16Array(b.length + 1));
  for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--) table[i][j] = a[i] === b[j] ? table[i + 1][j + 1] + 1 : Math.max(table[i + 1][j], table[i][j + 1]);
  const out: string[] = [];
  let i = 0, j = 0;
  while (i < a.length || j < b.length) {
    if (i < a.length && j < b.length && a[i] === b[j]) { out.push(`  ${a[i++]}`); j++; }
    else if (j >= b.length || (i < a.length && table[i + 1][j] >= table[i][j + 1])) out.push(`- ${a[i++]}`);
    else out.push(`+ ${b[j++]}`);
  }
  return out.join("\n");
}

const words = (input: string) => input.replace(/([a-z0-9])([A-Z])/g, "$1 $2").split(/[^\p{L}\p{N}]+/u).filter(Boolean).map((w) => w.toLowerCase());
const cap = (w: string) => w.charAt(0).toUpperCase() + w.slice(1);
const CYRILLIC: Record<string, string> = { а: "a", б: "b", в: "v", г: "g", д: "d", е: "e", ё: "yo", ж: "zh", з: "z", и: "i", й: "y", к: "k", л: "l", м: "m", н: "n", о: "o", п: "p", р: "r", с: "s", т: "t", у: "u", ф: "f", х: "h", ц: "ts", ч: "ch", ш: "sh", щ: "sch", ъ: "", ы: "y", ь: "", э: "e", ю: "yu", я: "ya", ў: "o", қ: "q", ғ: "g", ҳ: "h" };

export const dataTools: Tool[] = [
  {
    id: "json", category: "data", name: ["JSON formatlash", "JSON-форматтер", "JSON formatter"],
    description: ["Tekshirish, chiroyli ko‘rinish yoki minify.", "Проверка, форматирование и минификация.", "Validate, pretty-print or minify."],
    fields: [select("mode", L.mode, ["format", "minify", "sort-keys"]), area("{\"name\":\"Akrom\",\"skills\":[\"Python\",\"Go\"]}")],
    run: ({ mode, input }) => {
      if (!input.trim()) return { text: "" };
      const sorted = (_: string, v: unknown) => (mode === "sort-keys" && v && typeof v === "object" && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => a.localeCompare(b))) : v);
      return { text: JSON.stringify(parseJson(input), sorted, mode === "minify" ? undefined : 2) };
    },
  },
  {
    id: "json-to-ts", category: "data", name: ["JSON → TypeScript", "JSON → TypeScript", "JSON → TypeScript"],
    description: ["API javobidan interface’lar yaratadi.", "Создаёт интерфейсы из ответа API.", "Generates interfaces from an API response."],
    fields: [area("{\"id\":1,\"user\":{\"name\":\"Akrom\",\"tags\":[\"a\"]}}")],
    run: ({ input }) => {
      if (!input.trim()) return { text: "" };
      const out: string[] = [];
      const root = typeScript(parseJson(input), "Root", out);
      if (!out.some((block) => block.startsWith("interface Root "))) out.push(`type Root = ${root};`);
      return { text: out.join("\n\n") };
    },
  },
  {
    id: "csv-json", category: "data", name: ["CSV ↔ JSON", "CSV ↔ JSON", "CSV ↔ JSON"],
    description: ["Jadval ma’lumotini ikki tomonga o‘girish.", "Преобразование таблиц в обе стороны.", "Convert tables in both directions."],
    fields: [select("mode", L.mode, ["csv → json", "json → csv"]), area("name,age\n\"Rustamov, Akrom\",20")],
    run: ({ mode, input }) => {
      if (!input.trim()) return { text: "" };
      if (mode === "csv → json") {
        const [head, ...rows] = parseCsv(input.trim());
        return { text: JSON.stringify(rows.map((row) => Object.fromEntries(head.map((key, i) => [key, row[i] ?? ""]))), null, 2) };
      }
      const data = parseJson(input);
      if (!Array.isArray(data) || data.some((item) => !item || typeof item !== "object")) fail(["Obyektlar massivi kerak.", "Нужен массив объектов.", "An array of objects is required."]);
      const records = data as Record<string, unknown>[];
      const keys = [...new Set(records.flatMap((item) => Object.keys(item)))];
      return { text: [keys, ...records.map((item) => keys.map((k) => item[k]))].map((row) => row.map(csvCell).join(",")).join("\n") };
    },
  },
  {
    id: "diff", category: "data", name: ["Matnlarni solishtirish", "Сравнение текстов", "Text diff"],
    description: ["Ikki matn yoki config farqini qatorma-qator ko‘rsatadi.", "Построчная разница двух текстов или конфигов.", "Line-by-line difference of two texts or configs."],
    fields: [area("port: 80\nhost: a"), area("port: 443\nhost: a", "other", L.second)],
    run: ({ input, other }) => {
      const a = input.split("\n"), b = other.split("\n");
      if (a.length > 2000 || b.length > 2000) fail(["2000 qatordan ko‘p.", "Больше 2000 строк.", "More than 2000 lines."]);
      return { text: diff(a, b) };
    },
  },
  {
    id: "regex", category: "data", name: ["Regex tekshirgich", "Тестер regex", "Regex tester"],
    description: ["Mosliklar va guruhlarni ko‘rsatadi.", "Показывает совпадения и группы.", "Shows matches and groups."],
    fields: [text("pattern", ["Pattern", "Шаблон", "Pattern"], "(\\w+)@(\\w+\\.\\w+)"), text("flags", ["Flaglar", "Флаги", "Flags"], "gi"), area("akrom@example.com, test@mail.uz")],
    action: L.run,
    run: ({ pattern, flags, input }) => {
      let re: RegExp;
      try { re = new RegExp(pattern, flags.includes("g") ? flags : `${flags}g`); } catch { return fail(); }
      const rows: [string, string][] = [];
      for (const match of input.slice(0, 20_000).matchAll(re)) {
        rows.push([`#${rows.length + 1} @${match.index}`, match.length > 1 ? `${match[0]}  →  ${match.slice(1).join(" | ")}` : match[0]]);
        if (rows.length >= 200) break;
      }
      return rows.length ? { rows } : { text: "0 matches" };
    },
  },
  {
    id: "case", category: "data", name: ["Nom uslubini o‘girish", "Конвертер регистра", "Case converter"],
    description: ["camelCase, snake_case, kebab-case va boshqalar.", "camelCase, snake_case, kebab-case и другие.", "camelCase, snake_case, kebab-case and more."],
    fields: [text("input", L.input, "user profile ID")],
    run: ({ input }) => {
      const w = words(input);
      if (!w.length) return { text: "" };
      return { rows: [["camelCase", w[0] + w.slice(1).map(cap).join("")], ["PascalCase", w.map(cap).join("")], ["snake_case", w.join("_")], ["CONSTANT_CASE", w.join("_").toUpperCase()], ["kebab-case", w.join("-")], ["Title Case", w.map(cap).join(" ")]] };
    },
  },
  {
    id: "slug", category: "data", name: ["Slug yaratish", "Генератор slug", "Slug generator"],
    description: ["Kirill va o‘zbek harflaridan toza URL slug.", "Чистый slug из кириллицы и узбекских букв.", "A clean URL slug, including Cyrillic and Uzbek letters."],
    fields: [text("input", L.input, "Ўзбекистонда backend: янги йил 2027!")],
    run: ({ input }) => ({ text: input.toLowerCase().replace(/[а-яёўқғҳ]/g, (c) => CYRILLIC[c] ?? c).replace(/[‘’ʻʼ'`]/g, "").normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") }),
  },
  {
    id: "text-stats", category: "data", name: ["So‘z va belgi sanagich", "Счётчик слов", "Word counter"],
    description: ["So‘z, belgi, qator va o‘qish vaqti.", "Слова, символы, строки и время чтения.", "Words, characters, lines and reading time."],
    fields: [area()],
    run: ({ input }) => {
      const count = input.trim() ? input.trim().split(/\s+/).length : 0;
      return { rows: [["words", String(count)], ["characters", String([...input].length)], ["without spaces", String([...input.replace(/\s/g, "")].length)], ["lines", String(input ? input.split("\n").length : 0)], ["reading time", `${Math.ceil(count / 200)} min`]] };
    },
  },
  {
    id: "lines", category: "data", name: ["Qatorlarni saralash", "Операции со строками", "Line tools"],
    description: ["Saralash, takrorlarni o‘chirish, teskari qilish.", "Сортировка, удаление дублей, разворот.", "Sort, de-duplicate or reverse lines."],
    fields: [select("mode", L.mode, ["sort", "unique", "sort + unique", "reverse", "trim + remove empty"]), area("redis\npostgres\nredis\nnginx")],
    run: ({ mode, input }) => {
      let list = input.split("\n");
      if (mode.includes("unique")) list = [...new Set(list)];
      if (mode.includes("sort")) list.sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
      if (mode === "reverse") list.reverse();
      if (mode.startsWith("trim")) list = list.map((l) => l.trim()).filter(Boolean);
      return { text: list.join("\n") };
    },
  },
];
