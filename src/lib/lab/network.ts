import { area, fail, text } from "./shared";
import type { Tool } from "./types";

function ipToInt(ip: string): number {
  const parts = ip.trim().split(".");
  if (parts.length !== 4 || parts.some((p) => !/^\d{1,3}$/.test(p) || Number(p) > 255)) fail();
  return parts.reduce((n, p) => n * 256 + Number(p), 0);
}
const intToIp = (n: number) => [24, 16, 8, 0].map((shift) => (n >>> shift) & 255).join(".");

const PORTS = "20 FTP data|21 FTP|22 SSH|23 Telnet|25 SMTP|53 DNS|67 DHCP|80 HTTP|88 Kerberos|110 POP3|111 RPC|123 NTP|135 MSRPC|139 NetBIOS|143 IMAP|161 SNMP|389 LDAP|443 HTTPS|445 SMB|465 SMTPS|587 SMTP submission|636 LDAPS|873 rsync|993 IMAPS|995 POP3S|1080 SOCKS|1433 MSSQL|1521 Oracle|2049 NFS|2375 Docker API|3000 dev server|3306 MySQL|3389 RDP|5432 PostgreSQL|5672 RabbitMQ|5900 VNC|6379 Redis|6443 Kubernetes API|8000 dev server|8080 HTTP alt|9000 MinIO|9090 Prometheus|9200 Elasticsearch|11211 Memcached|27017 MongoDB".split("|");
const STATUS = "100 Continue|101 Switching Protocols|200 OK|201 Created|202 Accepted|204 No Content|206 Partial Content|301 Moved Permanently|302 Found|303 See Other|304 Not Modified|307 Temporary Redirect|308 Permanent Redirect|400 Bad Request|401 Unauthorized|403 Forbidden|404 Not Found|405 Method Not Allowed|406 Not Acceptable|408 Request Timeout|409 Conflict|410 Gone|413 Content Too Large|415 Unsupported Media Type|418 I'm a teapot|422 Unprocessable Content|429 Too Many Requests|500 Internal Server Error|501 Not Implemented|502 Bad Gateway|503 Service Unavailable|504 Gateway Timeout".split("|");

const lookup = (list: string[], query: string): [string, string][] =>
  list.filter((entry) => entry.toLowerCase().includes(query.trim().toLowerCase())).map((entry) => {
    const space = entry.indexOf(" ");
    return [entry.slice(0, space), entry.slice(space + 1)];
  });

