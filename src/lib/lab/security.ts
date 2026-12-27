import { L, area, clamp, fail, fromBase64, fromUtf8, hex, num, randomInt, select, text, toBase64, utf8 } from "./shared";
import type { Tool } from "./types";

const SHA = ["SHA-256", "SHA-1", "SHA-384", "SHA-512"] as const;
const SETS = { lower: "abcdefghijkmnopqrstuvwxyz", upper: "ABCDEFGHJKLMNPQRSTUVWXYZ", digits: "23456789", symbols: "!@#$%^&*()-_=+[]{}?" };

const jsonPart = (part: string): Record<string, unknown> => {
  try { return JSON.parse(fromUtf8(fromBase64(part))) as Record<string, unknown>; } catch { return fail(); }
};

const digest = async (algorithm: string, data: BufferSource) => hex(new Uint8Array(await crypto.subtle.digest(algorithm, data)));

async function hmac(algorithm: string, key: Uint8Array<ArrayBuffer>, message: string): Promise<Uint8Array> {
  const imported = await crypto.subtle.importKey("raw", key, { name: "HMAC", hash: algorithm }, false, ["sign"]);
  return new Uint8Array(await crypto.subtle.sign("HMAC", imported, utf8(message)));
}

function base32(value: string): Uint8Array<ArrayBuffer> {
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
  let bits = "";
  for (const char of value.toUpperCase().replace(/[\s=-]/g, "")) {
    const index = alphabet.indexOf(char);
    if (index < 0) fail();
    bits += index.toString(2).padStart(5, "0");
  }
  const bytes = new Uint8Array(Math.floor(bits.length / 8));
  for (let i = 0; i < bytes.length; i++) bytes[i] = parseInt(bits.slice(i * 8, i * 8 + 8), 2);
  return bytes.length ? bytes : fail();
}

