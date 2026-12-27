import { L, clamp, fail, num, select, text } from "./shared";
import type { Field, Tool } from "./types";

function rgb(value: string): [number, number, number] {
  const hex = value.trim().replace(/^#/, "");
  const full = hex.length === 3 ? [...hex].map((c) => c + c).join("") : hex;
  if (!/^[0-9a-f]{6}$/i.test(full)) fail();
  return [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16)) as [number, number, number];
}

function hsl([r, g, b]: [number, number, number]): string {
  const [x, y, z] = [r / 255, g / 255, b / 255];
  const max = Math.max(x, y, z), min = Math.min(x, y, z), d = max - min, l = (max + min) / 2;
  const h = !d ? 0 : max === x ? ((y - z) / d + 6) % 6 : max === y ? (z - x) / d + 2 : (x - y) / d + 4;
  return `hsl(${Math.round(h * 60)} ${Math.round(d ? (d / (1 - Math.abs(2 * l - 1))) * 100 : 0)}% ${Math.round(l * 100)}%)`;
}

const luminance = (color: [number, number, number]) => {
  const [r, g, b] = color.map((v) => { const c = v / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

/** Values matched by one cron field. */
function cronField(spec: string, min: number, max: number): number[] {
  const found = new Set<number>();
  for (const part of spec.split(",")) {
    const match = /^(\*|\d+(?:-\d+)?)(?:\/(\d+))?$/.exec(part);
    if (!match) fail();
    const [, range, step] = match;
    const [from, to] = range === "*" ? [min, max] : range.includes("-") ? range.split("-").map(Number) : [Number(range), step ? max : Number(range)];
    const by = Number(step ?? 1);
    if (from < min || to > max || from > to || by < 1) fail();
    for (let v = from; v <= to; v += by) found.add(v);
  }
  return [...found];
}

function cronRuns(expression: string, start: Date, count: number): Date[] {
  const parts = expression.trim().split(/\s+/);
  if (parts.length !== 5) fail(["5 ta maydon kerak: daqiqa soat kun oy hafta-kuni.", "Нужно 5 полей: минута час день месяц день-недели.", "Five fields are needed: minute hour day month weekday."]);
  const [minute, hour, day, month] = [[0, 59], [0, 23], [1, 31], [1, 12]].map(([a, b], i) => new Set(cronField(parts[i], a, b)));
  const weekday = new Set(cronField(parts[4], 0, 7).map((d) => d % 7));
  const runs: Date[] = [];
  const date = new Date(Math.floor(start.getTime() / 60_000 + 1) * 60_000);
  // Two years of minutes is enough for any schedule that fires at all (except 29 February).
  for (let i = 0; i < 1_060_000 && runs.length < count; i++, date.setTime(date.getTime() + 60_000)) {
    const dom = day.has(date.getDate()), dow = weekday.has(date.getDay());
    const dayOk = parts[2] !== "*" && parts[4] !== "*" ? dom || dow : dom && dow;
    if (dayOk && month.has(date.getMonth() + 1) && hour.has(date.getHours()) && minute.has(date.getMinutes())) runs.push(new Date(date));
  }
  return runs;
}

const imageFields: Field[] = [
  { id: "file", type: "file", label: ["Rasm (PNG, JPG)", "Изображение (PNG, JPG)", "Image (PNG, JPG)"], accept: "image/*" },
  num("quality", ["Sifat (1–100)", "Качество (1–100)", "Quality (1–100)"], "80"),
  num("width", ["Maks. kenglik (px)", "Макс. ширина (px)", "Max width (px)"], "1600"),
];

export const developerTools: Tool[] = [
  {
    id: "webp", category: "developer", name: ["Rasm → WebP", "Картинка → WebP", "Image → WebP"],
    description: ["PNG/JPG’ni brauzerda WebP’ga o‘giradi va kichraytiradi.", "Конвертирует PNG/JPG в WebP прямо в браузере.", "Converts and shrinks PNG/JPG to WebP in your browser."],
    fields: imageFields,
    action: L.run,
    run: async ({ quality, width }, file) => {
      if (!file) return { text: "" };
      const image = await createImageBitmap(file).catch(() => fail());
      const scale = Math.min(1, clamp(width, 16, 8000) / image.width);
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(image.width * scale);
      canvas.height = Math.round(image.height * scale);
      canvas.getContext("2d")!.drawImage(image, 0, 0, canvas.width, canvas.height);
      const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/webp", clamp(quality, 1, 100) / 100));
      if (!blob || blob.type !== "image/webp") fail(["Brauzeringiz WebP yarata olmaydi.", "Браузер не умеет создавать WebP.", "Your browser cannot create WebP."]);
      const kb = (bytes: number) => `${(bytes / 1024).toFixed(1)} KB`;
      return {
        rows: [["before", kb(file.size)], ["after", kb(blob!.size)], ["size", `${canvas.width}×${canvas.height}`], ["saved", `${Math.round((1 - blob!.size / file.size) * 100)}%`]],
        download: { url: URL.createObjectURL(blob!), name: `${file.name.replace(/\.[^.]+$/, "")}.webp` },
      };
    },
  },
  {
    id: "color", category: "developer", name: ["Rang va kontrast", "Цвет и контраст", "Color & contrast"],
    description: ["HEX → RGB/HSL va WCAG kontrast tekshiruvi.", "HEX → RGB/HSL и проверка контраста WCAG.", "HEX to RGB/HSL plus a WCAG contrast check."],
    fields: [text("input", ["Rang", "Цвет", "Color"], "#4aebde"), text("background", ["Fon", "Фон", "Background"], "#050811")],
    run: ({ input, background }) => {
      const a = rgb(input), b = rgb(background);
      const [high, low] = [luminance(a), luminance(b)].sort((x, y) => y - x);
      const ratio = (high + 0.05) / (low + 0.05);
      return { color: `#${input.trim().replace(/^#/, "")}`, rows: [["rgb", `rgb(${a.join(" ")})`], ["hsl", hsl(a)], ["contrast", `${ratio.toFixed(2)} : 1`], ["WCAG AA", ratio >= 4.5 ? "✓ pass" : ratio >= 3 ? "~ large text only" : "✗ fail"], ["WCAG AAA", ratio >= 7 ? "✓ pass" : "✗ fail"]] };
    },
  },
  {
    id: "timestamp", category: "developer", name: ["Timestamp konvertori", "Конвертер timestamp", "Timestamp converter"],
    description: ["Unix vaqt va ISO 8601 o‘rtasida. Bo‘sh = hozir.", "Между Unix-временем и ISO 8601. Пусто = сейчас.", "Between Unix time and ISO 8601. Empty means now."],
    fields: [text("input", ["Timestamp yoki sana", "Timestamp или дата", "Timestamp or date"])],
    run: ({ input }) => {
      const raw = input.trim();
      const n = Number(raw);
      const date = !raw ? new Date() : Number.isFinite(n) ? new Date(Math.abs(n) < 1e11 ? n * 1000 : n) : new Date(raw);
      if (Number.isNaN(date.getTime())) fail();
      return { rows: [["ISO 8601", date.toISOString()], ["unix seconds", String(Math.floor(date.getTime() / 1000))], ["milliseconds", String(date.getTime())], ["UTC", date.toUTCString()], ["local", date.toString()]] };
    },
  },
  {
    id: "cron", category: "developer", name: ["Cron tushuntirgich", "Проверка cron", "Cron explainer"],
    description: ["Cron ifodasining keyingi 8 ta ishga tushish vaqti.", "Следующие 8 запусков cron-выражения.", "The next 8 run times of a cron expression."],
    fields: [text("input", ["Cron", "Cron", "Cron"], "*/15 9-18 * * 1-5")],
    run: ({ input }) => ({ rows: cronRuns(input, new Date(), 8).map((date, i) => [`#${i + 1}`, date.toLocaleString("en-GB", { weekday: "short", year: "numeric", month: "short", day: "2-digit", hour: "2-digit", minute: "2-digit" })]) }),
  },
  {
    id: "base", category: "developer", name: ["Sanoq sistemalari", "Системы счисления", "Number bases"],
    description: ["2, 8, 10, 16 sanoq sistemalari; katta sonlar ham.", "Системы 2, 8, 10, 16; поддерживает большие числа.", "Bases 2, 8, 10 and 16, big integers included."],
    fields: [text("input", ["Son (0x, 0b, 0o mumkin)", "Число (можно 0x, 0b, 0o)", "Number (0x, 0b, 0o allowed)"], "255")],
    run: ({ input }) => {
      const raw = input.trim().replace(/_/g, "");
      if (!raw || raw.length > 4096) fail();
      let value: bigint;
      try { value = BigInt(raw); } catch { return fail(); }
      return { rows: [["decimal", value.toString()], ["binary", value.toString(2)], ["octal", value.toString(8)], ["hex", value.toString(16).toUpperCase()]] };
    },
  },
  {
    id: "chmod", category: "developer", name: ["chmod kalkulyatori", "Калькулятор chmod", "chmod calculator"],
    description: ["Linux ruxsatlarini raqam va harflarda ko‘rsatadi.", "Права Linux цифрами и буквами.", "Linux permissions as numbers and letters."],
    fields: [text("input", ["Octal", "Octal", "Octal"], "755")],
    run: ({ input }) => {
      if (!/^[0-7]{3}$/.test(input.trim())) fail();
      const flags = [...input.trim()].map((d) => { const n = Number(d); return `${n & 4 ? "r" : "-"}${n & 2 ? "w" : "-"}${n & 1 ? "x" : "-"}`; });
      return { rows: [["symbolic", flags.join("")], ["owner", flags[0]], ["group", flags[1]], ["others", flags[2]], ["command", `chmod ${input.trim()} file`]] };
    },
  },
  {
    id: "px-rem", category: "developer", name: ["px ↔ rem", "px ↔ rem", "px ↔ rem"],
    description: ["CSS o‘lchovlarini o‘girish va fluid clamp().", "Перевод CSS-единиц и готовый clamp().", "Convert CSS units and get a fluid clamp()."],
    fields: [num("px", ["px", "px", "px"], "24"), num("root", ["Root shrift", "Корневой шрифт", "Root font size"], "16")],
    run: ({ px, root }) => {
      const size = Number(px), base = Number(root);
      if (!(base > 0) || !Number.isFinite(size)) fail();
      const rem = (v: number) => `${+(v / base).toFixed(4)}rem`;
      return { rows: [["rem", rem(size)], ["em @ parent 16px", `${+(size / 16).toFixed(4)}em`], ["fluid", `clamp(${rem(size * 0.75)}, ${rem(size * 0.5)} + 1.5vw, ${rem(size)})`]] };
    },
  },
  {
    id: "lorem", category: "developer", name: ["Lorem ipsum", "Lorem ipsum", "Lorem ipsum"],
    description: ["Dizayn uchun namuna matn.", "Рыбный текст для макетов.", "Placeholder text for layouts."],
    fields: [num("count", ["Paragraflar", "Абзацы", "Paragraphs"], "3"), select("style", ["Uslub", "Стиль", "Style"], ["lorem", "tech"])],
    action: L.generate,
    run: ({ count, style }) => {
      const pool = (style === "tech" ? "server request cache queue token deploy latency index query worker container pipeline schema commit branch" : "lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore magna aliqua").split(" ");
      const sentence = () => { const s = Array.from({ length: 8 + Math.floor(Math.random() * 8) }, () => pool[Math.floor(Math.random() * pool.length)]).join(" "); return `${s[0].toUpperCase()}${s.slice(1)}.`; };
      return { text: Array.from({ length: clamp(count, 1, 20) }, () => Array.from({ length: 4 }, sentence).join(" ")).join("\n\n") };
    },
  },
];