/** Splits a shell command into words, honouring quotes and line continuations. */
function words(command: string): string[] {
  const matches = command.replace(/\\\r?\n/g, " ").match(/'[^']*'|"(?:\\.|[^"\\])*"|\S+/g) ?? [];
  return matches.map((w) => (w.startsWith("'") ? w.slice(1, -1) : w.startsWith("\"") ? w.slice(1, -1).replace(/\\(["\\$`])/g, "$1") : w));
}

export const networkTools: Tool[] = [
  {
    id: "subnet", category: "network", name: ["Subnet kalkulyatori", "Калькулятор подсетей", "Subnet calculator"],
    description: ["CIDR’dan tarmoq, broadcast va hostlar.", "Сеть, broadcast и хосты по CIDR.", "Network, broadcast and hosts from CIDR."],
    fields: [text("input", ["IP/prefix", "IP/префикс", "IP/prefix"], "192.168.1.10/24")],
    run: ({ input }) => {
      const [ip, prefixText = ""] = input.trim().split("/");
      const prefix = Number(prefixText);
      if (!/^\d{1,2}$/.test(prefixText) || prefix > 32) fail();
      const address = ipToInt(ip);
      const size = 2 ** (32 - prefix);
      const network = Math.floor(address / size) * size;
      const broadcast = network + size - 1;
      const small = prefix >= 31;
      return { rows: [
        ["netmask", intToIp(2 ** 32 - size)], ["wildcard", intToIp(size - 1)], ["network", `${intToIp(network)}/${prefix}`], ["broadcast", intToIp(broadcast)],
        ["first host", intToIp(small ? network : network + 1)], ["last host", intToIp(small ? broadcast : broadcast - 1)], ["usable hosts", String(small ? size : size - 2)],
      ] };
    },
  },
  {
    id: "ip-convert", category: "network", name: ["IPv4 konvertori", "Конвертер IPv4", "IPv4 converter"],
    description: ["IP’ni son, hex va binary ko‘rinishida; private yoki public.", "IP как число, hex и binary; private или public.", "IP as integer, hex and binary; private or public."],
    fields: [text("input", ["IPv4", "IPv4", "IPv4"], "10.0.0.1")],
    run: ({ input }) => {
      const n = ipToInt(input);
      const [a, b] = input.trim().split(".").map(Number);
      const kind = a === 10 || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168) ? "private" : a === 127 ? "loopback" : a === 169 && b === 254 ? "link-local" : a >= 224 ? "multicast / reserved" : "public";
      return { rows: [["decimal", String(n)], ["hex", `0x${n.toString(16).padStart(8, "0")}`], ["binary", n.toString(2).padStart(32, "0").replace(/(.{8})(?=.)/g, "$1.")], ["type", kind]] };
    },
  },
  {
    id: "url-parse", category: "network", name: ["URL inspektor", "Разбор URL", "URL inspector"],
    description: ["URL’ni qismlarga ajratadi va query parametrlarini ko‘rsatadi.", "Разбирает URL на части и параметры.", "Splits a URL into its parts and query parameters."],
    fields: [text("input", ["URL", "URL", "URL"], "https://user@example.com:8443/path?q=lab&page=2#top")],
    run: ({ input }) => {
      let url: URL;
      try { url = new URL(input); } catch { return fail(); }
      const rows: [string, string][] = (["protocol", "username", "hostname", "port", "pathname", "hash"] as const).filter((k) => url[k]).map((k) => [k, url[k]]);
      url.searchParams.forEach((value, key) => rows.push([`?${key}`, value]));
      return { rows };
    },
  },
  {
    id: "curl", category: "network", name: ["cURL → fetch", "cURL → fetch", "cURL → fetch"],
    description: ["cURL buyrug‘ini JavaScript fetch kodiga o‘giradi.", "Превращает команду cURL в код fetch.", "Turns a cURL command into JavaScript fetch code."],
    fields: [area("curl -X POST https://api.example.com/users -H 'Content-Type: application/json' -d '{\"name\":\"Akrom\"}'")],
    run: ({ input }) => {
      const args = words(input.trim());
      if (args[0] !== "curl") fail();
      let url = "", method = "", body: string | undefined;
      const headers: Record<string, string> = {};
      for (let i = 1; i < args.length; i++) {
        const arg = args[i];
        if (arg === "-X" || arg === "--request") method = args[++i] ?? "";
        else if (arg === "-H" || arg === "--header") { const h = args[++i] ?? ""; const c = h.indexOf(":"); if (c > 0) headers[h.slice(0, c)] = h.slice(c + 1).trim(); }
        else if (["-d", "--data", "--data-raw", "--data-binary"].includes(arg)) body = args[++i];
        else if (arg === "-u" || arg === "--user") headers.Authorization = `Basic ${btoa(args[++i] ?? "")}`;
        else if (/^https?:\/\//.test(arg)) url = arg;
      }
      if (!url) fail();
      const options = { method: method || (body === undefined ? "GET" : "POST"), ...(Object.keys(headers).length && { headers }), ...(body !== undefined && { body }) };
      return { text: `const response = await fetch(${JSON.stringify(url)}, ${JSON.stringify(options, null, 2)});\nconst data = await response.text();` };
    },
  },
  {
    id: "user-agent", category: "network", name: ["User-Agent o‘qish", "Разбор User-Agent", "User-Agent parser"],
    description: ["Brauzer, tizim va bot ekanini aniqlaydi.", "Определяет браузер, систему и ботов.", "Detects browser, system and bots."],
    fields: [area("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0 Safari/537.36")],
    run: ({ input }) => {
      const find = (rules: [RegExp, string][]) => rules.find(([re]) => re.test(input))?.[1] ?? "unknown";
      return { rows: [
        ["browser", find([[/Edg\//, "Edge"], [/OPR\//, "Opera"], [/Firefox\//, "Firefox"], [/Chrome\//, "Chrome"], [/Safari\//, "Safari"], [/curl\//, "curl"], [/python/i, "Python client"]])],
        ["system", find([[/Android/, "Android"], [/iPhone|iPad/, "iOS"], [/Windows/, "Windows"], [/Mac OS X/, "macOS"], [/Linux/, "Linux"]])],
        ["bot", /bot|crawl|spider|curl|python|wget/i.test(input) ? "yes" : "no"],
      ] };
    },
  },
  {
    id: "ports", category: "network", name: ["Portlar ma’lumotnomasi", "Справочник портов", "Port reference"],
    description: ["Port raqami yoki servis nomi bo‘yicha qidirish.", "Поиск по номеру порта или сервису.", "Search by port number or service."],
    fields: [text("input", ["Qidiruv", "Поиск", "Search"])],
    run: ({ input }) => ({ rows: lookup(PORTS, input) }),
  },
  {
    id: "http-status", category: "network", name: ["HTTP status kodlari", "Коды HTTP", "HTTP status codes"],
    description: ["Status kod yoki nomi bo‘yicha qidirish.", "Поиск по коду или названию.", "Search by code or name."],
    fields: [text("input", ["Qidiruv", "Поиск", "Search"])],
    run: ({ input }) => ({ rows: lookup(STATUS, input) }),
  },
];