async function aesKey(password: string, salt: Uint8Array<ArrayBuffer>) {
  const material = await crypto.subtle.importKey("raw", utf8(password), "PBKDF2", false, ["deriveKey"]);
  return crypto.subtle.deriveKey({ name: "PBKDF2", salt, iterations: 310_000, hash: "SHA-256" }, material, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
}

const SECURITY_HEADERS = ["content-security-policy", "strict-transport-security", "x-content-type-options", "x-frame-options", "referrer-policy", "permissions-policy", "cross-origin-opener-policy"];

export const securityTools: Tool[] = [
  {
    id: "jwt", category: "security", name: ["JWT inspektor", "JWT-инспектор", "JWT inspector"],
    description: ["Header, payload va muddatni o‘qiydi; HS256 imzosini tekshiradi.", "Читает header, payload и срок действия; проверяет подпись HS256.", "Reads the header, payload and expiry; verifies an HS256 signature."],
    fields: [area("", "input", ["Token", "Токен", "Token"]), text("secret", ["Secret (ixtiyoriy)", "Secret (необязательно)", "Secret (optional)"])],
    run: async ({ input, secret }) => {
      if (!input.trim()) return { text: "" };
      const parts = input.trim().split(".");
      if (parts.length !== 3) fail();
      const header = jsonPart(parts[0]);
      const payload = jsonPart(parts[1]);
      const rows: [string, string][] = [["header", JSON.stringify(header, null, 2)], ["payload", JSON.stringify(payload, null, 2)]];
      for (const claim of ["iat", "nbf", "exp"]) {
        const value = payload[claim];
        if (typeof value === "number" && Math.abs(value) < 8.64e12) rows.push([claim, new Date(value * 1000).toISOString()]);
      }
      if (typeof payload.exp === "number") rows.push(["expired", payload.exp * 1000 < Date.now() ? "yes" : "no"]);
      if (secret) {
        const signed = header.alg === "HS256"
          ? toBase64(await hmac("SHA-256", utf8(secret), `${parts[0]}.${parts[1]}`)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "")
          : null;
        rows.push(["signature", signed === null ? "only HS256" : signed === parts[2] ? "✓ valid" : "✗ invalid"]);
      }
      return { rows };
    },
  },
  {
    id: "password", category: "security", name: ["Parol generatori", "Генератор паролей", "Password generator"],
    description: ["Brauzerning kriptografik tasodifiyligi bilan kuchli parollar.", "Надёжные пароли на криптографическом генераторе браузера.", "Strong passwords from the browser’s cryptographic random source."],
    fields: [num("length", L.length, "20"), num("count", L.count, "5"), select("set", ["Belgilar", "Символы", "Characters"], ["all", "letters+digits", "digits"])],
    action: L.generate,
    run: ({ length, count, set }) => {
      const alphabet = set === "digits" ? "0123456789" : SETS.lower + SETS.upper + SETS.digits + (set === "all" ? SETS.symbols : "");
      return { text: Array.from({ length: clamp(count, 1, 50) }, () => Array.from({ length: clamp(length, 4, 128) }, () => alphabet[randomInt(alphabet.length)]).join("")).join("\n") };
    },
  },
  {
    id: "password-strength", category: "security", name: ["Parol kuchi", "Надёжность пароля", "Password strength"],
    description: ["Entropiya va taxminiy buzish vaqti. Parol hech qayerga yuborilmaydi.", "Энтропия и примерное время подбора. Пароль никуда не отправляется.", "Entropy and rough cracking time. The password never leaves your browser."],
    fields: [text("input", L.password)],
    run: ({ input }) => {
      if (!input) return { text: "" };
      const pool = [[/[a-z]/, 26], [/[A-Z]/, 26], [/\d/, 10], [/[^a-zA-Z\d]/, 33]].reduce((sum, [re, size]) => sum + ((re as RegExp).test(input) ? (size as number) : 0), 0);
      const common = /^(password|qwerty|123456|admin|welcome|iloveyou)/i.test(input) || /^(.)\1+$/.test(input);
      const bits = common ? Math.min(10, input.length) : input.length * Math.log2(pool);
      const seconds = 2 ** bits / 2 / 1e10;
      const time = seconds < 1 ? "< 1 s" : seconds < 3600 ? `${Math.round(seconds / 60)} min` : seconds < 31_536_000 ? `${Math.round(seconds / 3600)} h` : `${(seconds / 31_536_000).toExponential(1)} years`;
      return { rows: [["entropy", `${bits.toFixed(1)} bits`], ["score", bits < 40 ? "✗ weak" : bits < 70 ? "~ medium" : "✓ strong"], ["offline crack @ 10¹⁰/s", time]] };
    },
  },
  {
    id: "hash", category: "security", name: ["Hash generator", "Генератор хешей", "Hash generator"],
    description: ["Matndan SHA-1 / SHA-2 hash.", "SHA-1 / SHA-2 хеш из текста.", "SHA-1 / SHA-2 digest of text."],
    fields: [select("algorithm", ["Algoritm", "Алгоритм", "Algorithm"], SHA), area("Hello")],
    run: async ({ algorithm, input }) => ({ text: input ? await digest(algorithm, utf8(input)) : "" }),
  },
  {
    id: "file-hash", category: "security", name: ["Fayl hash", "Хеш файла", "File hash"],
    description: ["Yuklab olingan fayl o‘zgarmaganini tekshirish (32 MB gacha).", "Проверка целостности скачанного файла (до 32 МБ).", "Check a downloaded file’s integrity (up to 32 MB)."],
    fields: [{ id: "file", type: "file", label: L.file }, select("algorithm", ["Algoritm", "Алгоритм", "Algorithm"], SHA), text("expected", ["Kutilgan hash", "Ожидаемый хеш", "Expected hash"])],
    run: async ({ algorithm, expected }, file) => {
      if (!file) return { text: "" };
      if (file.size > 32 * 1024 * 1024) fail(["Fayl 32 MB dan katta.", "Файл больше 32 МБ.", "The file is larger than 32 MB."]);
      const value = await digest(algorithm, await file.arrayBuffer());
      const rows: [string, string][] = [[algorithm, value]];
      if (expected.trim()) rows.push(["match", expected.trim().toLowerCase() === value ? "✓ yes" : "✗ no"]);
      return { rows };
    },
  },
  {
    id: "hmac", category: "security", name: ["HMAC", "HMAC", "HMAC"],
    description: ["Webhook imzolarini tekshirish uchun HMAC.", "HMAC для проверки подписей webhook.", "HMAC for checking webhook signatures."],
    fields: [select("algorithm", ["Algoritm", "Алгоритм", "Algorithm"], SHA), text("secret", L.secret, "secret"), area("{\"event\":\"paid\"}")],
    run: async ({ algorithm, secret, input }) => {
      if (!secret) return { text: "" };
      const signature = await hmac(algorithm, utf8(secret), input);
      return { rows: [["hex", hex(signature)], ["base64", toBase64(signature)]] };
    },
  },
  {
    id: "totp", category: "security", name: ["TOTP (2FA kod)", "TOTP (код 2FA)", "TOTP (2FA code)"],
    description: ["Base32 kalitdan 6 xonali bir martalik kod.", "6-значный одноразовый код из Base32-ключа.", "A 6-digit one-time code from a Base32 key."],
    fields: [text("secret", L.secret, "JBSWY3DPEHPK3PXP")],
    action: L.generate,
    run: async ({ secret }) => {
      const counter = Math.floor(Date.now() / 30_000);
      const message = new Uint8Array(8);
      new DataView(message.buffer).setUint32(4, counter);
      const key = await crypto.subtle.importKey("raw", base32(secret), { name: "HMAC", hash: "SHA-1" }, false, ["sign"]);
      const mac = new Uint8Array(await crypto.subtle.sign("HMAC", key, message));
      const offset = mac[19] & 15;
      const code = (new DataView(mac.buffer).getUint32(offset) & 0x7fffffff) % 1_000_000;
      return { rows: [["code", String(code).padStart(6, "0")], ["expires in", `${30 - Math.floor((Date.now() / 1000) % 30)} s`]] };
    },
  },
  {
    id: "aes", category: "security", name: ["AES-256 shifrlash", "Шифрование AES-256", "AES-256 encryption"],
    description: ["Matnni parol bilan shifrlash (AES-GCM, PBKDF2).", "Шифрование текста паролем (AES-GCM, PBKDF2).", "Encrypt text with a password (AES-GCM, PBKDF2)."],
    fields: [select("mode", L.mode, ["encrypt", "decrypt"]), text("secret", L.password), area()],
    action: L.run,
    run: async ({ mode, secret, input }) => {
      if (!secret || !input) return { text: "" };
      if (mode === "encrypt") {
        const salt = crypto.getRandomValues(new Uint8Array(16));
        const iv = crypto.getRandomValues(new Uint8Array(12));
        const data = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, await aesKey(secret, salt), utf8(input)));
        return { text: toBase64(new Uint8Array([...salt, ...iv, ...data])) };
      }
      const all = fromBase64(input);
      try {
        const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv: all.slice(16, 28) }, await aesKey(secret, all.slice(0, 16)), all.slice(28));
        return { text: fromUtf8(new Uint8Array(plain)) };
      } catch {
        return fail(["Parol noto‘g‘ri yoki ma’lumot buzilgan.", "Неверный пароль или данные повреждены.", "Wrong password or damaged data."]);
      }
    },
  },
  {
    id: "uuid", category: "security", name: ["UUID va token", "UUID и токены", "UUID & token"],
    description: ["UUID v4 yoki tasodifiy maxfiy kalitlar.", "UUID v4 или случайные секретные ключи.", "UUID v4 or random secret keys."],
    fields: [select("kind", ["Turi", "Тип", "Type"], ["uuid-v4", "hex-32", "base64url-32"]), num("count", L.count, "5")],
    action: L.generate,
    run: ({ kind, count }) => ({
      text: Array.from({ length: clamp(count, 1, 100) }, () => {
        if (kind === "uuid-v4") return crypto.randomUUID();
        const bytes = crypto.getRandomValues(new Uint8Array(32));
        return kind === "hex-32" ? hex(bytes) : toBase64(bytes).replace(/\+/g, "-").replace(/\//g, "_").replace(/=/g, "");
      }).join("\n"),
    }),
  },
  {
    id: "hash-identify", category: "security", name: ["Hash turini aniqlash", "Определение типа хеша", "Hash identifier"],
    description: ["CTF uchun: hash qaysi algoritmga o‘xshashini aytadi.", "Для CTF: подсказывает, какой это алгоритм.", "For CTFs: guesses which algorithm a hash came from."],
    fields: [area("5d41402abc4b2a76b9719d911017c592")],
    run: ({ input }) => {
      const value = input.trim();
      const rules: [RegExp, string][] = [[/^\$2[aby]\$\d\d\$.{53}$/, "bcrypt"], [/^\$argon2(id|i|d)\$/, "Argon2"], [/^\$6\$/, "SHA-512 crypt"], [/^\$1\$/, "MD5 crypt"], [/^pbkdf2_sha256\$/, "Django PBKDF2"],
        [/^[a-f\d]{32}$/i, "MD5 / NTLM"], [/^[a-f\d]{40}$/i, "SHA-1"], [/^[a-f\d]{64}$/i, "SHA-256 / SHA3-256"], [/^[a-f\d]{96}$/i, "SHA-384"], [/^[a-f\d]{128}$/i, "SHA-512"]];
      return { text: value ? rules.find(([re]) => re.test(value))?.[1] ?? "unknown" : "" };
    },
  },
  {
    id: "headers", category: "security", name: ["Security header tekshiruvi", "Проверка security-заголовков", "Security header check"],
    description: ["Response header’larni joylang — qaysi himoya yetishmayotganini ko‘rsatadi.", "Вставьте заголовки ответа — покажет, какой защиты не хватает.", "Paste response headers to see which protections are missing."],
    fields: [area("HTTP/2 200\ncontent-type: text/html\nstrict-transport-security: max-age=63072000\nserver: nginx/1.25.1")],
    run: ({ input }) => {
      const found = new Map(input.split("\n").flatMap((line) => { const i = line.indexOf(":"); return i > 0 ? [[line.slice(0, i).trim().toLowerCase(), line.slice(i + 1).trim()] as const] : []; }));
      const rows: [string, string][] = SECURITY_HEADERS.map((name) => [name, found.has(name) ? `✓ ${found.get(name)}` : "✗ missing"]);
      for (const leak of ["server", "x-powered-by"]) if (found.has(leak)) rows.push([leak, `! reveals: ${found.get(leak)}`]);
      return { rows };
    },
  },
];
