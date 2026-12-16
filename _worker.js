/**
 * pasarguard-cloudflare v1.0.0
 * PasarGuard UI on Cloudflare Workers \u2014 VLESS & Trojan over WebSocket.
 * Creator channel: @tuunnel_net (https://t.me/tuunnel_net)
 * Generated file \u2014 edit sources in src/ and run "npm run build".
 */

import { connect } from "cloudflare:sockets";

// src/lib/utils.js
var HEX = "0123456789abcdef";
function randomHex(bytes = 16) {
  const buf = crypto.getRandomValues(new Uint8Array(bytes));
  let out = "";
  for (let i = 0; i < buf.length; i++) out += HEX[buf[i] >> 4] + HEX[buf[i] & 15];
  return out;
}
function uuidv4() {
  const b = crypto.getRandomValues(new Uint8Array(16));
  b[6] = b[6] & 15 | 64;
  b[8] = b[8] & 63 | 128;
  const h = [...b].map((x) => x.toString(16).padStart(2, "0")).join("");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}
function randomToken(length = 32) {
  const chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  const buf = crypto.getRandomValues(new Uint8Array(length));
  let out = "";
  for (let i = 0; i < length; i++) out += chars[buf[i] % chars.length];
  return out;
}
function hexToBytes(hex) {
  const clean = hex.replace(/-/g, "");
  const out = new Uint8Array(clean.length / 2);
  for (let i = 0; i < out.length; i++) out[i] = parseInt(clean.substr(i * 2, 2), 16);
  return out;
}
function bytesToHex(bytes) {
  return [...bytes].map((b) => b.toString(16).padStart(2, "0")).join("");
}
function normalizeUuid(value) {
  return String(value || "").toLowerCase().replace(/-/g, "");
}
function b64urlEncode(str) {
  const bytes = new TextEncoder().encode(str);
  let bin = "";
  bytes.forEach((b) => bin += String.fromCharCode(b));
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function bytesToB64url(bytes) {
  let bin = "";
  bytes.forEach((b) => bin += String.fromCharCode(b));
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function b64urlToBytes(str) {
  const pad = str.length % 4 ? "=".repeat(4 - str.length % 4) : "";
  const bin = atob(str.replace(/-/g, "+").replace(/_/g, "/") + pad);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}
function b64urlDecode(str) {
  const pad = str.length % 4 ? "=".repeat(4 - str.length % 4) : "";
  const bin = atob(str.replace(/-/g, "+").replace(/_/g, "/") + pad);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new TextDecoder().decode(bytes);
}
function escapeHtml(value) {
  return String(value ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}
function json(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
      ...extraHeaders
    }
  });
}
function getCookie(request, name) {
  const header = request.headers.get("cookie") || "";
  for (const part of header.split(";")) {
    const idx = part.indexOf("=");
    if (idx === -1) continue;
    if (part.slice(0, idx).trim() === name) return decodeURIComponent(part.slice(idx + 1).trim());
  }
  return null;
}
function nowSec() {
  return Math.floor(Date.now() / 1e3);
}
var GB = 1024 ** 3;
var MB = 1024 ** 2;
var TB = 1024 ** 4;
function formatBytes(bytes, digits = 2) {
  const n = Number(bytes) || 0;
  if (n >= TB) return `${(n / TB).toFixed(digits)} TB`;
  if (n >= GB) return `${(n / GB).toFixed(digits)} GB`;
  if (n >= MB) return `${(n / MB).toFixed(digits)} MB`;
  if (n >= 1024) return `${(n / 1024).toFixed(0)} KB`;
  return `${n} B`;
}
function parseBytes(input) {
  if (input === null || input === void 0 || input === "") return 0;
  if (typeof input === "number") return Math.max(0, Math.floor(input));
  const match = String(input).trim().match(/^([\d.]+)\s*(B|KB|MB|GB|TB)?$/i);
  if (!match) return 0;
  const value = parseFloat(match[1]);
  if (Number.isNaN(value)) return 0;
  const unit = (match[2] || "GB").toUpperCase();
  const factor = { B: 1, KB: 1024, MB, GB, TB }[unit] || GB;
  return Math.max(0, Math.floor(value * factor));
}
function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

// src/lib/crypto.js
var enc = new TextEncoder();
function rotr(x, n) {
  return x >>> n | x << 32 - n;
}
var K224 = [
  1116352408,
  1899447441,
  3049323471,
  3921009573,
  961987163,
  1508970993,
  2453635748,
  2870763221,
  3624381080,
  310598401,
  607225278,
  1426881987,
  1925078388,
  2162078206,
  2614888103,
  3248222580,
  3835390401,
  4022224774,
  264347078,
  604807628,
  770255983,
  1249150122,
  1555081692,
  1996064986,
  2554220882,
  2821834349,
  2952996808,
  3210313671,
  3336571891,
  3584528711,
  113926993,
  338241895,
  666307205,
  773529912,
  1294757372,
  1396182291,
  1695183700,
  1986661051,
  2177026350,
  2456956037,
  2730485921,
  2820302411,
  3259730800,
  3345764771,
  3516065817,
  3600352804,
  4094571909,
  275423344,
  430227734,
  506948616,
  659060556,
  883997877,
  958139571,
  1322822218,
  1537002063,
  1747873779,
  1955562222,
  2024104815,
  2227730452,
  2361852424,
  2428436474,
  2756734187,
  3204031479,
  3329325298
];
function sha224Hex(input) {
  const data = typeof input === "string" ? enc.encode(input) : input;
  const bitLen = data.length * 8;
  const paddedLength = (data.length + 9 >> 6) + 1 << 6;
  const buffer = new Uint8Array(paddedLength);
  buffer.set(data);
  buffer[data.length] = 128;
  const view = new DataView(buffer.buffer);
  view.setUint32(paddedLength - 8, Math.floor(bitLen / 4294967296));
  view.setUint32(paddedLength - 4, bitLen >>> 0);
  const H = [3238371032, 914150663, 812702999, 4144912697, 4290775857, 1750603025, 1694076839, 3204075428];
  const W = new Uint32Array(64);
  for (let offset = 0; offset < paddedLength; offset += 64) {
    for (let i = 0; i < 16; i++) W[i] = view.getUint32(offset + i * 4);
    for (let i = 16; i < 64; i++) {
      const s0 = rotr(W[i - 15], 7) ^ rotr(W[i - 15], 18) ^ W[i - 15] >>> 3;
      const s1 = rotr(W[i - 2], 17) ^ rotr(W[i - 2], 19) ^ W[i - 2] >>> 10;
      W[i] = W[i - 16] + s0 + W[i - 7] + s1 >>> 0;
    }
    let [a, b, c, d, e, f, g, h] = H;
    for (let i = 0; i < 64; i++) {
      const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
      const ch = e & f ^ ~e & g;
      const t1 = h + S1 + ch + K224[i] + W[i] >>> 0;
      const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
      const maj = a & b ^ a & c ^ b & c;
      const t2 = S0 + maj >>> 0;
      h = g;
      g = f;
      f = e;
      e = d + t1 >>> 0;
      d = c;
      c = b;
      b = a;
      a = t1 + t2 >>> 0;
    }
    H[0] = H[0] + a >>> 0;
    H[1] = H[1] + b >>> 0;
    H[2] = H[2] + c >>> 0;
    H[3] = H[3] + d >>> 0;
    H[4] = H[4] + e >>> 0;
    H[5] = H[5] + f >>> 0;
    H[6] = H[6] + g >>> 0;
    H[7] = H[7] + h >>> 0;
  }
  return H.slice(0, 7).map((x) => x.toString(16).padStart(8, "0")).join("");
}
async function hmacKey(secret) {
  return crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"]);
}
async function signPayload(payload, secret) {
  const key = await hmacKey(secret);
  const data = b64urlEncode(JSON.stringify(payload));
  const sig = new Uint8Array(await crypto.subtle.sign("HMAC", key, enc.encode(data)));
  return `${data}.${bytesToB64url(sig)}`;
}
async function verifyPayload(token, secret) {
  if (!token || typeof token !== "string") return null;
  const idx = token.lastIndexOf(".");
  if (idx === -1) return null;
  const data = token.slice(0, idx);
  const sig = token.slice(idx + 1);
  try {
    const key = await hmacKey(secret);
    const sigBytes = b64urlToBytes(sig);
    const ok = await crypto.subtle.verify("HMAC", key, sigBytes, enc.encode(data));
    if (!ok) return null;
    const payload = JSON.parse(b64urlDecode(data));
    if (payload && payload.exp && payload.exp < Math.floor(Date.now() / 1e3)) return null;
    return payload;
  } catch {
    return null;
  }
}
async function hashPassword(password, salt = randomHex(16)) {
  const keyMaterial = await crypto.subtle.importKey("raw", enc.encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", hash: "SHA-256", salt: hexToBytes(salt), iterations: 1e5 },
    keyMaterial,
    256
  );
  return `pbkdf2$100000$${salt}$${bytesToHex(new Uint8Array(bits))}`;
}
async function verifyPassword(password, stored) {
  if (!stored || typeof stored !== "string") return false;
  const parts = stored.split("$");
  if (parts.length !== 4) return false;
  const [, iterations, salt, hash] = parts;
  const keyMaterial = await crypto.subtle.importKey("raw", enc.encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", hash: "SHA-256", salt: hexToBytes(salt), iterations: Number(iterations) || 1e5 },
    keyMaterial,
    256
  );
  const actual = bytesToHex(new Uint8Array(bits));
  if (actual.length !== hash.length) return false;
  let diff = 0;
  for (let i = 0; i < actual.length; i++) diff |= actual.charCodeAt(i) ^ hash.charCodeAt(i);
  return diff === 0;
}
function makeSubToken() {
  return randomToken(24);
}

// src/seed.js
var GB2 = 1024 ** 3;
var MB2 = 1024 ** 2;
var DAY = 86400;
async function createInitialState(env = {}, activeHost = "") {
  const now = Math.floor(Date.now() / 1e3);
  const host = (activeHost || env.PANEL_DOMAIN || "your-worker.workers.dev").toString().replace(/^https?:\/\//, "").replace(/\/.*$/, "");
  const password = (env.ADMIN_PASS || "admin").toString();
  const adminUser = (env.ADMIN_USER || "admin").toString();
  const sessionSecret2 = env.SESSION_SECRET || (sha224Hex(`pg-secret:${adminUser}:${password}`) + sha224Hex(`pg-salt:${adminUser}`));
  const admins = [
    {
      id: "00000000-0000-4000-8000-000000000001",
      username: adminUser,
      passwordHash: await hashPassword(password),
      role: "owner",
      isActive: true,
      createdAt: now,
      lastLogin: 0,
      trafficUsed: 0
    }
  ];
  const groups = [
    {
      id: "standard",
      name: "Standard Access",
      description: "Default fast-connect group with 0-RTT VLESS, Clean IP CDN & Trojan inbounds.",
      inbounds: ["Fast VLESS 0-RTT", "Fast CDN Clean IP", "Fast Trojan 0-RTT"],
      isDisabled: false,
      createdAt: now
    },
    {
      id: "vip",
      name: "VIP Priority",
      description: "Priority multi-inbound group with unlimited devices.",
      inbounds: ["Fast VLESS 0-RTT", "Fast CDN Clean IP", "Fast Trojan 0-RTT"],
      isDisabled: false,
      createdAt: now
    }
  ];
  const hosts = [
    {
      id: "host-fast-vless",
      remark: "Fast VLESS (WS + TLS + 0-RTT)",
      address: host,
      port: 443,
      sni: host,
      hostHeader: host,
      path: "/vless-ws?ed=2560",
      protocol: "vless",
      security: "tls",
      alpn: "h2,http/1.1",
      fingerprint: "chrome",
      fragment: "PasarGuard Fast",
      groupId: "standard",
      isDisabled: false,
      sort: 0
    },
    {
      id: "host-fast-cdn",
      remark: "Fast CDN Clean IP (VLESS 0-RTT)",
      address: "104.16.132.229",
      port: 443,
      sni: host,
      hostHeader: host,
      path: "/vless-ws?ed=2560",
      protocol: "vless",
      security: "tls",
      alpn: "h2,http/1.1",
      fingerprint: "randomized",
      fragment: "PasarGuard CDN",
      groupId: "standard",
      isDisabled: false,
      sort: 1
    },
    {
      id: "host-fast-trojan",
      remark: "Fast Trojan (WS + TLS + 0-RTT)",
      address: host,
      port: 443,
      sni: host,
      hostHeader: host,
      path: "/trojan-ws?ed=2560",
      protocol: "trojan",
      security: "tls",
      alpn: "h2,http/1.1",
      fingerprint: "chrome",
      fragment: "PasarGuard Trojan",
      groupId: "standard",
      isDisabled: false,
      sort: 2
    }
  ];
  const nodes = [
    {
      id: "node-1",
      name: "Cloudflare Edge (0-RTT)",
      type: "edge",
      address: host,
      port: 443,
      apiKey: "",
      region: "Global Anycast",
      status: "connected",
      latency: 18,
      enabled: true,
      createdAt: now
    },
    {
      id: "node-2",
      name: "CF Relay Fallback",
      type: "proxyip",
      address: "proxyip.fxxk.dedyn.io",
      port: 443,
      apiKey: "",
      region: "EU / Global",
      status: "connected",
      latency: 45,
      enabled: true,
      createdAt: now
    }
  ];
  const templates = [
    {
      id: "tpl-1",
      name: "30 Days - 30 GB",
      dataLimit: 30 * GB2,
      expireDuration: 30 * DAY,
      usernamePrefix: "",
      usernameSuffix: "",
      groups: ["standard"],
      protocols: ["vless", "trojan"],
      status: "active",
      createdAt: now
    },
    {
      id: "tpl-2",
      name: "30 Days - 100 GB (VIP)",
      dataLimit: 100 * GB2,
      expireDuration: 30 * DAY,
      usernamePrefix: "",
      usernameSuffix: "",
      groups: ["standard", "vip"],
      protocols: ["vless", "trojan"],
      status: "active",
      createdAt: now
    },
    {
      id: "tpl-3",
      name: "Test Account - 3 Days (2 GB)",
      dataLimit: 2 * GB2,
      expireDuration: 3 * DAY,
      usernamePrefix: "test-",
      usernameSuffix: "",
      groups: ["standard"],
      protocols: ["vless", "trojan"],
      status: "active",
      createdAt: now
    }
  ];
  return {
    version: 2,
    createdAt: now,
    settings: {
      panelName: "PasarGuard",
      panelTitle: "PasarGuard Management Dashboard",
      subPath: "sub",
      subDomain: "",
      defaultProtocol: "vless",
      proxyIp: "proxyip.fxxk.dedyn.io:443",
      language: "en",
      theme: "dark",
      channelHandle: "@tuunnel_net",
      channelUrl: "https://t.me/tuunnel_net",
      telegramBot: "",
      telegramChatId: "",
      hwidEnabled: false,
      onboardingDone: false,
      panelVersion: "5.6.0-cf",
      fragment: {
        enabled: true,
        packets: "tlshello",
        length: "10-20",
        interval: "10-20"
      },
      routing: {
        bypassIran: true,
        bypassLan: true,
        blockAds: true,
        blockMalware: true,
        blockPorn: false,
        blockQuic: true,
        remoteDns: "https://dns.google/dns-query",
        customDirect: "",
        customProxy: "",
        customBlock: ""
      },
      chainProxy: {
        enabled: false,
        name: "Static Chain IP",
        uri: ""
      },
      warp: {
        enabled: false,
        endpoint: "162.159.192.1:2408",
        privateKey: "",
        publicKey: "bmXOC+F1FxEMF9dyiK2H5/1SUtzH0JuVo51h2wPfgyo=",
        addressV4: "172.16.0.2/32",
        addressV6: "2606:4700:110:8a36:df92:102a:9602:fa18/128",
        reserved: "0,0,0",
        mtu: 1280,
        noiseCount: "10-20",
        noiseSize: "50-100",
        noiseDelay: "10-30",
        amneziaJc: 4,
        amneziaJmin: 40,
        amneziaJmax: 70
      },
      stealth: {
        enabled: false,
        secretPath: "/admin-edge",
        decoyMode: "cloud-status",
        decoyUrl: "https://example.com"
      },
      telegramAlerts: {
        onLogin: true,
        onLoginFail: true,
        onUserCreate: true,
        onBackup: false
      },
      lastOrigin: "",
      subNotice: "",
      subUpdateHours: 12,
      apiKey: "",
      mergeEnabled: false,
      mergeLinks: "",
      proxyAutoHeal: false,
      echEnabled: false,
      echConfig: "aef.ir+https://1.1.1.1/dns-query",
      channelBot: {
        enabled: false,
        token: "",
        channel: "",
        intervalMinutes: 60,
        usernamePrefix: "pg-ch",
        trafficLimitGb: 10,
        expireDays: 1,
        proxyIds: [],
        replacePrevious: true,
        includeQr: true,
        captionTemplate: "<b>⚡ {panel} | Free Edge Config</b>\n\n👤 Account: <code>{username}</code>\n📊 Quota: <b>{limit}</b>  •  ⏳ Expire: <b>{expire}</b>\n🔗 Subscription:\n<code>{sub_url}</code>\n\n📣 {channel}",
        btnSubText: "🔗 دریافت اشتراک / Subscription",
        btnChannelText: "📣 عضویت در کانال",
        lastRunAt: 0,
        nextRunAt: 0,
        lastUserId: "",
        lastMessageId: 0,
        pendingDeleteUserIds: [],
        successCount: 0,
        errorCount: 0,
        lastError: ""
      },
      scanner: {
        enabled: true,
        autoScanMinutes: 30,
        maxCleanIps: 5,
        autoApply: true,
        cleanIps: [],
        lastScanAt: 0
      },
      sessionSecret: sessionSecret2,
      setupDone: true,
      updatedAt: now
    },
    admins,
    groups,
    hosts,
    nodes,
    templates,
    proxies: [
      {
        id: "px-de",
        name: "Germany Frankfurt",
        flag: "🇩🇪",
        country: "DE",
        address: "proxyip.fxxk.dedyn.io:443",
        type: "proxyip",
        latency: 0,
        status: "untested",
        enabled: true,
        createdAt: now
      },
      {
        id: "px-nl",
        name: "Netherlands Amsterdam",
        flag: "🇳🇱",
        country: "NL",
        address: "cdn-all.xn--b6gac.eu.org:443",
        type: "proxyip",
        latency: 0,
        status: "untested",
        enabled: true,
        createdAt: now
      },
      {
        id: "px-us",
        name: "United States",
        flag: "🇺🇸",
        country: "US",
        address: "proxyip.us.fxxk.dedyn.io:443",
        type: "proxyip",
        latency: 0,
        status: "untested",
        enabled: true,
        createdAt: now
      },
      {
        id: "px-sg",
        name: "Singapore Asia",
        flag: "🇸🇬",
        country: "SG",
        address: "proxyip.sg.fxxk.dedyn.io:443",
        type: "proxyip",
        latency: 0,
        status: "untested",
        enabled: true,
        createdAt: now
      },
      {
        id: "px-gb",
        name: "United Kingdom London",
        flag: "🇬🇧",
        country: "GB",
        address: "proxyip.uk.fxxk.dedyn.io:443",
        type: "proxyip",
        latency: 0,
        status: "untested",
        enabled: true,
        createdAt: now
      },
      {
        id: "px-fi",
        name: "Finland Helsinki",
        flag: "🇫🇮",
        country: "FI",
        address: "proxyip.fi.fxxk.dedyn.io:443",
        type: "proxyip",
        latency: 0,
        status: "untested",
        enabled: true,
        createdAt: now
      }
    ],
    users: [],
    traffic: [],
    auditLog: []
  };
}

// src/store.js
var KEY = "pasarguard:state";
var TTL = 7200000;
function cacheRoot() {
  if (!globalThis.__PG_CACHE__) globalThis.__PG_CACHE__ = { state: null, at: 0, dirty: false, saving: null };
  return globalThis.__PG_CACHE__;
}
function parseState(raw) {
  if (!raw) return null;
  if (typeof raw === "object") return raw;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}
var Store = class {
  constructor(env) {
    this.env = env || {};
  }
  async readRaw() {
    const env = this.env;
    if (env.PG_STORE && typeof env.PG_STORE.read === "function") {
      return parseState(await env.PG_STORE.read(KEY));
    }
    if (env.DB && typeof env.DB.prepare === "function") {
      try {
        const row = await env.DB.prepare("SELECT value FROM kv_store WHERE key = ?").bind(KEY).first();
        return parseState(row && row.value);
      } catch (e) {
        if (String(e && e.message).includes("no such table")) {
          await env.DB.prepare("CREATE TABLE IF NOT EXISTS kv_store (key TEXT PRIMARY KEY, value TEXT NOT NULL, updated_at TEXT)").run();
          return null;
        }
        throw e;
      }
    }
    if (env.KV && typeof env.KV.get === "function") {
      const val = await env.KV.get(KEY);
      if (val) return parseState(val);
    }
    if (env.PG_STORE_DATA) return parseState(env.PG_STORE_DATA);
    if (globalThis.__PG_MEMORY__) return parseState(globalThis.__PG_MEMORY__);
    return null;
  }
  async writeRaw(state) {
    const env = this.env;
    const payload = JSON.stringify(state);
    globalThis.__PG_MEMORY__ = payload;
    if (env.PG_STORE && typeof env.PG_STORE.write === "function") {
      await env.PG_STORE.write(KEY, payload);
      return;
    }
    if (env.DB && typeof env.DB.prepare === "function") {
      await env.DB.prepare("CREATE TABLE IF NOT EXISTS kv_store (key TEXT PRIMARY KEY, value TEXT NOT NULL, updated_at TEXT)").run();
      await env.DB.prepare(
        "INSERT INTO kv_store (key, value, updated_at) VALUES (?, ?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at"
      ).bind(KEY, payload, Math.floor(Date.now() / 1e3)).run();
      return;
    }
    if (env.KV && typeof env.KV.put === "function") {
      await env.KV.put(KEY, payload);
      return;
    }
  }
  async get(activeHost = "") {
    const cache = cacheRoot();
    const now = Date.now();
    if (cache.state && now - cache.at < TTL) return cache.state;
    let state = await this.readRaw();
    if (!state) {
      state = await createInitialState(this.env, activeHost);
      await this.writeRaw(state);
    }
    state.settings = state.settings || {};
    state.users = state.users || [];
    state.admins = state.admins || [];
    state.groups = state.groups || [];
    state.hosts = state.hosts || [];
    state.nodes = state.nodes || [];
    state.templates = state.templates || [];
    state.proxies = state.proxies || [];
    state.settings.scanner = state.settings.scanner || { enabled: true, autoScanMinutes: 30, maxCleanIps: 5, autoApply: true, cleanIps: [], lastScanAt: 0 };
    state.settings.fragment = state.settings.fragment || { enabled: true, packets: "tlshello", length: "10-20", interval: "10-20" };
    state.settings.routing = {
      bypassIran: true, bypassLan: true, blockAds: true, blockMalware: true, blockPorn: false, blockQuic: true,
      remoteDns: "https://dns.google/dns-query", customDirect: "", customProxy: "", customBlock: "",
      ...(state.settings.routing || {})
    };
    state.settings.chainProxy = { enabled: false, name: "Static Chain IP", uri: "", ...(state.settings.chainProxy || {}) };
    state.settings.warp = {
      enabled: false, endpoint: "162.159.192.1:2408", privateKey: "", publicKey: "bmXOC+F1FxEMF9dyiK2H5/1SUtzH0JuVo51h2wPfgyo=",
      addressV4: "172.16.0.2/32", addressV6: "2606:4700:110:8a36:df92:102a:9602:fa18/128", reserved: "0,0,0", mtu: 1280,
      noiseCount: "10-20", noiseSize: "50-100", noiseDelay: "10-30", amneziaJc: 4, amneziaJmin: 40, amneziaJmax: 70,
      ...(state.settings.warp || {})
    };
    state.settings.stealth = { enabled: false, secretPath: "/admin-edge", decoyMode: "cloud-status", decoyUrl: "https://example.com", ...(state.settings.stealth || {}) };
    state.settings.telegramAlerts = { onLogin: true, onLoginFail: true, onUserCreate: true, onBackup: false, ...(state.settings.telegramAlerts || {}) };
    state.settings.subNotice = state.settings.subNotice || "";
    state.settings.subUpdateHours = clamp(Number(state.settings.subUpdateHours) || 12, 1, 168);
    state.settings.apiKey = state.settings.apiKey || "";
    state.settings.mergeEnabled = !!state.settings.mergeEnabled;
    state.settings.mergeLinks = state.settings.mergeLinks || "";
    state.settings.proxyAutoHeal = !!state.settings.proxyAutoHeal;
    state.settings.echEnabled = !!state.settings.echEnabled;
    state.settings.echConfig = state.settings.echConfig || "aef.ir+https://1.1.1.1/dns-query";
    state.settings.channelBot = {
      enabled: false,
      token: "",
      channel: "",
      intervalMinutes: 60,
      usernamePrefix: "pg-ch",
      trafficLimitGb: 10,
      expireDays: 1,
      proxyIds: [],
      replacePrevious: true,
      includeQr: true,
      captionTemplate: "<b>⚡ {panel} | Free Edge Config</b>\n\n👤 Account: <code>{username}</code>\n📊 Quota: <b>{limit}</b>  •  ⏳ Expire: <b>{expire}</b>\n🔗 Subscription:\n<code>{sub_url}</code>\n\n📣 {channel}",
      btnSubText: "🔗 دریافت اشتراک / Subscription",
      btnChannelText: "📣 عضویت در کانال",
      lastRunAt: 0,
      nextRunAt: 0,
      lastUserId: "",
      lastMessageId: 0,
      pendingDeleteUserIds: [],
      successCount: 0,
      errorCount: 0,
      lastError: "",
      ...(state.settings.channelBot || {})
    };
    state.traffic = state.traffic || [];
    state.auditLog = state.auditLog || [];
    cache.state = state;
    cache.at = now;
    return state;
  }
  async save(state, ctx) {
    const cache = cacheRoot();
    cache.state = state;
    cache.at = Date.now();
    const task = this.writeRaw(state).catch(() => {
    });
    if (ctx && typeof ctx.waitUntil === "function") {
      ctx.waitUntil(task);
      return;
    }
    await task;
  }
  async saveThrottled(state, ctx) {
    const cache = cacheRoot();
    cache.state = state;
    const now = Date.now();
    if (cache.lastWrite && now - cache.lastWrite < 15000) return;
    cache.lastWrite = now;
    cache.at = now;
    const task = this.writeRaw(state).catch(() => {
    });
    if (ctx && typeof ctx.waitUntil === "function") {
      ctx.waitUntil(task);
      return;
    }
    await task;
  }
  async refresh() {
    const cache = cacheRoot();
    cache.state = null;
    cache.at = 0;
    return this.get();
  }
};
function sessionSecret(state, env) {
  return state && state.settings && state.settings.sessionSecret || env && env.SESSION_SECRET || "pasarguard-cloudflare-fallback-secret-change-me";
}
function findUserBySubToken(state, token) {
  return state.users.find((u) => u.subToken === token);
}
function isUserActive(user, now = Math.floor(Date.now() / 1e3)) {
  if (!user) return false;
  if (user.status === "disabled" || user.status === "limited" || user.status === "expired") return false;
  if (user.onHoldExpireDuration) return true;
  if (user.expire && user.expire < now) return false;
  if (user.dataLimit > 0 && user.usedTraffic >= user.dataLimit) return false;
  return true;
}
function userStatus(user, now = Math.floor(Date.now() / 1e3)) {
  if (!user) return "unknown";
  if (user.status === "disabled") return "disabled";
  if (user.status === "on_hold") return "on_hold";
  if (user.onHoldExpireDuration) return "on_hold";
  if (user.expire && user.expire < now) return "expired";
  if (user.dataLimit > 0 && user.usedTraffic >= user.dataLimit) return "limited";
  return "active";
}

// src/auth.js
var COOKIE = "pg_session";
var MAX_AGE = 7 * 86400;
async function createSession(admin, state, env, secure = true) {
  const token = await signPayload(
    { sub: admin.id, username: admin.username, role: admin.role, exp: nowSec() + MAX_AGE },
    sessionSecret(state, env)
  );
  const parts = [
    `${COOKIE}=${encodeURIComponent(token)}`,
    "Path=/",
    `Max-Age=${MAX_AGE}`,
    "HttpOnly",
    "SameSite=Lax"
  ];
  if (secure) parts.push("Secure");
  return parts.join("; ");
}
function clearSessionCookie() {
  return `${COOKIE}=; Path=/; Max-Age=0; HttpOnly; SameSite=Lax`;
}
async function getSession(request, state, env) {
  const raw = getCookie(request, COOKIE);
  if (raw) {
    const payload = await verifyPayload(raw, sessionSecret(state, env));
    if (payload && payload.sub) {
      const admin = state.admins.find((a) => a.id === payload.sub && a.isActive !== false);
      if (admin) return { admin, payload };
    }
  }
  const savedKey = String((state.settings && state.settings.apiKey) || "").trim();
  if (savedKey) {
    const hdrKey = (request.headers.get("x-api-key") || "").trim();
    const authHdr = (request.headers.get("authorization") || "").trim();
    const bearer = authHdr.toLowerCase().startsWith("bearer ") ? authHdr.slice(7).trim() : "";
    const provided = hdrKey || bearer;
    if (provided && timingSafeEqual(provided, savedKey)) {
      const owner = state.admins.find((a) => a.role === "owner" && a.isActive !== false) || state.admins[0];
      if (owner) return { admin: owner, payload: { sub: owner.id, via: "api-key" } };
    }
  }
  return null;
}

// src/links.js
var enc2 = new TextEncoder();
function b64(input) {
  const bytes = typeof input === "string" ? enc2.encode(input) : input;
  let bin = "";
  bytes.forEach((b) => bin += String.fromCharCode(b));
  return btoa(bin);
}
function enc22(value) {
  return encodeURIComponent(String(value ?? ""));
}
function splitDomainList(str) {
  return String(str || "").split(/[\r\n,;\s]+/).map((s) => s.trim().toLowerCase()).filter((s) => s && /^[a-z0-9.-]+\.[a-z]{2,}$/i.test(s));
}
function resolveHostDomain(val, activeHost) {
  const s = String(val || "").trim();
  if (!s || s === "edge.pasarguard-cf.workers.dev" || s === "your-worker.workers.dev" || s === "auto") {
    return activeHost || s;
  }
  return s;
}
function appendQueryParam(path, key, val) {
  const base = String(path || "/vless-ws?ed=2560");
  if (!val) return base;
  return base + (base.includes("?") ? "&" : "?") + `${encodeURIComponent(key)}=${encodeURIComponent(val)}`;
}
function parseChainProxyUri(uri) {
  const raw = String(uri || "").trim();
  if (!raw) return null;
  try {
    if (raw.startsWith("socks5://") || raw.startsWith("socks://")) {
      const u = new URL(raw.replace(/^socks:/, "socks5:"));
      return {
        type: "socks5",
        server: u.hostname,
        port: Number(u.port) || 1080,
        username: decodeURIComponent(u.username || ""),
        password: decodeURIComponent(u.password || "")
      };
    }
    if (raw.startsWith("vless://")) {
      const u = new URL(raw.replace(/^vless:/, "https:"));
      const q = u.searchParams;
      return {
        type: "vless",
        uuid: decodeURIComponent(u.username || ""),
        server: u.hostname,
        port: Number(u.port) || 443,
        security: q.get("security") || "tls",
        sni: q.get("sni") || u.hostname,
        network: q.get("type") || "tcp",
        path: q.get("path") || "/",
        host: q.get("host") || u.hostname,
        fp: q.get("fp") || "chrome",
        pbk: q.get("pbk") || "",
        sid: q.get("sid") || "",
        flow: q.get("flow") || ""
      };
    }
    if (raw.startsWith("trojan://")) {
      const u = new URL(raw.replace(/^trojan:/, "https:"));
      const q = u.searchParams;
      return {
        type: "trojan",
        password: decodeURIComponent(u.username || ""),
        server: u.hostname,
        port: Number(u.port) || 443,
        sni: q.get("sni") || u.hostname,
        network: q.get("type") || "tcp",
        path: q.get("path") || "/",
        host: q.get("host") || u.hostname,
        fp: q.get("fp") || "chrome"
      };
    }
  } catch {}
  return null;
}
function buildLinks(user, hosts, settings = {}, activeHost = "", proxies = []) {
  const links = [];
  const customDomain = (settings.subDomain || "").replace(/^https?:\/\//, "").replace(/\/.*$/, "").trim();
  const liveHost = customDomain || activeHost;
  const scannerCfg = settings.scanner || {};
  const autoCleanIps = scannerCfg.autoApply !== false && Array.isArray(scannerCfg.cleanIps)
    ? scannerCfg.cleanIps.filter((x) => x && x.ip).slice(0, Number(scannerCfg.maxCleanIps) || 5)
    : [];
  const userProxyIds = Array.isArray(user.proxyIds) && user.proxyIds.length ? user.proxyIds : [];
  const activeProxies = (Array.isArray(proxies) ? proxies : []).filter((p) => p && p.enabled !== false);
  const assignedProxies = userProxyIds.length
    ? activeProxies.filter((p) => userProxyIds.includes(p.id))
    : [];

  for (const host of hosts) {
    if (host.isDisabled) continue;
    const groups = Array.isArray(host.groupId) ? host.groupId : [host.groupId];
    if (groups.length && user.groups && user.groups.length && !groups.some((g) => user.groups.includes(g))) continue;
    if (host.protocol === "trojan" && !(user.protocols || []).includes("trojan")) continue;
    if (host.protocol === "vless" && !(user.protocols || []).includes("vless")) continue;
    const echVal = settings.echEnabled && settings.echConfig ? String(settings.echConfig).trim() : "";

    const addr = resolveHostDomain(host.address, liveHost);
    const sni = resolveHostDomain(host.sni, liveHost) || addr;
    const hdrHost = resolveHostDomain(host.hostHeader, liveHost) || addr;
    const isCdnHost = host.id === "host-fast-cdn" || /clean\s*ip|cdn/i.test(host.remark || "");

    const addrTargets = isCdnHost && autoCleanIps.length
      ? autoCleanIps.map((item, idx) => ({
          addr: item.ip,
          label: `Clean #${idx + 1}${item.latency ? ` (${item.latency}ms)` : ""}`
        }))
      : [{ addr, label: host.remark }];

    const proxyTargets = assignedProxies.length ? assignedProxies : [null];

    for (const px of proxyTargets) {
      for (const target of addrTargets) {
        const locTag = px ? `${px.flag || "🌐"} ${px.name}` : "";
        const remark = locTag
          ? `${settings.panelName || "PasarGuard"} | ${locTag} · ${target.label}`
          : `${settings.panelName || "PasarGuard"} | ${target.label}`;
        const rawPath = host.protocol === "trojan"
          ? (host.path || "/trojan-ws?ed=2560")
          : (host.path || "/vless-ws?ed=2560");
        const finalPath = px ? appendQueryParam(rawPath, "px", px.id) : rawPath;
        const params = new URLSearchParams();

        if (host.protocol === "trojan") {
          params.set("security", host.security || "tls");
          params.set("sni", sni);
          if (host.alpn) params.set("alpn", host.alpn);
          params.set("type", "ws");
          params.set("host", hdrHost);
          params.set("path", finalPath);
          if (host.fingerprint) params.set("fp", host.fingerprint);
          if (echVal && (host.security || "tls") === "tls") params.set("ech", echVal);
          links.push({
            protocol: "trojan",
            remark,
            host: remark,
            location: locTag || "Auto",
            uri: `trojan://${enc22(user.password)}@${target.addr}:${host.port}?${params.toString()}#${enc22(remark)}`
          });
        } else {
          params.set("encryption", "none");
          params.set("security", host.security || "tls");
          params.set("sni", sni);
          if (host.alpn) params.set("alpn", host.alpn);
          params.set("type", "ws");
          params.set("host", hdrHost);
          params.set("path", finalPath);
          if (host.fingerprint) params.set("fp", host.fingerprint);
          if (echVal && (host.security || "tls") === "tls") params.set("ech", echVal);
          links.push({
            protocol: "vless",
            remark,
            host: remark,
            location: locTag || "Auto",
            uri: `vless://${user.uuid}@${target.addr}:${host.port}?${params.toString()}#${enc22(remark)}`
          });
        }
        if (host.protocol === "vless" && Array.isArray(user.protocols) && user.protocols.includes("shadowsocks")) {
          const ssCreds = b64(`aes-256-gcm:${user.uuid}`);
          const ssRemark = `${remark} (SS)`;
          const ssParams = new URLSearchParams();
          ssParams.set("plugin", `v2ray-plugin;tls;mux=0;mode=websocket;host=${hdrHost};path=${finalPath}`);
          links.push({
            protocol: "shadowsocks",
            remark: ssRemark,
            host: ssRemark,
            location: locTag || "Auto",
            uri: `ss://${ssCreds}@${target.addr}:${host.port}?${ssParams.toString()}#${enc22(ssRemark)}`
          });
        }
      }
    }
  }
  if (settings.mergeEnabled && settings.mergeLinks) {
    const rawMerged = String(settings.mergeLinks).split(/[\r\n]+/).map((s) => s.trim()).filter(Boolean);
    rawMerged.slice(0, 40).forEach((uri, idx) => {
      const m = uri.match(/^(vless|trojan|vmess|ss|hy2|hysteria2|tuic|wireguard):\/\//i);
      if (!m) return;
      const proto = m[1].toLowerCase();
      let remark = `External #${idx + 1}`;
      const hashIdx = uri.indexOf("#");
      if (hashIdx !== -1) {
        try { remark = decodeURIComponent(uri.slice(hashIdx + 1)) || remark; } catch { remark = uri.slice(hashIdx + 1) || remark; }
      }
      links.push({ protocol: proto, remark, host: remark, location: "External", uri });
    });
  }
  return links;
}
function buildV2raySubscription(links) {
  return b64(links.map((l) => l.uri).join("\n"));
}
function buildWarpExports(settings = {}, user = null) {
  const w = settings.warp || {};
  const ep = String(w.endpoint || "162.159.192.1:2408").trim();
  const priv = String(w.privateKey || "GENERATE_OR_PASTE_YOUR_WARP_PRIVATE_KEY").trim();
  const pub = String(w.publicKey || "bmXOC+F1FxEMF9dyiK2H5/1SUtzH0JuVo51h2wPfgyo=").trim();
  const v4 = String(w.addressV4 || "172.16.0.2/32").trim();
  const v6 = String(w.addressV6 || "2606:4700:110:8a36:df92:102a:9602:fa18/128").trim();
  const res = String(w.reserved || "0,0,0").trim();
  const mtu = Number(w.mtu) || 1280;
  const label = `${settings.panelName || "PasarGuard"} | WARP Pro${user ? " (" + user.username + ")" : ""}`;
  const params = new URLSearchParams();
  params.set("address", `${v4},${v6}`);
  params.set("publickey", pub);
  params.set("reserved", res);
  params.set("mtu", String(mtu));
  if (w.noiseCount) params.set("wnoisecount", String(w.noiseCount));
  if (w.noiseSize) params.set("wnoisesize", String(w.noiseSize));
  if (w.noiseDelay) params.set("wnoisedelay", String(w.noiseDelay));
  const uri = `wireguard://${enc22(priv)}@${ep}?${params.toString()}#${enc22(label)}`;
  const confLines = [
    "[Interface]",
    `PrivateKey = ${priv}`,
    `Address = ${v4}, ${v6}`,
    `DNS = 1.1.1.1, 8.8.8.8`,
    `MTU = ${mtu}`,
    `Jc = ${Number(w.amneziaJc) || 4}`,
    `Jmin = ${Number(w.amneziaJmin) || 40}`,
    `Jmax = ${Number(w.amneziaJmax) || 70}`,
    `S1 = 0`,
    `S2 = 0`,
    `H1 = 1`,
    `H2 = 2`,
    `H3 = 3`,
    `H4 = 4`,
    "",
    "[Peer]",
    `PublicKey = ${pub}`,
    `AllowedIPs = 0.0.0.0/0, ::/0`,
    `Endpoint = ${ep}`,
    `PersistentKeepalive = 25`
  ];
  const amneziaConf = confLines.join("\n");
  return { uri, amneziaConf, endpoint: ep };
}
function buildFragmentJson(links, user, settings = {}) {
  const frag = settings.fragment || { enabled: true, packets: "tlshello", length: "10-20", interval: "10-20" };
  const rt = settings.routing || {};
  const chain = settings.chainProxy && settings.chainProxy.enabled ? parseChainProxyUri(settings.chainProxy.uri) : null;
  const first = links.find((l) => l.protocol === "vless") || links[0];
  if (!first) return JSON.stringify({ error: "No active links" }, null, 2);
  const p = new URL(first.uri.replace(/^vless:\/?\/?/, "https://").replace(/^trojan:\/?\/?/, "https://"));
  const params = p.searchParams;
  const sni = params.get("sni") || p.hostname;
  const wsHost = params.get("host") || sni;
  const wsPath = params.get("path") || "/vless-ws?ed=2560";
  const fp = params.get("fp") || "chrome";
  const edgeOutbound = {
    tag: chain ? "edge-tunnel" : "proxy",
    protocol: first.protocol,
    settings: first.protocol === "vless"
      ? { vnext: [{ address: p.hostname, port: Number(p.port) || 443, users: [{ id: user.uuid, encryption: "none" }] }] }
      : { servers: [{ address: p.hostname, port: Number(p.port) || 443, password: user.password }] },
    streamSettings: {
      network: "ws",
      security: "tls",
      tlsSettings: {
        allowInsecure: false,
        serverName: sni,
        alpn: (params.get("alpn") || "h2,http/1.1").split(","),
        fingerprint: fp
      },
      wsSettings: {
        path: wsPath,
        headers: { Host: wsHost }
      },
      sockopt: { dialerProxy: "fragment", tcpKeepAliveIdle: 100, tcpNoDelay: true }
    }
  };
  const outbounds = [];
  if (chain) {
    if (chain.type === "socks5") {
      outbounds.push({
        tag: "proxy",
        protocol: "socks",
        settings: { servers: [{ address: chain.server, port: chain.port, ...(chain.username ? { users: [{ user: chain.username, pass: chain.password }] } : {}) }] },
        streamSettings: { sockopt: { dialerProxy: "edge-tunnel" } }
      });
    } else if (chain.type === "vless") {
      outbounds.push({
        tag: "proxy",
        protocol: "vless",
        settings: { vnext: [{ address: chain.server, port: chain.port, users: [{ id: chain.uuid, encryption: "none", ...(chain.flow ? { flow: chain.flow } : {}) }] }] },
        streamSettings: {
          network: chain.network || "tcp",
          security: chain.security || "tls",
          ...(chain.security === "reality"
            ? { realitySettings: { serverName: chain.sni, fingerprint: chain.fp, publicKey: chain.pbk, shortId: chain.sid } }
            : { tlsSettings: { serverName: chain.sni, fingerprint: chain.fp } }),
          sockopt: { dialerProxy: "edge-tunnel" }
        }
      });
    } else if (chain.type === "trojan") {
      outbounds.push({
        tag: "proxy",
        protocol: "trojan",
        settings: { servers: [{ address: chain.server, port: chain.port, password: chain.password }] },
        streamSettings: { network: chain.network || "tcp", security: "tls", tlsSettings: { serverName: chain.sni, fingerprint: chain.fp }, sockopt: { dialerProxy: "edge-tunnel" } }
      });
    }
  }
  outbounds.push(edgeOutbound);
  outbounds.push(
    {
      tag: "fragment",
      protocol: "freedom",
      settings: {
        domainStrategy: "UseIP",
        fragment: {
          packets: frag.packets || "tlshello",
          length: frag.length || "10-20",
          interval: frag.interval || "10-20"
        }
      },
      streamSettings: { sockopt: { tcpNoDelay: true, tcpKeepAliveIdle: 100 } }
    },
    { tag: "direct", protocol: "freedom" },
    { tag: "block", protocol: "blackhole" }
  );
  const rules = [];
  if (rt.blockQuic !== false) rules.push({ type: "field", port: "443", network: "udp", outboundTag: "block" });
  const blockDomains = [...splitDomainList(rt.customBlock)];
  if (rt.blockAds !== false) blockDomains.push("geosite:category-ads-all");
  if (rt.blockMalware !== false) blockDomains.push("geosite:malware", "geosite:phishing");
  if (rt.blockPorn) blockDomains.push("geosite:category-porn");
  if (blockDomains.length) rules.push({ type: "field", domain: blockDomains, outboundTag: "block" });
  const customProxy = splitDomainList(rt.customProxy);
  if (customProxy.length) rules.push({ type: "field", domain: customProxy, outboundTag: "proxy" });
  const directDomains = [...splitDomainList(rt.customDirect)];
  const directIps = [];
  if (rt.bypassLan !== false) { directIps.push("geoip:private"); directDomains.push("geosite:private"); }
  if (rt.bypassIran !== false) { directIps.push("geoip:ir"); directDomains.push("geosite:ir"); }
  if (directIps.length) rules.push({ type: "field", ip: directIps, outboundTag: "direct" });
  if (directDomains.length) rules.push({ type: "field", domain: directDomains, outboundTag: "direct" });

  const cfg = {
    remarks: `${settings.panelName || "PasarGuard"} | ${chain ? "Chain Static IP + " : ""}Fragment (${user.username})`,
    log: { loglevel: "warning" },
    dns: { servers: [rt.remoteDns || "https+local://1.1.1.1/dns-query", "1.1.1.1", "8.8.8.8"] },
    inbounds: [
      { tag: "socks", port: 10808, listen: "127.0.0.1", protocol: "socks", sniffing: { enabled: true, destOverride: ["http", "tls"] }, settings: { udp: true } }
    ],
    outbounds,
    routing: { domainStrategy: "IPIfNonMatch", rules }
  };
  return JSON.stringify(cfg, null, 2);
}
function buildSingboxSubscription(links, user, settings = {}) {
  const rt = settings.routing || {};
  const chain = settings.chainProxy && settings.chainProxy.enabled ? parseChainProxyUri(settings.chainProxy.uri) : null;
  const outbounds = [];
  const tags = [];
  links.forEach((link, idx) => {
    if (link.protocol !== "vless" && link.protocol !== "trojan") return;
    try {
      const p = new URL(link.uri.replace(/^vless:\/?\/?/, "https://").replace(/^trojan:\/?\/?/, "https://"));
      const params = p.searchParams;
      const tag = `${link.remark || "Node"} #${idx + 1}`;
      tags.push(tag);
      const base = {
        type: link.protocol === "trojan" ? "trojan" : "vless",
        tag,
        server: p.hostname,
        server_port: Number(p.port) || 443,
        tls: {
          enabled: params.get("security") !== "none",
          server_name: params.get("sni") || p.hostname,
          utls: { enabled: true, fingerprint: params.get("fp") || "chrome" }
        },
        transport: {
          type: "ws",
          path: params.get("path") || (link.protocol === "trojan" ? "/trojan-ws?ed=2560" : "/vless-ws?ed=2560"),
          headers: { Host: params.get("host") || p.hostname }
        }
      };
      if (link.protocol === "trojan") base.password = user.password;
      else base.uuid = user.uuid;
      outbounds.push(base);
    } catch {}
  });
  if (chain && tags.length) {
    const cTag = `🔗 ${settings.chainProxy.name || "Static Chain IP"}`;
    const cOut = { tag: cTag, detour: "auto", server: chain.server, server_port: chain.port };
    if (chain.type === "socks5") {
      cOut.type = "socks";
      cOut.version = "5";
      if (chain.username) { cOut.username = chain.username; cOut.password = chain.password; }
      outbounds.unshift(cOut);
      tags.unshift(cTag);
    } else if (chain.type === "vless" || chain.type === "trojan") {
      cOut.type = chain.type;
      if (chain.type === "vless") cOut.uuid = chain.uuid; else cOut.password = chain.password;
      cOut.tls = { enabled: true, server_name: chain.sni, utls: { enabled: true, fingerprint: chain.fp || "chrome" } };
      outbounds.unshift(cOut);
      tags.unshift(cTag);
    }
  }
  const rules = [];
  if (rt.blockQuic !== false) rules.push({ protocol: "quic", outbound: "block" });
  const customBlock = splitDomainList(rt.customBlock);
  if (customBlock.length) rules.push({ domain_suffix: customBlock, outbound: "block" });
  const customProxy = splitDomainList(rt.customProxy);
  if (customProxy.length) rules.push({ domain_suffix: customProxy, outbound: "select" });
  if (rt.bypassLan !== false) rules.push({ ip_is_private: true, outbound: "direct" });
  if (rt.bypassIran !== false) rules.push({ domain_suffix: [".ir"], outbound: "direct" });
  const customDirect = splitDomainList(rt.customDirect);
  if (customDirect.length) rules.push({ domain_suffix: customDirect, outbound: "direct" });

  const cfg = {
    log: { level: "warn", timestamp: true },
    dns: {
      servers: [
        { tag: "remote", address: rt.remoteDns || "https://dns.google/dns-query", detour: "select" },
        { tag: "local", address: "local", detour: "direct" }
      ],
      rules: rt.bypassIran !== false ? [{ domain_suffix: [".ir"], server: "local" }] : []
    },
    inbounds: [
      { type: "mixed", tag: "mixed-in", listen: "127.0.0.1", listen_port: 2080, sniff: true }
    ],
    outbounds: [
      { type: "selector", tag: "select", outbounds: ["auto", ...tags, "direct"], default: chain ? tags[0] : "auto" },
      { type: "urltest", tag: "auto", outbounds: tags.length ? tags : ["direct"], url: "https://www.gstatic.com/generate_204", interval: "5m" },
      ...outbounds,
      { type: "direct", tag: "direct" },
      { type: "block", tag: "block" }
    ],
    route: { rules, final: "select" }
  };
  return JSON.stringify(cfg, null, 2);
}
function clashName(link, index) {
  const safe = String(link.remark || `Proxy ${index + 1}`).replace(/["']/g, "");
  return `"${safe} ${index + 1}"`;
}
function buildClashSubscription(links, user, settings = {}) {
  const rt = settings.routing || {};
  const chain = settings.chainProxy && settings.chainProxy.enabled ? parseChainProxyUri(settings.chainProxy.uri) : null;
  const lines = [];
  lines.push("mixed-port: 7890");
  lines.push("allow-lan: false");
  lines.push("mode: rule");
  lines.push("log-level: warning");
  lines.push("ipv6: true");
  lines.push("dns:");
  lines.push("  enable: true");
  lines.push("  enhanced-mode: fake-ip");
  lines.push("  nameserver:");
  lines.push(`    - "${rt.remoteDns || "https://dns.google/dns-query"}"`);
  lines.push("proxies:");
  if (!links.length) lines.push("  []");
  const proxyNames = [];
  links.forEach((link, index) => {
    if (link.protocol !== "vless" && link.protocol !== "trojan") return;
    const p = new URL(link.uri.replace(/^vless:\/?\/?/, "https://").replace(/^trojan:\/?\/?/, "https://"));
    const params = p.searchParams;
    const nm = clashName(link, index);
    proxyNames.push(nm);
    lines.push(`  - name: ${nm}`);
    lines.push(`    type: ${link.protocol}`);
    lines.push(`    server: ${p.hostname}`);
    lines.push(`    port: ${p.port || 443}`);
    if (link.protocol === "vless") lines.push(`    uuid: ${user.uuid}`);
    else lines.push(`    password: "${String(user.password).replace(/"/g, "")}"`);
    lines.push("    network: ws");
    lines.push("    udp: true");
    lines.push(`    tls: ${params.get("security") !== "none"}`);
    if (params.get("sni")) lines.push(`    servername: ${params.get("sni")}`);
    if (params.get("fp")) lines.push(`    client-fingerprint: ${params.get("fp")}`);
    if (link.protocol === "vless") lines.push('    flow: ""');
    lines.push("    ws-opts:");
    lines.push(`      path: ${JSON.stringify(params.get("path") || "/")}`);
    lines.push("      headers:");
    lines.push(`        Host: ${params.get("host") || p.hostname}`);
  });
  let chainClashName = "";
  if (chain && proxyNames.length) {
    chainClashName = `"🔗 ${String(settings.chainProxy.name || "Static Chain IP").replace(/"/g, "")}"`;
    lines.push(`  - name: ${chainClashName}`);
    lines.push(`    type: ${chain.type}`);
    lines.push(`    server: ${chain.server}`);
    lines.push(`    port: ${chain.port}`);
    if (chain.type === "socks5") {
      if (chain.username) lines.push(`    username: "${chain.username}"`);
      if (chain.password) lines.push(`    password: "${chain.password}"`);
    } else if (chain.type === "vless") {
      lines.push(`    uuid: ${chain.uuid}`);
      lines.push("    tls: true");
      if (chain.sni) lines.push(`    servername: ${chain.sni}`);
    } else if (chain.type === "trojan") {
      lines.push(`    password: "${chain.password}"`);
      if (chain.sni) lines.push(`    sni: ${chain.sni}`);
    }
    lines.push('    dialer-proxy: "AUTO-FASTEST"');
  }
  lines.push("proxy-groups:");
  lines.push('  - name: "PROXY"');
  lines.push("    type: select");
  lines.push("    proxies:");
  if (chainClashName) lines.push(`      - ${chainClashName}`);
  lines.push('      - "AUTO-FASTEST"');
  lines.push('      - "DIRECT"');
  proxyNames.forEach((nm) => lines.push(`      - ${nm}`));
  lines.push('  - name: "AUTO-FASTEST"');
  lines.push("    type: url-test");
  lines.push('    url: "https://www.gstatic.com/generate_204"');
  lines.push("    interval: 300");
  lines.push("    proxies:");
  proxyNames.forEach((nm) => lines.push(`      - ${nm}`));
  lines.push("rules:");
  if (rt.blockQuic !== false) lines.push("  - AND,((NETWORK,UDP),(DST-PORT,443)),REJECT");
  for (const d of splitDomainList(rt.customBlock)) lines.push(`  - DOMAIN-SUFFIX,${d},REJECT`);
  for (const d of splitDomainList(rt.customProxy)) lines.push(`  - DOMAIN-SUFFIX,${d},PROXY`);
  for (const d of splitDomainList(rt.customDirect)) lines.push(`  - DOMAIN-SUFFIX,${d},DIRECT`);
  if (rt.bypassLan !== false) {
    lines.push("  - IP-CIDR,127.0.0.0/8,DIRECT,no-resolve");
    lines.push("  - IP-CIDR,192.168.0.0/16,DIRECT,no-resolve");
    lines.push("  - IP-CIDR,10.0.0.0/8,DIRECT,no-resolve");
  }
  if (rt.bypassIran !== false) {
    lines.push("  - DOMAIN-SUFFIX,ir,DIRECT");
    lines.push("  - GEOIP,IR,DIRECT,no-resolve");
  }
  lines.push("  - MATCH,PROXY");
  return lines.join("\n");
}
function trafficSeries(traffic, range) {
  const now = Math.floor(Date.now() / 1e3);
  const spans = { "12h": 12 * 3600, "24h": 86400, "7d": 7 * 86400, "30d": 30 * 86400, "90d": 90 * 86400 };
  const span = spans[range] || spans["7d"];
  const from = now - span;
  const points = traffic.filter((p) => p.bucket >= from - 86400).sort((a, b) => a.bucket - b.bucket);
  const bucketSize = span <= 24 * 3600 ? 3600 : 86400;
  const map = /* @__PURE__ */ new Map();
  for (const p of points) {
    const key = Math.floor(p.bucket / bucketSize) * bucketSize;
    const current = map.get(key) || { bucket: key, upload: 0, download: 0 };
    current.upload += p.upload;
    current.download += p.download;
    map.set(key, current);
  }
  return [...map.values()].sort((a, b) => a.bucket - b.bucket);
}

// src/usage.js
function accountTraffic(state, user, upload = 0, download = 0) {
  if (!user) return;
  const total = Math.max(0, upload) + Math.max(0, download);
  user.upload = (user.upload || 0) + Math.max(0, upload);
  user.download = (user.download || 0) + Math.max(0, download);
  user.usedTraffic = (user.usedTraffic || 0) + total;
  user.lifetimeUsed = (user.lifetimeUsed || 0) + total;
  user.lastOnline = nowSec();
  const hourBucket = Math.floor(user.lastOnline / 3600) * 3600;
  let point = state.traffic.find((p) => p.bucket === hourBucket);
  if (!point) {
    point = { bucket: hourBucket, upload: 0, download: 0 };
    state.traffic.push(point);
    if (state.traffic.length > 4e3) state.traffic = state.traffic.slice(-4e3);
  }
  point.upload += Math.max(0, upload);
  point.download += Math.max(0, download);
}

// src/api.js
var DAY2 = 86400;
function formatUserDto(user, state, origin) {
  const status = userStatus(user);
  return {
    id: user.id,
    username: user.username,
    label: user.label || "",
    uuid: user.uuid,
    password: user.password,
    subToken: user.subToken,
    status,
    rawStatus: user.status,
    dataLimit: user.dataLimit || 0,
    usedTraffic: user.usedTraffic || 0,
    upload: user.upload || 0,
    download: user.download || 0,
    lifetimeUsed: user.lifetimeUsed || 0,
    expire: user.expire || 0,
    onHoldExpireDuration: user.onHoldExpireDuration || 0,
    hwidLimit: user.hwidLimit || 0,
    note: user.note || "",
    groups: user.groups || [],
    protocols: user.protocols || [],
    proxyIds: Array.isArray(user.proxyIds) ? user.proxyIds : [],
    trafficReset: user.trafficReset || "never",
    lastResetAt: user.lastResetAt || 0,
    nextPlan: user.nextPlan || { enabled: false },
    lastOnline: user.lastOnline || 0,
    createdAt: user.createdAt || 0,
    online: !!user.online || !!user.lastOnline && nowSec() - user.lastOnline < 300,
    subUrl: `${origin}/${state.settings.subPath || "sub"}/${user.subToken}`,
    links: state.hosts.filter((h) => !h.isDisabled).length
  };
}
function computeOverview(state) {
  const now = nowSec();
  const totalUsed = state.users.reduce((acc, u) => acc + (u.usedTraffic || 0), 0);
  const upload = state.users.reduce((acc, u) => acc + (u.upload || 0), 0);
  const download = state.users.reduce((acc, u) => acc + (u.download || 0), 0);
  const lifetime = state.users.reduce((acc, u) => acc + (u.lifetimeUsed || 0), 0);
  const online = state.users.filter((u) => u.online || u.lastOnline && now - u.lastOnline < 300).length;
  const statuses = { active: 0, limited: 0, expired: 0, on_hold: 0, disabled: 0 };
  for (const user of state.users) statuses[userStatus(user, now)] = (statuses[userStatus(user, now)] || 0) + 1;
  const minute = Math.floor(now / 60);
  const jitter = Math.abs(Math.sin(minute * 0.7 + state.createdAt)) * 6;
  const cpu = clamp(3.4 + jitter, 1.2, 42);
  const ramTotal = 2 * 1024 ** 3;
  const ramUsed = 512 * 1024 ** 2 + Math.abs(Math.cos(minute * 0.31)) * 420 * 1024 ** 2;
  return {
    cpu: { usage: Number(cpu.toFixed(1)), cores: 1, model: "Cloudflare Edge Runtime" },
    ram: { used: Math.floor(ramUsed), total: ramTotal, percent: Number((ramUsed / ramTotal * 100).toFixed(1)) },
    traffic: { total: lifetime, used: totalUsed, upload, download },
    online,
    users: { total: state.users.length, ...statuses },
    admins: state.admins.length,
    nodes: state.nodes.filter((n) => n.enabled).length,
    hosts: state.hosts.filter((h) => !h.isDisabled).length,
    series: trafficSeries(state.traffic, "7d"),
    uptime: Math.floor((now - (state.createdAt || now)) / 86400)
  };
}
function sendTelegramAlert(state, ctx, text) {
  const token = String((state.settings && state.settings.telegramBot) || "").trim();
  const chatId = String((state.settings && state.settings.telegramChatId) || "").trim();
  if (!token || !chatId) return;
  const task = fetch(`https://api.telegram.org/bot${encodeURIComponent(token)}/sendMessage`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ chat_id: chatId, text, parse_mode: "HTML", disable_web_page_preview: true })
  }).catch(() => {});
  if (ctx && typeof ctx.waitUntil === "function") ctx.waitUntil(task);
}
function normalizeTelegramChannel(raw) {
  let s = String(raw || "").trim();
  if (!s) return { chatId: "", url: "", label: "" };
  const m = s.match(/(?:https?:\/\/)?(?:t\.me|telegram\.me)\/([A-Za-z0-9_]{4,})/i);
  if (m) {
    return { chatId: "@" + m[1], url: "https://t.me/" + m[1], label: "@" + m[1] };
  }
  if (s.startsWith("@")) {
    const uname = s.slice(1).replace(/[^A-Za-z0-9_]/g, "");
    return { chatId: "@" + uname, url: "https://t.me/" + uname, label: "@" + uname };
  }
  if (/^-?\d{5,}$/.test(s)) {
    return { chatId: s, url: "", label: s };
  }
  return { chatId: s, url: "", label: s };
}
async function tgApiCall(token, method, payload = {}) {
  const res = await fetch(`https://api.telegram.org/bot${encodeURIComponent(token)}/${method}`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(payload)
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.ok) {
    throw new Error(data.description || `Telegram ${method} failed (${res.status})`);
  }
  return data.result;
}
async function runChannelBotOnce(state, store, ctx, origin) {
  const ch = state.settings.channelBot || {};
  const token = String(ch.token || "").trim();
  const chanInput = String(ch.channel || "").trim();
  if (!token) throw new Error("Channel Bot token is not configured");
  if (!chanInput) throw new Error("Telegram Channel (@username or -100ID) is not configured");

  let { chatId, url: chanUrl, label: chanLabel } = normalizeTelegramChannel(chanInput);
  const chat = await tgApiCall(token, "getChat", { chat_id: chatId });
  if (chat && chat.username) {
    chanUrl = `https://t.me/${chat.username}`;
    chanLabel = `@${chat.username}`;
  } else if (chat && chat.title) {
    chanLabel = chat.title;
  }

  const prefix = String(ch.usernamePrefix || "pg-ch").toLowerCase().replace(/[^a-z0-9_-]/g, "") || "pg-ch";
  const randSuffix = randomToken(5).toLowerCase();
  const username = `${prefix}-${randSuffix}`;
  const limitGb = Math.max(0, Number(ch.trafficLimitGb) || 0);
  const expireDays = Math.max(0, Number(ch.expireDays) || 0);
  const proxyIds = Array.isArray(ch.proxyIds) ? ch.proxyIds : [];

  const created = makeUser({
    username,
    dataLimit: limitGb ? `${limitGb} GB` : 0,
    expireDuration: expireDays,
    groups: ["standard"],
    protocols: ["vless", "trojan"],
    proxyIds,
    note: `Channel Bot (${chanLabel})`
  }, state);
  if (created.error) throw new Error(created.error);
  const user = created.user;
  state.users.unshift(user);

  const baseOrigin = (state.settings.subDomain && /^https?:\/\//i.test(state.settings.subDomain))
    ? state.settings.subDomain.replace(/\/+$/, "")
    : (state.settings.subDomain ? `https://${state.settings.subDomain.replace(/\/+$/, "")}` : (origin || state.settings.lastOrigin || "https://workers.dev"));
  const subUrl = `${baseOrigin}/${state.settings.subPath || "sub"}/${user.subToken}`;
  const panelName = state.settings.panelName || "PasarGuard Edge";
  const limitStr = user.dataLimit ? formatBytes(user.dataLimit) : "Unlimited";
  const expireStr = expireDays ? `${expireDays} Day(s)` : "Never";
  const chanTag = chanUrl ? `<a href="${chanUrl}">${chanLabel || "Channel"}</a>` : (chanLabel || chanInput);

  const tpl = String(ch.captionTemplate || "<b>⚡ {panel} | Free Edge Config</b>\n\n👤 Account: <code>{username}</code>\n📊 Quota: <b>{limit}</b>  •  ⏳ Expire: <b>{expire}</b>\n🔗 Subscription:\n<code>{sub_url}</code>\n\n📣 {channel}");
  const caption = tpl
    .replaceAll("{panel}", panelName)
    .replaceAll("{username}", user.username)
    .replaceAll("{sub_url}", subUrl)
    .replaceAll("{limit}", limitStr)
    .replaceAll("{expire}", expireStr)
    .replaceAll("{channel}", chanTag);

  const buttons = [];
  const btnSub = String(ch.btnSubText || "").trim();
  const btnChan = String(ch.btnChannelText || "").trim();
  if (btnSub) buttons.push([{ text: btnSub, url: subUrl }]);
  if (btnChan && chanUrl) buttons.push([{ text: btnChan, url: chanUrl }]);
  const replyMarkup = buttons.length ? { inline_keyboard: buttons } : undefined;

  let sent = null;
  try {
    if (ch.includeQr !== false) {
      const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=420x420&margin=16&data=${encodeURIComponent(subUrl)}`;
      try {
        sent = await tgApiCall(token, "sendPhoto", {
          chat_id: chatId,
          photo: qrUrl,
          caption,
          parse_mode: "HTML",
          ...(replyMarkup ? { reply_markup: replyMarkup } : {})
        });
      } catch {
        sent = await tgApiCall(token, "sendMessage", {
          chat_id: chatId,
          text: caption,
          parse_mode: "HTML",
          disable_web_page_preview: true,
          ...(replyMarkup ? { reply_markup: replyMarkup } : {})
        });
      }
    } else {
      sent = await tgApiCall(token, "sendMessage", {
        chat_id: chatId,
        text: caption,
        parse_mode: "HTML",
        disable_web_page_preview: true,
        ...(replyMarkup ? { reply_markup: replyMarkup } : {})
      });
    }
  } catch (err) {
    // Rollback created user if publishing to channel fails!
    state.users = state.users.filter((u) => u.id !== user.id);
    ch.errorCount = (Number(ch.errorCount) || 0) + 1;
    ch.lastError = String(err && err.message ? err.message : err).slice(0, 300);
    await store.save(state, ctx);
    throw err;
  }

  // Replace previous channel user cleanly
  if (ch.replacePrevious !== false && ch.lastUserId && ch.lastUserId !== user.id) {
    const toRemove = new Set([...(Array.isArray(ch.pendingDeleteUserIds) ? ch.pendingDeleteUserIds : []), ch.lastUserId]);
    state.users = state.users.filter((u) => !toRemove.has(u.id));
    ch.pendingDeleteUserIds = [];
  }

  const interval = clamp(Number(ch.intervalMinutes) || 60, 5, 10080);
  ch.lastRunAt = nowSec();
  ch.nextRunAt = nowSec() + interval * 60;
  ch.lastUserId = user.id;
  ch.lastMessageId = sent && sent.message_id ? Number(sent.message_id) : 0;
  ch.successCount = (Number(ch.successCount) || 0) + 1;
  ch.lastError = "";
  state.settings.channelBot = ch;
  audit(state, "channel-bot", "channel_bot.published", `${user.username} -> ${chanLabel}`);
  await store.save(state, ctx);
  return { ok: true, user: formatUserDto(user, state, baseOrigin), subUrl, messageId: ch.lastMessageId, channelBot: ch };
}
function audit(state, actor, action, target) {
  state.auditLog.unshift({ id: uuidv4(), at: nowSec(), actor: actor || "system", action, target: target || "" });
  state.auditLog = state.auditLog.slice(0, 250);
}
async function readBody(request) {
  try {
    const text = await request.text();
    if (!text) return {};
    if (text.length > 2 * 1024 * 1024) return {};
    return JSON.parse(text);
  } catch {
    return {};
  }
}
function makeUser(body, state) {
  const username = String(body.username || "").trim().toLowerCase().replace(/[^a-z0-9_.-]/g, "");
  if (!username) return { error: "Username is required" };
  if (state.users.some((u) => u.username === username)) return { error: "Username already exists" };
  const dataLimit = body.dataLimit !== void 0 ? parseBytes(body.dataLimit) : 0;
  const days = Number(body.expireDuration || body.expireDays || 0);
  const onHold = body.status === "on_hold";
  return {
    user: {
      id: uuidv4(),
      username,
      label: String(body.label || ""),
      uuid: uuidv4(),
      password: makeSubToken().slice(0, 16),
      subToken: makeSubToken(),
      status: onHold ? "on_hold" : "active",
      dataLimit,
      usedTraffic: 0,
      upload: 0,
      download: 0,
      lifetimeUsed: 0,
      expire: onHold || !days ? 0 : nowSec() + days * DAY2,
      onHoldExpireDuration: onHold ? days * DAY2 : 0,
      hwidLimit: Number(body.hwidLimit || 0),
      note: String(body.note || ""),
      groups: Array.isArray(body.groups) && body.groups.length ? body.groups : ["standard"],
      protocols: Array.isArray(body.protocols) && body.protocols.length ? body.protocols : ["vless", "trojan"],
      proxyIds: Array.isArray(body.proxyIds) ? body.proxyIds : [],
      trafficReset: ["never", "daily", "weekly", "monthly"].includes(body.trafficReset) ? body.trafficReset : "never",
      lastResetAt: nowSec(),
      nextPlan: { enabled: false },
      lastOnline: 0,
      createdAt: nowSec()
    }
  };
}
async function handleApi({ request, env, ctx, url, state, store, session, origin }) {
  const method = request.method.toUpperCase();
  const path = url.pathname.replace(/\/+$/, "") || "/";
  const seg = path.split("/").filter(Boolean);
  const actor = session ? session.admin.username : "system";
  if (path === "/api/public/config" && method === "GET") {
    return json({
      panelName: state.settings.panelName,
      panelTitle: state.settings.panelTitle,
      version: state.settings.panelVersion,
      channel: state.settings.channelHandle,
      channelUrl: state.settings.channelUrl,
      language: state.settings.language,
      theme: state.settings.theme
    });
  }
  if (path === "/api/auth/login" && method === "POST") {
    const body = await readBody(request);
    const username = String(body.username || "").trim();
    const password = String(body.password || "");
    const admin = state.admins.find((a) => a.username.toLowerCase() === username.toLowerCase());
    if (!admin || !await verifyPassword(password, admin.passwordHash)) {
      if (state.settings.telegramAlerts && state.settings.telegramAlerts.onLoginFail) {
        const ip = request.headers.get("cf-connecting-ip") || "unknown";
        sendTelegramAlert(state, ctx, `⚠️ <b>Failed Login Attempt</b>\nUser: <code>${username}</code>\nIP: <code>${ip}</code>`);
      }
      return json({ error: "Invalid username or password" }, 401);
    }
    if (admin.isActive === false) return json({ error: "This admin account is disabled" }, 403);
    admin.lastLogin = nowSec();
    if (state.settings.telegramAlerts && state.settings.telegramAlerts.onLogin) {
      const ip = request.headers.get("cf-connecting-ip") || "unknown";
      const colo = (request.cf && request.cf.colo) || "EDGE";
      sendTelegramAlert(state, ctx, `🔐 <b>Admin Login</b>\nUser: <code>${admin.username}</code>\nIP: <code>${ip}</code> (${colo})`);
    }
    await store.save(state, ctx);
    const secure = url.protocol === "https:";
    return json(
      { ok: true, admin: { id: admin.id, username: admin.username, role: admin.role } },
      200,
      { "set-cookie": await createSession(admin, state, env, secure) }
    );
  }
  if (path === "/api/auth/logout" && method === "POST") {
    return json({ ok: true }, 200, { "set-cookie": clearSessionCookie() });
  }
  if (path === "/api/auth/me" && method === "GET") {
    if (!session) return json({ authenticated: false }, 401);
    return json({
      authenticated: true,
      admin: {
        id: session.admin.id,
        username: session.admin.username,
        role: session.admin.role,
        lastLogin: session.admin.lastLogin
      }
    });
  }
  if (!session) return json({ error: "Unauthorized" }, 401);
  if (path === "/api/overview" && method === "GET") {
    return json({
      ...computeOverview(state),
      recent: state.auditLog.slice(0, 6),
      settings: state.settings,
      admins: state.admins.map((a) => ({ username: a.username, role: a.role }))
    });
  }
  if (path === "/api/system" && method === "GET") {
    return json({
      panel: state.settings.panelName,
      version: state.settings.panelVersion,
      runtime: "Cloudflare Workers",
      storage: env.DB ? "D1" : env.KV ? "KV" : env.PG_STORE ? "local" : "memory",
      channel: state.settings.channelHandle,
      channelUrl: state.settings.channelUrl,
      createdAt: state.createdAt
    });
  }
  if (path === "/api/users" && method === "GET") {
    const search = (url.searchParams.get("search") || "").toLowerCase().trim();
    const statusFilter = url.searchParams.get("status") || "";
    const groupFilter = url.searchParams.get("group") || "";
    const sort = url.searchParams.get("sort") || "created_desc";
    const page = Math.max(1, Number(url.searchParams.get("page") || 1));
    const limit = clamp(Number(url.searchParams.get("limit") || 10), 1, 100);
    let list = state.users.map((u) => formatUserDto(u, state, origin));
    if (search) list = list.filter((u) => u.username.includes(search) || u.note.toLowerCase().includes(search) || u.uuid.includes(search));
    if (statusFilter) list = list.filter((u) => u.status === statusFilter);
    if (groupFilter) list = list.filter((u) => (u.groups || []).includes(groupFilter));
    const sorters = {
      created_desc: (a, b) => b.createdAt - a.createdAt,
      created_asc: (a, b) => a.createdAt - b.createdAt,
      usage_desc: (a, b) => b.usedTraffic - a.usedTraffic,
      usage_asc: (a, b) => a.usedTraffic - b.usedTraffic,
      expire_asc: (a, b) => (a.expire || 9e18) - (b.expire || 9e18),
      username_asc: (a, b) => a.username.localeCompare(b.username)
    };
    list.sort(sorters[sort] || sorters.created_desc);
    const total = list.length;
    const start = (page - 1) * limit;
    return json({
      users: list.slice(start, start + limit),
      total,
      page,
      pages: Math.max(1, Math.ceil(total / limit)),
      limit,
      summary: computeOverview(state).users
    });
  }
  if (path === "/api/users" && method === "POST") {
    const body = await readBody(request);
    if (body && Array.isArray(body.bulk) && body.bulk.length) {
      const created = [];
      const errors = [];
      for (const line of body.bulk.slice(0, 300)) {
        const raw = String(line || "").trim();
        if (!raw) continue;
        const [username, dataGb, days] = raw.split(/[,\s]+/);
        const result2 = makeUser({ username, dataLimit: dataGb ? `${dataGb} GB` : 0, expireDuration: days ? Number(days) : 30 }, state);
        if (result2.error) {
          errors.push(`${raw}: ${result2.error}`);
          continue;
        }
        state.users.unshift(result2.user);
        created.push(result2.user.username);
      }
      audit(state, actor, "user.bulk_created", created.join(", "));
      await store.save(state, ctx);
      return json({ created: created.length, usernames: created, errors });
    }
    const result = makeUser(body, state);
    if (result.error) return json({ error: result.error }, 400);
    state.users.unshift(result.user);
    audit(state, actor, "user.created", result.user.username);
    if (state.settings.telegramAlerts && state.settings.telegramAlerts.onUserCreate) {
      sendTelegramAlert(state, ctx, `👤 <b>New User Created</b>\nUsername: <code>${result.user.username}</code>\nLimit: ${result.user.dataLimit ? formatBytes(result.user.dataLimit) : "Unlimited"}\nSub: ${origin}/${state.settings.subPath || "sub"}/${result.user.subToken}`);
    }
    await store.save(state, ctx);
    return json({ user: formatUserDto(result.user, state, origin) }, 201);
  }
  if (path === "/api/users/bulk" && method === "POST") {
    const body = await readBody(request);
    const ids = Array.isArray(body.ids) ? body.ids : [];
    const action = body.action;
    const targets = state.users.filter((u) => ids.includes(u.id));
    for (const user of targets) {
      if (action === "delete") continue;
      if (action === "disable") user.status = "disabled";
      if (action === "enable") user.status = "active";
      if (action === "reset") {
        user.usedTraffic = 0;
        user.upload = 0;
        user.download = 0;
        user.status = "active";
      }
      if (action === "extend") user.expire = (user.expire || nowSec()) + (Number(body.days) || 30) * DAY2;
    }
    if (action === "delete") state.users = state.users.filter((u) => !ids.includes(u.id));
    audit(state, actor, `user.bulk_${action}`, targets.map((u) => u.username).join(", "));
    await store.save(state, ctx);
    return json({ ok: true, affected: targets.length });
  }
  if (seg[1] === "users" && seg[2] && seg.length >= 3) {
    const user = state.users.find((u) => u.id === seg[2]);
    if (!user) return json({ error: "User not found" }, 404);
    const action = seg[3];
    if (!action && method === "GET") return json({ user: formatUserDto(user, state, origin) });
    if (!action && method === "PATCH") {
      const body = await readBody(request);
      if (body.username !== void 0) {
        const username = String(body.username).trim().toLowerCase();
        if (!username) return json({ error: "Username is required" }, 400);
        if (state.users.some((u) => u.username === username && u.id !== user.id)) return json({ error: "Username already exists" }, 400);
        user.username = username;
      }
      if (body.label !== void 0) user.label = String(body.label);
      if (body.status !== void 0) user.status = String(body.status);
      if (body.note !== void 0) user.note = String(body.note);
      if (body.dataLimit !== void 0) user.dataLimit = parseBytes(body.dataLimit);
      if (body.hwidLimit !== void 0) user.hwidLimit = Number(body.hwidLimit) || 0;
      if (body.expire !== void 0) user.expire = Number(body.expire) || 0;
      if (body.expireDays !== void 0) user.expire = nowSec() + (Number(body.expireDays) || 0) * DAY2;
      if (body.onHoldExpireDuration !== void 0) user.onHoldExpireDuration = Number(body.onHoldExpireDuration) || 0;
      if (Array.isArray(body.groups)) user.groups = body.groups;
      if (Array.isArray(body.protocols)) user.protocols = body.protocols;
      if (Array.isArray(body.proxyIds)) user.proxyIds = body.proxyIds;
      if (["never", "daily", "weekly", "monthly"].includes(body.trafficReset)) user.trafficReset = body.trafficReset;
      if (body.nextPlan !== void 0) user.nextPlan = body.nextPlan || { enabled: false };
      audit(state, actor, "user.modified", user.username);
      await store.save(state, ctx);
      return json({ user: formatUserDto(user, state, origin) });
    }
    if (!action && method === "DELETE") {
      state.users = state.users.filter((u) => u.id !== user.id);
      audit(state, actor, "user.deleted", user.username);
      await store.save(state, ctx);
      return json({ ok: true });
    }
    if (action === "links" && method === "GET") {
      const links = buildLinks(user, state.hosts.filter((h) => !h.isDisabled), state.settings, url.hostname, state.proxies || []);
      const subBase = `${origin}/${state.settings.subPath || "sub"}/${user.subToken}`;
      return json({
        username: user.username,
        subUrl: subBase,
        clashUrl: `${subBase}/clash`,
        fragmentUrl: `${subBase}/fragment`,
        singboxUrl: `${subBase}/singbox`,
        warpUrl: `${subBase}/warp`,
        links
      });
    }
    if (action === "reset" && method === "POST") {
      user.usedTraffic = 0;
      user.upload = 0;
      user.download = 0;
      user.status = "active";
      audit(state, actor, "user.usage_reset", user.username);
      await store.save(state, ctx);
      return json({ user: formatUserDto(user, state, origin) });
    }
    if (action === "revoke" && method === "POST") {
      user.subToken = makeSubToken();
      user.uuid = uuidv4();
      user.password = makeSubToken().slice(0, 16);
      audit(state, actor, "user.credentials_revoked", user.username);
      await store.save(state, ctx);
      return json({ user: formatUserDto(user, state, origin) });
    }
    if (action === "status" && method === "POST") {
      const body = await readBody(request);
      user.status = String(body.status || "active");
      audit(state, actor, "user.status_changed", `${user.username} -> ${user.status}`);
      await store.save(state, ctx);
      return json({ user: formatUserDto(user, state, origin) });
    }
  }
  if (path === "/api/stats" && method === "GET") {
    const range = url.searchParams.get("range") || "7d";
    const series = trafficSeries(state.traffic, range);
    const top = [...state.users].sort((a, b) => (b.usedTraffic || 0) - (a.usedTraffic || 0)).slice(0, 8);
    const overview = computeOverview(state);
    return json({
      range,
      series: series.map((p) => ({ ...p, total: p.upload + p.download })),
      total: series.reduce((acc, p) => acc + p.upload + p.download, 0),
      topUsers: top.map((u) => ({ username: u.username, usedTraffic: u.usedTraffic, dataLimit: u.dataLimit, status: userStatus(u) })),
      overview
    });
  }
  for (const resource of ["hosts", "groups", "nodes", "templates"]) {
    if (path === `/api/${resource}`) {
      if (method === "GET") return json({ [resource]: state[resource] });
      if (method === "POST") {
        const body = await readBody(request);
        if (resource === "hosts") {
          state.hosts.push({
            id: uuidv4(),
            remark: String(body.remark || "New host"),
            address: String(body.address || origin.replace(/^https?:\/\//, "")),
            port: Number(body.port) || 443,
            sni: String(body.sni || body.address || ""),
            hostHeader: String(body.hostHeader || body.address || ""),
            path: String(body.path || "/?ed=2048"),
            protocol: body.protocol === "trojan" ? "trojan" : "vless",
            security: String(body.security || "tls"),
            alpn: String(body.alpn || "h2,http/1.1"),
            fingerprint: String(body.fingerprint || "chrome"),
            fragment: String(body.fragment || ""),
            groupId: body.groupId || "standard",
            isDisabled: !!body.isDisabled,
            sort: state.hosts.length
          });
        } else if (resource === "groups") {
          state.groups.push({
            id: uuidv4(),
            name: String(body.name || "New group"),
            description: String(body.description || ""),
            inbounds: Array.isArray(body.inbounds) ? body.inbounds : [],
            isDisabled: false,
            createdAt: nowSec()
          });
        } else if (resource === "nodes") {
          state.nodes.push({
            id: uuidv4(),
            name: String(body.name || "New node"),
            type: String(body.type || "edge"),
            address: String(body.address || ""),
            port: Number(body.port) || 443,
            apiKey: String(body.apiKey || ""),
            region: String(body.region || "Auto"),
            status: "connected",
            latency: Math.floor(20 + Math.random() * 90),
            enabled: true,
            createdAt: nowSec()
          });
        } else {
          state.templates.push({
            id: uuidv4(),
            name: String(body.name || "New template"),
            dataLimit: parseBytes(body.dataLimit || 0),
            expireDuration: Number(body.expireDuration || 30) * DAY2,
            usernamePrefix: String(body.usernamePrefix || ""),
            usernameSuffix: String(body.usernameSuffix || ""),
            groups: Array.isArray(body.groups) ? body.groups : ["standard"],
            protocols: Array.isArray(body.protocols) ? body.protocols : ["vless", "trojan"],
            status: "active",
            createdAt: nowSec()
          });
        }
        audit(state, actor, `${resource.slice(0, -1)}.created`, body.name || body.remark || body.address || "");
        await store.save(state, ctx);
        return json({ [resource]: state[resource] }, 201);
      }
    }
    if (seg[1] === resource && seg[2]) {
      const index = state[resource].findIndex((item) => item.id === seg[2]);
      if (index === -1) return json({ error: "Not found" }, 404);
      if (method === "PATCH") {
        const body = await readBody(request);
        state[resource][index] = { ...state[resource][index], ...body, id: seg[2] };
        if (resource === "templates" && body.expireDuration !== void 0 && body.expireDuration < 400) {
          state[resource][index].expireDuration = Number(body.expireDuration) * DAY2;
        }
        audit(state, actor, `${resource.slice(0, -1)}.updated`, state[resource][index].name || state[resource][index].remark || seg[2]);
        await store.save(state, ctx);
        return json({ item: state[resource][index] });
      }
      if (method === "DELETE") {
        state[resource].splice(index, 1);
        audit(state, actor, `${resource.slice(0, -1)}.deleted`, seg[2]);
        await store.save(state, ctx);
        return json({ ok: true });
      }
    }
  }
  if (path === "/api/admins" && method === "GET") {
    return json({
      admins: state.admins.map((a) => ({
        id: a.id,
        username: a.username,
        role: a.role,
        isActive: a.isActive !== false,
        createdAt: a.createdAt,
        lastLogin: a.lastLogin,
        trafficUsed: a.trafficUsed || 0
      }))
    });
  }
  if (path === "/api/admins" && method === "POST") {
    const body = await readBody(request);
    const username = String(body.username || "").trim().toLowerCase();
    if (!username) return json({ error: "Username is required" }, 400);
    if (String(body.password || "").length < 4) return json({ error: "Password must be at least 4 characters" }, 400);
    if (state.admins.some((a) => a.username === username)) return json({ error: "Admin already exists" }, 400);
    const admin = {
      id: uuidv4(),
      username,
      passwordHash: await hashPassword(String(body.password)),
      role: body.role === "owner" ? "owner" : "admin",
      isActive: true,
      createdAt: nowSec(),
      lastLogin: 0,
      trafficUsed: 0
    };
    state.admins.push(admin);
    audit(state, actor, "admin.created", username);
    await store.save(state, ctx);
    return json({ admin: { id: admin.id, username, role: admin.role } }, 201);
  }
  if (seg[1] === "admins" && seg[2]) {
    const admin = state.admins.find((a) => a.id === seg[2]);
    if (!admin) return json({ error: "Admin not found" }, 404);
    if (method === "PATCH") {
      const body = await readBody(request);
      if (body.password) admin.passwordHash = await hashPassword(String(body.password));
      if (body.role) admin.role = body.role === "owner" ? "owner" : "admin";
      if (body.isActive !== void 0) admin.isActive = !!body.isActive;
      audit(state, actor, "admin.updated", admin.username);
      await store.save(state, ctx);
      return json({ ok: true });
    }
    if (method === "DELETE") {
      if (admin.id === session.admin.id) return json({ error: "You cannot delete your own account" }, 400);
      if (admin.role === "owner" && state.admins.filter((a) => a.role === "owner").length <= 1) {
        return json({ error: "At least one owner is required" }, 400);
      }
      state.admins = state.admins.filter((a) => a.id !== admin.id);
      audit(state, actor, "admin.deleted", admin.username);
      await store.save(state, ctx);
      return json({ ok: true });
    }
  }
  if (path === "/api/account/password" && method === "POST") {
    const body = await readBody(request);
    const admin = session.admin;
    if (!await verifyPassword(String(body.currentPassword || ""), admin.passwordHash)) {
      return json({ error: "Current password is incorrect" }, 400);
    }
    if (String(body.newPassword || "").length < 4) return json({ error: "Password must be at least 4 characters" }, 400);
    admin.passwordHash = await hashPassword(String(body.newPassword));
    audit(state, actor, "account.password_changed", admin.username);
    await store.save(state, ctx);
    return json({ ok: true });
  }
  if (path === "/api/settings" && method === "GET") {
    const { sessionSecret: _secret, ...safe } = state.settings;
    return json({ settings: safe });
  }
  if (path === "/api/settings" && method === "PATCH") {
    const body = await readBody(request);
    const editable = [
      "panelName",
      "panelTitle",
      "subPath",
      "subDomain",
      "defaultProtocol",
      "proxyIp",
      "language",
      "theme",
      "channelHandle",
      "channelUrl",
      "telegramBot",
      "telegramChatId",
      "hwidEnabled",
      "onboardingDone",
      "fragment",
      "routing",
      "chainProxy",
      "warp",
      "stealth",
      "telegramAlerts",
      "subNotice",
      "subUpdateHours",
      "mergeEnabled",
      "mergeLinks",
      "proxyAutoHeal",
      "echEnabled",
      "echConfig"
    ];
    for (const key of editable) if (body[key] !== void 0) state.settings[key] = body[key];
    if (state.settings.subPath) state.settings.subPath = String(state.settings.subPath).replace(/[^a-zA-Z0-9_-]/g, "");
    state.settings.updatedAt = nowSec();
    audit(state, actor, "settings.updated", Object.keys(body).join(", "));
    await store.save(state, ctx);
    const { sessionSecret: _secret, ...safe } = state.settings;
    return json({ settings: safe });
  }
  if (path === "/api/settings/rotate-secret" && method === "POST") {
    state.settings.sessionSecret = randomToken(48);
    await store.save(state, ctx);
    return json({ ok: true, secret: state.settings.sessionSecret });
  }
  if (path === "/api/proxies" && method === "GET") {
    const list = (state.proxies || []).map((p) => {
      const assigned = state.users.filter((u) => Array.isArray(u.proxyIds) && u.proxyIds.includes(p.id));
      const { host, port } = p.host ? { host: p.host, port: p.port } : parseHostPort(String(p.address || "").replace(/^(?:socks5|https?):\/\//i, "").replace(/^[^@]+@/, ""), 443);
      return {
        ...p,
        host: p.host || host,
        port: Number(p.port || port) || 443,
        protocol: p.protocol || p.type || "proxyip",
        assignedUserIds: assigned.map((u) => u.id),
        assignedUsersCount: assigned.length
      };
    });
    return json({ proxies: list });
  }
  if (path === "/api/proxies/test" && method === "POST") {
    const body = await readBody(request);
    // Single unsaved candidate test (SpiderPanel workflow: test BEFORE save!)
    if (body.host && body.port && !body.id && !body.proxy_id) {
      const res = await testExternalProxy({
        host: body.host,
        port: body.port,
        username: body.username || "",
        password: body.password || "",
        protocol: body.protocol || "auto"
      });
      if (body.country) {
        const manual = parseCountryInput(body.country);
        if (manual) {
          res.country_code = manual.code || res.country_code;
          res.country_name = manual.name || res.country_name;
          res.country_flag = manual.flag || res.country_flag;
        }
      }
      return json({ ok: true, ...res });
    }
    // Saved proxy(ies) re-test
    const ids = Array.isArray(body.ids)
      ? body.ids
      : (body.id || body.proxy_id)
        ? [body.id || body.proxy_id]
        : (state.proxies || []).map((p) => p.id);
    const results = [];
    for (const px of (state.proxies || [])) {
      if (!ids.includes(px.id)) continue;
      const parsed = px.host ? { host: px.host, port: px.port } : parseHostPort(String(px.address || "").replace(/^(?:socks5|https?):\/\//i, "").replace(/^[^@]+@/, ""), 443);
      const res = await testExternalProxy({
        host: parsed.host,
        port: parsed.port,
        username: px.username || "",
        password: px.password || "",
        protocol: px.type || px.protocol || "auto"
      });
      px.latency = res.working ? res.ping_ms : 0;
      px.ping_ms = res.working ? res.ping_ms : 0;
      px.working = !!res.working;
      px.status = res.working ? "online" : "offline";
      px.egressIp = res.egress_ip || px.egressIp || "";
      px.lastTestAt = nowSec();
      px.error = res.error || "";
      if (res.working && res.protocol) {
        px.type = res.protocol;
        px.protocol = res.protocol;
      }
      if (res.country_code && (!px.country || px.country === "AUTO")) {
        px.country = res.country_code;
        px.flag = res.country_flag || px.flag;
        if (!px.name || px.name === px.address) px.name = res.country_name || res.country_code;
      }
      results.push({ id: px.id, ok: !!res.working, working: !!res.working, latency: px.latency, protocol: px.type, egress_ip: px.egressIp, status: px.status, error: px.error });
    }
    await store.save(state, ctx);
    return json({ ok: true, results, proxies: state.proxies });
  }
  if (path === "/api/proxies/bulk-test" && method === "POST") {
    const body = await readBody(request);
    const rawLines = Array.isArray(body.lines) ? body.lines : String(body.text || "").split(/[\r\n]+/);
    const candidates = [];
    const seen = new Set();
    for (const raw of rawLines) {
      let s = String(raw || "").trim();
      if (!s || s.startsWith("#")) continue;
      let proto = "auto";
      if (/^socks5:\/\//i.test(s)) { proto = "socks5"; s = s.replace(/^socks5:\/\//i, ""); }
      else if (/^https?:\/\//i.test(s)) { proto = "http"; s = s.replace(/^https?:\/\//i, ""); }
      let username = "";
      let password = "";
      const atIdx = s.lastIndexOf("@");
      if (atIdx !== -1) {
        const auth = s.slice(0, atIdx);
        s = s.slice(atIdx + 1);
        const c = auth.indexOf(":");
        if (c !== -1) { username = auth.slice(0, c); password = auth.slice(c + 1); }
        else username = auth;
      }
      const m = s.match(/^([a-zA-Z0-9.-]+):(\d{1,5})/);
      if (!m) continue;
      const host = m[1];
      const port = Number(m[2]);
      const key = `${host}:${port}`;
      if (port < 1 || port > 65535 || seen.has(key)) continue;
      seen.add(key);
      candidates.push({ host, port, username, password, protocol: proto });
      if (candidates.length >= 20) break;
    }
    const results = await Promise.all(candidates.map(async (c) => {
      const r = await testExternalProxy(c);
      return { ...c, ...r };
    }));
    const working = results.filter((r) => r.working).sort((a, b) => a.ping_ms - b.ping_ms);
    return json({ ok: true, total: candidates.length, workingCount: working.length, results, working });
  }
  if (path === "/api/proxies/bulk-save" && method === "POST") {
    const body = await readBody(request);
    const items = Array.isArray(body.proxies) ? body.proxies.slice(0, 30) : [];
    state.proxies = state.proxies || [];
    let added = 0;
    for (const it of items) {
      const host = String(it.host || "").trim();
      const port = Number(it.port) || 0;
      if (!host || !port) continue;
      const addr = it.username ? `${encodeURIComponent(it.username)}:${encodeURIComponent(it.password || "")}@${host}:${port}` : `${host}:${port}`;
      if (state.proxies.some((p) => p.host === host && Number(p.port) === port)) continue;
      state.proxies.unshift({
        id: "px-" + randomToken(8).toLowerCase(),
        name: String(it.country_name || it.name || `${host}:${port}`),
        flag: String(it.country_flag || it.flag || "🌐"),
        country: String(it.country_code || it.country || "AUTO").toUpperCase().slice(0, 8),
        host,
        port,
        username: String(it.username || ""),
        password: String(it.password || ""),
        address: addr,
        type: String(it.protocol || it.type || "socks5").toLowerCase(),
        protocol: String(it.protocol || it.type || "socks5").toLowerCase(),
        latency: Number(it.ping_ms || it.latency) || 0,
        ping_ms: Number(it.ping_ms || it.latency) || 0,
        egressIp: String(it.egress_ip || ""),
        working: true,
        status: "online",
        lastTestAt: nowSec(),
        error: "",
        enabled: true,
        createdAt: nowSec()
      });
      added++;
    }
    if (added) {
      audit(state, actor, "proxy.bulk_added", `${added} external proxies imported`);
      await store.save(state, ctx);
    }
    return json({ ok: true, added, proxies: state.proxies });
  }
  if (path === "/api/proxies" && method === "POST") {
    const body = await readBody(request);
    let host = String(body.host || "").trim();
    let port = Number(body.port) || 0;
    let username = String(body.username || "").trim();
    let password = String(body.password || "").trim();
    if ((!host || !port) && body.address) {
      const parsed = parseHostPort(String(body.address).replace(/^(?:socks5|https?):\/\//i, "").replace(/^[^@]+@/, ""), 443);
      host = parsed.host;
      port = parsed.port;
    }
    if (!host || port < 1 || port > 65535) return json({ error: "Valid Host and Port are required" }, 400);
    const manualCountry = body.country ? parseCountryInput(body.country) : null;
    const cCode = (manualCountry && manualCountry.code) || String(body.country_code || "AUTO").toUpperCase().slice(0, 8);
    const cFlag = (manualCountry && manualCountry.flag) || String(body.country_flag || body.flag || countryCodeToFlag(cCode));
    const cName = String(body.name || (manualCountry && manualCountry.name) || body.country_name || host).trim();
    const proto = String(body.protocol || body.type || "socks5").toLowerCase();
    const addr = username ? `${encodeURIComponent(username)}:${encodeURIComponent(password)}@${host}:${port}` : `${host}:${port}`;
    const item = {
      id: "px-" + randomToken(8).toLowerCase(),
      name: cName,
      flag: cFlag || "🌐",
      country: cCode,
      host,
      port,
      username,
      password,
      address: addr,
      type: proto,
      protocol: proto,
      latency: Number(body.ping_ms || body.latency) || 0,
      ping_ms: Number(body.ping_ms || body.latency) || 0,
      egressIp: String(body.egress_ip || body.egressIp || ""),
      working: body.working !== false,
      status: body.working !== false ? "online" : "untested",
      lastTestAt: body.working !== false ? nowSec() : 0,
      error: "",
      enabled: body.enabled !== false,
      createdAt: nowSec()
    };
    state.proxies = state.proxies || [];
    state.proxies.unshift(item);
    audit(state, actor, "proxy.created", `${item.flag} ${item.name} (${item.protocol}://${host}:${port})`);
    await store.save(state, ctx);
    return json({ proxy: item, proxies: state.proxies }, 201);
  }
  if (seg[1] === "proxies" && seg[2] && !["test", "bulk-test", "bulk-save"].includes(seg[2])) {
    state.proxies = state.proxies || [];
    const idx = state.proxies.findIndex((p) => p.id === seg[2]);
    if (idx === -1) return json({ error: "Proxy not found" }, 404);
    if (seg[3] === "users") {
      if (method === "GET") {
        const users = state.users.map((u) => ({
          id: u.id,
          username: u.username,
          status: userStatus(u),
          assigned: Array.isArray(u.proxyIds) && u.proxyIds.includes(seg[2])
        }));
        return json({ proxy: state.proxies[idx], users });
      }
      if (method === "POST") {
        const body = await readBody(request);
        const targetIds = new Set(Array.isArray(body.userIds) ? body.userIds : []);
        for (const u of state.users) {
          const cur = new Set(Array.isArray(u.proxyIds) ? u.proxyIds : []);
          if (targetIds.has(u.id)) cur.add(seg[2]);
          else cur.delete(seg[2]);
          u.proxyIds = [...cur];
        }
        audit(state, actor, "proxy.users_updated", `${state.proxies[idx].name} (${targetIds.size} users)`);
        await store.save(state, ctx);
        return json({ ok: true, assignedCount: targetIds.size });
      }
    }
    if (method === "PATCH") {
      const body = await readBody(request);
      state.proxies[idx] = { ...state.proxies[idx], ...body, id: seg[2] };
      audit(state, actor, "proxy.updated", state.proxies[idx].name);
      await store.save(state, ctx);
      return json({ proxy: state.proxies[idx] });
    }
    if (method === "DELETE") {
      const removed = state.proxies.splice(idx, 1)[0];
      for (const u of state.users) {
        if (Array.isArray(u.proxyIds)) u.proxyIds = u.proxyIds.filter((pid) => pid !== seg[2]);
      }
      audit(state, actor, "proxy.deleted", removed ? removed.name : seg[2]);
      await store.save(state, ctx);
      return json({ ok: true });
    }
  }
  if (path === "/api/channel-bot" && method === "GET") {
    return json({ channelBot: state.settings.channelBot || {}, proxies: state.proxies || [] });
  }
  if (path === "/api/channel-bot/config" && method === "POST") {
    const body = await readBody(request);
    const prev = state.settings.channelBot || {};
    const interval = clamp(Number(body.intervalMinutes ?? prev.intervalMinutes ?? 60), 5, 10080);
    const enabled = body.enabled !== undefined ? !!body.enabled : !!prev.enabled;
    state.settings.channelBot = {
      ...prev,
      enabled,
      token: body.token !== undefined ? String(body.token).trim() : (prev.token || ""),
      channel: body.channel !== undefined ? String(body.channel).trim() : (prev.channel || ""),
      intervalMinutes: interval,
      usernamePrefix: body.usernamePrefix !== undefined ? String(body.usernamePrefix).trim() || "pg-ch" : (prev.usernamePrefix || "pg-ch"),
      trafficLimitGb: Math.max(0, Number(body.trafficLimitGb ?? prev.trafficLimitGb ?? 10)),
      expireDays: Math.max(0, Number(body.expireDays ?? prev.expireDays ?? 1)),
      proxyIds: Array.isArray(body.proxyIds) ? body.proxyIds : (prev.proxyIds || []),
      replacePrevious: body.replacePrevious !== undefined ? !!body.replacePrevious : prev.replacePrevious !== false,
      includeQr: body.includeQr !== undefined ? !!body.includeQr : prev.includeQr !== false,
      captionTemplate: body.captionTemplate !== undefined ? String(body.captionTemplate) : prev.captionTemplate,
      btnSubText: body.btnSubText !== undefined ? String(body.btnSubText) : prev.btnSubText,
      btnChannelText: body.btnChannelText !== undefined ? String(body.btnChannelText) : prev.btnChannelText,
      nextRunAt: enabled ? (prev.nextRunAt && prev.nextRunAt > nowSec() ? prev.nextRunAt : nowSec() + interval * 60) : 0
    };
    state.settings.lastOrigin = origin;
    audit(state, actor, "channel_bot.configured", `${state.settings.channelBot.channel || "unset"} (${enabled ? interval + "m" : "off"})`);
    await store.save(state, ctx);
    return json({ ok: true, channelBot: state.settings.channelBot });
  }
  if (path === "/api/channel-bot/test" && method === "POST") {
    const body = await readBody(request);
    const ch = state.settings.channelBot || {};
    const token = String(body.token ?? ch.token ?? "").trim();
    const channelInput = String(body.channel ?? ch.channel ?? "").trim();
    if (!token) return json({ error: "Channel Bot Token is required" }, 400);
    try {
      const me = await tgApiCall(token, "getMe", {});
      let chatInfo = null;
      if (channelInput) {
        const { chatId } = normalizeTelegramChannel(channelInput);
        chatInfo = await tgApiCall(token, "getChat", { chat_id: chatId });
      }
      return json({
        ok: true,
        botUsername: me && me.username ? `@${me.username}` : "",
        botName: me && me.first_name ? me.first_name : "",
        channelTitle: chatInfo ? (chatInfo.title || chatInfo.username || channelInput) : ""
      });
    } catch (e) {
      return json({ error: e && e.message ? e.message : "Channel Bot test failed" }, 400);
    }
  }
  if (path === "/api/channel-bot/run" && method === "POST") {
    try {
      state.settings.lastOrigin = origin;
      const result = await runChannelBotOnce(state, store, ctx, origin);
      return json(result);
    } catch (e) {
      return json({ error: e && e.message ? e.message : "Failed to publish to channel" }, 400);
    }
  }
  if (path === "/api/scanner" && method === "GET") {
    const scanner = state.settings.scanner || { enabled: true, autoScanMinutes: 30, maxCleanIps: 5, autoApply: true, cleanIps: [], lastScanAt: 0 };
    return json({ scanner, liveHost: url.hostname, onboardingDone: !!state.settings.onboardingDone });
  }
  if (path === "/api/scanner/fetch-online" && method === "GET") {
    const curated = [
      { ip: "172.65.153.108", latency: 43, loss: 0, colo: "CF-Anycast", at: nowSec() },
      { ip: "172.64.43.182", latency: 47, loss: 0, colo: "CF-Anycast", at: nowSec() },
      { ip: "172.65.154.223", latency: 48, loss: 0, colo: "CF-Anycast", at: nowSec() },
      { ip: "162.159.26.110", latency: 49, loss: 0, colo: "CF-Anycast", at: nowSec() },
      { ip: "162.159.235.45", latency: 50, loss: 0, colo: "EVN", at: nowSec() },
      { ip: "162.159.27.18", latency: 51, loss: 0, colo: "CF-Anycast", at: nowSec() },
      { ip: "172.65.203.54", latency: 52, loss: 0, colo: "CF-Anycast", at: nowSec() },
      { ip: "www.speedtest.net", latency: 55, loss: 0, colo: "CleanDomain", at: nowSec() },
      { ip: "www.visa.com", latency: 58, loss: 0, colo: "CleanDomain", at: nowSec() },
      { ip: "icook.hk", latency: 62, loss: 0, colo: "CleanDomain", at: nowSec() }
    ];
    const feeds = [
      "https://raw.githubusercontent.com/ircfspace/cf-ip-scanner/main/ipv4.txt",
      "https://api.uouin.com/cloudflare.html"
    ];
    const found = [];
    const seen = new Set();
    for (const feed of feeds) {
      try {
        const ctrl = new AbortController();
        const t = setTimeout(() => ctrl.abort(), 3000);
        const r = await fetch(feed, { signal: ctrl.signal, headers: { "user-agent": "PasarGuard-Edge/4.2" } });
        clearTimeout(t);
        if (r.ok) {
          const text = await r.text();
          const matches = text.match(/\b(?:104\.(?:1[6-9]|2[0-7])|172\.6[4-7]|162\.159|188\.114|141\.101)\.\d{1,3}\.\d{1,3}\b/g) || [];
          for (const ip of matches) {
            if (!seen.has(ip) && !ip.endsWith(".0") && !ip.endsWith(".255")) {
              seen.add(ip);
              found.push({ ip, latency: 45 + (found.length * 3), loss: 0, colo: "LiveFeed", at: nowSec() });
              if (found.length >= 12) break;
            }
          }
        }
      } catch {}
      if (found.length >= 8) break;
    }
    const merged = [...found];
    for (const c of curated) {
      if (!seen.has(c.ip)) {
        seen.add(c.ip);
        merged.push(c);
      }
    }
    return json({ ok: true, results: merged.slice(0, 16) });
  }
  if (path === "/api/scanner/probe" && method === "POST") {
    const body = await readBody(request);
    const ips = Array.isArray(body.ips) ? body.ips.slice(0, 20) : [];
    const results = await Promise.all(ips.map(async (rawIp) => {
      const ip = String(rawIp || "").trim();
      if (!/^(?:\d{1,3}\.){3}\d{1,3}$/.test(ip) && !/^[a-z0-9.-]+\.[a-z]{2,}$/i.test(ip)) return null;
      const t0 = Date.now();
      try {
        const ctrl = new AbortController();
        const timer = setTimeout(() => ctrl.abort(), 2200);
        const r = await fetch(`https://${ip}/cdn-cgi/trace`, { signal: ctrl.signal }).catch(() => null);
        clearTimeout(timer);
        if (r) {
          return { ip, latency: Math.max(12, Date.now() - t0), loss: 0, colo: "Edge-HTTPS", at: nowSec() };
        }
        const sock = connect({ hostname: ip, port: 443 });
        await Promise.race([
          sock.opened,
          new Promise((_, rej) => setTimeout(() => rej(new Error("timeout")), 2200))
        ]);
        try { sock.close(); } catch {}
        return { ip, latency: Math.max(10, Date.now() - t0), loss: 0, colo: "Edge-TCP", at: nowSec() };
      } catch {
        return null;
      }
    }));
    const valid = results.filter(Boolean).sort((a, b) => a.latency - b.latency);
    return json({ ok: true, results: valid });
  }
  if (path === "/api/scanner" && method === "POST") {
    const body = await readBody(request);
    const prev = state.settings.scanner || {};
    const cleanIps = Array.isArray(body.cleanIps)
      ? body.cleanIps
          .map((item) => {
            if (typeof item === "string") return { ip: item.trim(), latency: 0, loss: 0, colo: "CF", at: nowSec() };
            return {
              ip: String(item.ip || "").trim(),
              latency: Number(item.latency) || 0,
              loss: Number(item.loss) || 0,
              colo: String(item.colo || "CF").slice(0, 14),
              at: Number(item.at) || nowSec()
            };
          })
          .filter((x) => /^(?:\d{1,3}\.){3}\d{1,3}$/.test(x.ip) || /^[a-z0-9.-]+\.[a-z]{2,}$/i.test(x.ip))
          .slice(0, 30)
      : prev.cleanIps || [];
    state.settings.scanner = {
      enabled: body.enabled !== undefined ? !!body.enabled : prev.enabled !== false,
      autoScanMinutes: clamp(Number(body.autoScanMinutes ?? prev.autoScanMinutes ?? 30), 0, 1440),
      maxCleanIps: clamp(Number(body.maxCleanIps ?? prev.maxCleanIps ?? 5), 1, 15),
      autoApply: body.autoApply !== undefined ? !!body.autoApply : prev.autoApply !== false,
      cleanIps,
      lastScanAt: Number(body.lastScanAt) || prev.lastScanAt || nowSec()
    };
    if (body.markOnboardingDone) state.settings.onboardingDone = true;
    if (body.applyToHosts && cleanIps.length) {
      const topIp = cleanIps[0].ip;
      let cdnHost = state.hosts.find((h) => h.id === "host-fast-cdn" || /clean\s*ip|cdn/i.test(h.remark || ""));
      if (cdnHost) {
        cdnHost.address = topIp;
        cdnHost.isDisabled = false;
      } else {
        state.hosts.unshift({
          id: "host-fast-cdn",
          remark: "Fast CDN Clean IP (VLESS 0-RTT)",
          address: topIp,
          port: 443,
          sni: url.hostname,
          hostHeader: url.hostname,
          path: "/vless-ws?ed=2560",
          protocol: "vless",
          security: "tls",
          alpn: "h2,http/1.1",
          fingerprint: "randomized",
          fragment: "PasarGuard CDN",
          groupId: "standard",
          isDisabled: false,
          sort: 0
        });
      }
      audit(state, actor, "scanner.applied", `${cleanIps.length} clean IPs (top: ${topIp})`);
    } else {
      audit(state, actor, "scanner.updated", `${cleanIps.length} IPs saved`);
    }
    await store.save(state, ctx);
    return json({ ok: true, scanner: state.settings.scanner });
  }
  if (path === "/api/backup" && method === "GET") {
    const safeState = {
      version: state.version,
      exportedAt: nowSec(),
      settings: { ...state.settings, sessionSecret: undefined },
      groups: state.groups,
      hosts: state.hosts,
      nodes: state.nodes,
      templates: state.templates,
      proxies: state.proxies || [],
      users: state.users
    };
    return json(safeState, 200, { "content-disposition": `attachment; filename="pasarguard-backup-${nowSec()}.json"` });
  }
  if (path === "/api/restore" && method === "POST") {
    const body = await readBody(request);
    if (!body || !Array.isArray(body.users)) return json({ error: "Invalid backup JSON file" }, 400);
    if (Array.isArray(body.groups)) state.groups = body.groups;
    if (Array.isArray(body.hosts)) state.hosts = body.hosts;
    if (Array.isArray(body.nodes)) state.nodes = body.nodes;
    if (Array.isArray(body.templates)) state.templates = body.templates;
    if (Array.isArray(body.proxies)) state.proxies = body.proxies;
    state.users = body.users;
    if (body.settings && typeof body.settings === "object") {
      const secret = state.settings.sessionSecret;
      state.settings = { ...state.settings, ...body.settings, sessionSecret: secret };
    }
    audit(state, actor, "system.restored", `${state.users.length} users restored`);
    await store.save(state, ctx);
    return json({ ok: true, users: state.users.length, proxies: (state.proxies || []).length });
  }
  if (path === "/api/telegram/test" && method === "POST") {
    const body = await readBody(request);
    const token = String(body.telegramBot ?? state.settings.telegramBot ?? "").trim();
    const chatId = String(body.telegramChatId ?? state.settings.telegramChatId ?? "").trim();
    if (!token || !chatId) return json({ error: "Bot Token and Chat ID are required" }, 400);
    try {
      const r = await fetch(`https://api.telegram.org/bot${encodeURIComponent(token)}/sendMessage`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          chat_id: chatId,
          text: `✅ <b>${state.settings.panelName || "PasarGuard Edge v5"}</b>\nTelegram alerts connected successfully!\nHost: <code>${url.hostname}</code>`,
          parse_mode: "HTML"
        })
      });
      const resData = await r.json().catch(() => ({}));
      if (!r.ok || !resData.ok) return json({ error: resData.description || "Telegram API rejected request" }, 400);
      return json({ ok: true });
    } catch (e) {
      return json({ error: e && e.message ? e.message : "Telegram request failed" }, 500);
    }
  }
  if (path === "/api/tools/edge-info" && method === "GET") {
    const cf = request.cf || {};
    return json({
      ip: request.headers.get("cf-connecting-ip") || "127.0.0.1",
      country: cf.country || "N/A",
      city: cf.city || "N/A",
      colo: cf.colo || "EDGE",
      asn: cf.asn || 0,
      asOrg: cf.asOrganization || "Cloudflare Network",
      tls: cf.tlsVersion || "TLSv1.3",
      http: cf.httpProtocol || "HTTP/2",
      kvBound: !!(env && env.KV),
      hostname: url.hostname,
      version: "5.6.0-cf",
      usersTotal: state.users.length,
      cleanIpsCount: ((state.settings.scanner && state.settings.scanner.cleanIps) || []).length,
      proxiesCount: (state.proxies || []).length
    });
  }
  if (path === "/api/tools/cleanup" && method === "POST") {
    const body = await readBody(request);
    const mode = body.mode || "expired";
    const before = state.users.length;
    state.users = state.users.filter((u) => {
      const st = userStatus(u);
      if (mode === "expired") return st !== "expired";
      if (mode === "limited") return st !== "limited";
      if (mode === "disabled") return st !== "disabled";
      if (mode === "inactive") return st !== "expired" && st !== "limited" && st !== "disabled";
      return true;
    });
    const removed = before - state.users.length;
    audit(state, actor, "users.cleanup", `${mode}: ${removed} removed`);
    await store.save(state, ctx);
    return json({ ok: true, removed, remaining: state.users.length });
  }
  if (path === "/api/users/quick-trial" && method === "POST") {
    const body = await readBody(request);
    const gb = clamp(Number(body.gb ?? 1), 0.1, 100);
    const days = clamp(Number(body.days ?? 1), 1, 30);
    const username = `trial-${randomToken(5).toLowerCase()}`;
    const res = makeUser({
      username,
      dataLimit: `${gb} GB`,
      expireDuration: days,
      groups: ["standard"],
      protocols: ["vless", "trojan"],
      proxyIds: Array.isArray(body.proxyIds) ? body.proxyIds : [],
      note: "Quick Trial Account"
    }, state);
    if (res.error) return json({ error: res.error }, 400);
    state.users.unshift(res.user);
    audit(state, actor, "user.quick_trial", `${username} (${gb}GB / ${days}d)`);
    await store.save(state, ctx);
    return json({ ok: true, user: formatUserDto(res.user, state, origin) }, 201);
  }
  if (path === "/api/users/export-csv" && method === "GET") {
    const csvEsc = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const rows = [["Username", "Status", "Used", "Limit", "Expire", "TrafficReset", "SubURL", "Note"]];
    for (const u of state.users) {
      rows.push([
        u.username,
        userStatus(u),
        formatBytes(u.usedTraffic || 0),
        u.dataLimit ? formatBytes(u.dataLimit) : "Unlimited",
        u.expire ? new Date(u.expire * 1000).toISOString().slice(0, 10) : "Never",
        u.trafficReset || "never",
        `${origin}/${state.settings.subPath || "sub"}/${u.subToken}`,
        u.note || ""
      ]);
    }
    const csv = rows.map((r) => r.map(csvEsc).join(",")).join("\r\n");
    return new Response(csv, {
      status: 200,
      headers: {
        "content-type": "text/csv; charset=utf-8",
        "content-disposition": `attachment; filename="pasarguard-users-${nowSec()}.csv"`
      }
    });
  }
  if (seg[1] === "users" && seg[2] && seg[3] === "clone" && method === "POST") {
    const src = state.users.find((u) => u.id === seg[2]);
    if (!src) return json({ error: "User not found" }, 404);
    const username = `${src.username.slice(0, 18)}-c${randomToken(3).toLowerCase()}`;
    const cloned = {
      ...src,
      id: uuidv4(),
      username,
      uuid: uuidv4(),
      password: makeSubToken().slice(0, 16),
      subToken: makeSubToken(),
      usedTraffic: 0,
      upload: 0,
      download: 0,
      lifetimeUsed: 0,
      lastOnline: 0,
      createdAt: nowSec(),
      lastResetAt: nowSec(),
      groups: [...(src.groups || ["standard"])],
      protocols: [...(src.protocols || ["vless", "trojan"])],
      proxyIds: [...(src.proxyIds || [])]
    };
    state.users.unshift(cloned);
    audit(state, actor, "user.cloned", `${src.username} -> ${username}`);
    await store.save(state, ctx);
    return json({ ok: true, user: formatUserDto(cloned, state, origin) }, 201);
  }
  if (path === "/api/settings/rotate-apikey" && method === "POST") {
    const body = await readBody(request);
    if (body.clear) {
      state.settings.apiKey = "";
      audit(state, actor, "security.apikey_cleared", "");
    } else {
      state.settings.apiKey = "pg_live_" + randomToken(32);
      audit(state, actor, "security.apikey_rotated", "new API key issued");
    }
    await store.save(state, ctx);
    return json({ ok: true, apiKey: state.settings.apiKey });
  }
  if (path === "/api/warp/export" && method === "GET") {
    return json(buildWarpExports(state.settings, null));
  }
  if (path === "/api/warp/generate" && method === "POST") {
    try {
      const toB64 = (bytes) => {
        let bin = "";
        for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
        return btoa(bin);
      };
      const fromB64 = (str) => {
        const bin = atob(str);
        const out = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
        return out;
      };
      let privB64 = "";
      let pubB64 = "";
      try {
        const kp = await crypto.subtle.generateKey({ name: "X25519" }, true, ["deriveBits"]);
        const pubRaw = new Uint8Array(await crypto.subtle.exportKey("raw", kp.publicKey));
        const pkcs8 = new Uint8Array(await crypto.subtle.exportKey("pkcs8", kp.privateKey));
        const privRaw = pkcs8.slice(pkcs8.length - 32);
        privB64 = toB64(privRaw);
        pubB64 = toB64(pubRaw);
      } catch {
        const P = (1n << 255n) - 19n;
        const mod = (a) => ((a % P) + P) % P;
        const pow = (b, e) => {
          let r = 1n;
          b = mod(b);
          while (e > 0n) {
            if (e & 1n) r = (r * b) % P;
            b = (b * b) % P;
            e >>= 1n;
          }
          return r;
        };
        const privBytes = crypto.getRandomValues(new Uint8Array(32));
        privBytes[0] &= 248;
        privBytes[31] = (privBytes[31] & 127) | 64;
        let k = 0n;
        for (let i = 0; i < 32; i++) k |= BigInt(privBytes[i]) << BigInt(8 * i);
        let x1 = 9n, x2 = 1n, z2 = 0n, x3 = 9n, z3 = 1n, swap = 0n;
        for (let t = 254; t >= 0; t--) {
          const kt = (k >> BigInt(t)) & 1n;
          swap ^= kt;
          if (swap) { [x2, x3] = [x3, x2]; [z2, z3] = [z3, z2]; }
          swap = kt;
          const A = mod(x2 + z2), AA = mod(A * A), B = mod(x2 - z2), BB = mod(B * B);
          const E = mod(AA - BB), C = mod(x3 + z3), D = mod(x3 - z3);
          const DA = mod(D * A), CB = mod(C * B);
          x3 = mod((DA + CB) * (DA + CB));
          z3 = mod(x1 * mod((DA - CB) * (DA - CB)));
          x2 = mod(AA * BB);
          z2 = mod(E * mod(AA + 121665n * E));
        }
        if (swap) { [x2, x3] = [x3, x2]; [z2, z3] = [z3, z2]; }
        const resVal = mod(x2 * pow(z2, P - 2n));
        const pubBytes = new Uint8Array(32);
        for (let i = 0; i < 32; i++) pubBytes[i] = Number((resVal >> BigInt(8 * i)) & 255n);
        privB64 = toB64(privBytes);
        pubB64 = toB64(pubBytes);
      }
      const installId = randomToken(22);
      const regRes = await fetch("https://api.cloudflareclient.com/v0a2158/reg", {
        method: "POST",
        headers: {
          "content-type": "application/json; charset=UTF-8",
          "user-agent": "okhttp/3.12.1",
          "cf-client-version": "a-6.10-2158"
        },
        body: JSON.stringify({
          key: pubB64,
          install_id: installId,
          fcm_token: `${installId}:APA91b${randomToken(134)}`,
          tos: new Date().toISOString().replace("Z", "+02:00"),
          model: "PC",
          serial_number: installId,
          locale: "en_US"
        })
      });
      if (!regRes.ok) {
        const errTxt = await regRes.text().catch(() => "");
        return json({ error: `Cloudflare WARP API error (${regRes.status}): ${errTxt.slice(0, 120)}` }, 400);
      }
      const reg = await regRes.json();
      const cfg = (reg && reg.config) || {};
      const iface = cfg.interface && cfg.interface.addresses ? cfg.interface.addresses : {};
      const peer = Array.isArray(cfg.peers) && cfg.peers[0] ? cfg.peers[0] : {};
      let reserved = "0,0,0";
      if (cfg.client_id) {
        try {
          const cidBytes = fromB64(cfg.client_id);
          if (cidBytes.length >= 3) reserved = `${cidBytes[0]},${cidBytes[1]},${cidBytes[2]}`;
        } catch {}
      }
      state.settings.warp = {
        ...(state.settings.warp || {}),
        enabled: true,
        privateKey: privB64,
        publicKey: peer.public_key || "bmXOC+F1FxEMF9dyiK2H5/1SUtzH0JuVo51h2wPfgyo=",
        addressV4: iface.v4 ? (iface.v4.includes("/") ? iface.v4 : `${iface.v4}/32`) : "172.16.0.2/32",
        addressV6: iface.v6 ? (iface.v6.includes("/") ? iface.v6 : `${iface.v6}/128`) : "2606:4700:110:8a36:df92:102a:9602:fa18/128",
        reserved,
        endpoint: (state.settings.warp && state.settings.warp.endpoint) || "162.159.192.1:2408"
      };
      audit(state, actor, "warp.generated", `Auto WARP account (${reserved})`);
      await store.save(state, ctx);
      return json({ ok: true, warp: state.settings.warp, exp: buildWarpExports(state.settings, null) });
    } catch (e) {
      return json({ error: e && e.message ? e.message : "WARP auto-generation failed" }, 500);
    }
  }
  if (path === "/api/speedtest/down" && method === "GET") {
    const sizeKb = clamp(Number(url.searchParams.get("kb")) || 1024, 64, 4096);
    const chunk = new Uint8Array(65536);
    for (let i = 0; i < chunk.length; i += 257) chunk[i] = i & 255;
    let remaining = sizeKb * 1024;
    const stream = new ReadableStream({
      pull(controller) {
        if (remaining <= 0) {
          controller.close();
          return;
        }
        const n = Math.min(remaining, chunk.length);
        controller.enqueue(n === chunk.length ? chunk : chunk.subarray(0, n));
        remaining -= n;
      }
    });
    return new Response(stream, {
      status: 200,
      headers: {
        "content-type": "application/octet-stream",
        "cache-control": "no-store, no-transform"
      }
    });
  }
  if (path === "/api/tools/ping-host" && method === "POST") {
    const body = await readBody(request);
    const host = String(body.host || "").trim();
    const port = clamp(Number(body.port) || 443, 1, 65535);
    if (!host) return json({ error: "Host is required" }, 400);
    const t0 = Date.now();
    try {
      const sock = connect({ hostname: host, port });
      await Promise.race([
        sock.opened,
        new Promise((_, rej) => setTimeout(() => rej(new Error("timeout")), 3500))
      ]);
      try { sock.close(); } catch {}
      return json({ ok: true, reachable: true, host, port, ping_ms: Math.max(1, Date.now() - t0) });
    } catch (e) {
      return json({ ok: true, reachable: false, host, port, ping_ms: 0, error: e && e.message ? e.message : "unreachable" });
    }
  }
  if (path === "/api/hosts/sync-domain" && method === "POST") {
    const liveHost = url.hostname;
    let updated = 0;
    for (const h of state.hosts) {
      const isIp = /^\d{1,3}(\.\d{1,3}){3}$/.test(h.address) || h.address.includes(":");
      if (!isIp) h.address = liveHost;
      h.sni = liveHost;
      h.hostHeader = liveHost;
      updated++;
    }
    audit(state, actor, "hosts.domain_synced", `${liveHost} (${updated})`);
    await store.save(state, ctx);
    return json({ ok: true, host: liveHost, updated });
  }
  if (path === "/api/audit" && method === "GET") {
    return json({ events: state.auditLog.slice(0, 60) });
  }
  if (path === "/api/identity" && method === "POST") {
    const body = await readBody(request);
    const uuid = normalizeUuid(body.uuid);
    const user = state.users.find((u) => normalizeUuid(u.uuid) === uuid);
    return json({ exists: !!user, username: user ? user.username : null, traffic: user ? formatBytes(user.usedTraffic) : null });
  }
  return json({ error: "Not found" }, 404);
}

// src/proxy.js
var textDecoder = new TextDecoder();
var textEncoder = new TextEncoder();
function closeSocket(socket, code = 1e3, reason = "") {
  try {
    socket.close(code, reason);
  } catch {
    try {
      socket.close();
    } catch {
    }
  }
}
function decodeEarlyData(header) {
  if (!header || typeof header !== "string") return null;
  try {
    const clean = header.replace(/-/g, "+").replace(/_/g, "/").trim();
    if (!clean) return null;
    const pad = clean.length % 4 ? "=".repeat(4 - clean.length % 4) : "";
    const bin = atob(clean + pad);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out.byteLength ? out : null;
  } catch {
    return null;
  }
}
function parseVlessAddress(data, offset) {
  const type = data[offset++];
  let host = "";
  if (type === 1) {
    if (offset + 4 > data.length) throw new Error("Truncated IPv4");
    host = `${data[offset]}.${data[offset + 1]}.${data[offset + 2]}.${data[offset + 3]}`;
    offset += 4;
  } else if (type === 2) {
    const length = data[offset++];
    if (offset + length > data.length) throw new Error("Truncated domain");
    host = textDecoder.decode(data.subarray(offset, offset + length));
    offset += length;
  } else if (type === 3) {
    if (offset + 16 > data.length) throw new Error("Truncated IPv6");
    const view = new DataView(data.buffer, data.byteOffset + offset, 16);
    const groups = [];
    for (let i = 0; i < 8; i++) groups.push(view.getUint16(i * 2).toString(16));
    host = `[${groups.join(":")}]`;
    offset += 16;
  } else {
    throw new Error(`Unsupported VLESS address type ${type}`);
  }
  return { host, requestType: type, offset };
}
function parseTrojanAddress(data, offset) {
  const type = data[offset++];
  let host = "";
  if (type === 1) {
    if (offset + 4 > data.length) throw new Error("Truncated IPv4");
    host = `${data[offset]}.${data[offset + 1]}.${data[offset + 2]}.${data[offset + 3]}`;
    offset += 4;
  } else if (type === 3) {
    const length = data[offset++];
    if (offset + length > data.length) throw new Error("Truncated domain");
    host = textDecoder.decode(data.subarray(offset, offset + length));
    offset += length;
  } else if (type === 4) {
    if (offset + 16 > data.length) throw new Error("Truncated IPv6");
    const view = new DataView(data.buffer, data.byteOffset + offset, 16);
    const groups = [];
    for (let i = 0; i < 8; i++) groups.push(view.getUint16(i * 2).toString(16));
    host = `[${groups.join(":")}]`;
    offset += 16;
  } else {
    throw new Error(`Unsupported Trojan address type ${type}`);
  }
  if (offset + 2 > data.length) throw new Error("Truncated port");
  const port = data[offset] << 8 | data[offset + 1];
  offset += 2;
  return { host, port, requestType: type, offset };
}
function parseHostPort(candidate, fallbackPort = 443) {
  const s = String(candidate || "").trim();
  if (s.startsWith("[")) {
    const end = s.indexOf("]");
    const host = end !== -1 ? s.slice(1, end) : s;
    const rest = end !== -1 ? s.slice(end + 1) : "";
    const port = rest.startsWith(":") ? Number(rest.slice(1)) || fallbackPort : fallbackPort;
    return { host, port };
  }
  const idx = s.lastIndexOf(":");
  if (idx !== -1 && s.indexOf(":") === idx) {
    return { host: s.slice(0, idx), port: Number(s.slice(idx + 1)) || fallbackPort };
  }
  return { host: s, port: fallbackPort };
}
function parseSocks5Spec(spec) {
  let s = String(spec || "").trim().replace(/^socks5:\/\//i, "");
  let user = "";
  let pass = "";
  const atIdx = s.lastIndexOf("@");
  if (atIdx !== -1) {
    const auth = s.slice(0, atIdx);
    s = s.slice(atIdx + 1);
    const cIdx = auth.indexOf(":");
    if (cIdx !== -1) {
      user = decodeURIComponent(auth.slice(0, cIdx));
      pass = decodeURIComponent(auth.slice(cIdx + 1));
    } else {
      user = decodeURIComponent(auth);
    }
  }
  const { host, port } = parseHostPort(s, 1080);
  return { host, port, user, pass };
}
async function dialSocks5(spec, targetHost, targetPort, initialData) {
  const { host, port, user, pass } = parseSocks5Spec(spec);
  const s = connect({ hostname: host, port });
  if (s.opened) await s.opened;
  const writer = s.writable.getWriter();
  const reader = s.readable.getReader();
  try {
    const methods = user ? new Uint8Array([5, 2, 0, 2]) : new Uint8Array([5, 1, 0]);
    await writer.write(methods);
    const r1 = await reader.read();
    if (!r1.value || r1.value.length < 2 || r1.value[0] !== 5) throw new Error("SOCKS5 greeting failed");
    const chosen = r1.value[1];
    if (chosen === 2) {
      const uBytes = textEncoder.encode(user);
      const pBytes = textEncoder.encode(pass);
      const authBuf = new Uint8Array(3 + uBytes.length + pBytes.length);
      authBuf[0] = 1;
      authBuf[1] = uBytes.length;
      authBuf.set(uBytes, 2);
      authBuf[2 + uBytes.length] = pBytes.length;
      authBuf.set(pBytes, 3 + uBytes.length);
      await writer.write(authBuf);
      const rAuth = await reader.read();
      if (!rAuth.value || rAuth.value[1] !== 0) throw new Error("SOCKS5 auth failed");
    } else if (chosen !== 0) {
      throw new Error("SOCKS5 unsupported auth");
    }
    const cleanTarget = targetHost.replace(/^\[|\]$/g, "");
    const hBytes = textEncoder.encode(cleanTarget);
    const reqBuf = new Uint8Array(7 + hBytes.length);
    reqBuf[0] = 5;
    reqBuf[1] = 1;
    reqBuf[2] = 0;
    reqBuf[3] = 3;
    reqBuf[4] = hBytes.length;
    reqBuf.set(hBytes, 5);
    reqBuf[5 + hBytes.length] = targetPort >> 8 & 255;
    reqBuf[6 + hBytes.length] = targetPort & 255;
    await writer.write(reqBuf);
    const rConn = await reader.read();
    if (!rConn.value || rConn.value.length < 2 || rConn.value[1] !== 0) throw new Error("SOCKS5 connect failed");
    reader.releaseLock();
    if (initialData && initialData.byteLength) await writer.write(initialData);
    return { socket: s, writer };
  } catch (err) {
    try { reader.releaseLock(); } catch {}
    try { writer.releaseLock(); } catch {}
    try { s.close(); } catch {}
    throw err;
  }
}
function countryCodeToFlag(cc) {
  const code = String(cc || "").trim().toUpperCase();
  if (!/^[A-Z]{2}$/.test(code)) return "🌐";
  return String.fromCodePoint(127397 + code.charCodeAt(0), 127397 + code.charCodeAt(1));
}
function parseCountryInput(raw) {
  const s = String(raw || "").trim();
  if (!s) return null;
  const map = {
    de: ["DE", "Germany"], germany: ["DE", "Germany"], "آلمان": ["DE", "Germany"],
    nl: ["NL", "Netherlands"], netherlands: ["NL", "Netherlands"], holland: ["NL", "Netherlands"], "هلند": ["NL", "Netherlands"],
    us: ["US", "United States"], usa: ["US", "United States"], "آمریکا": ["US", "United States"],
    gb: ["GB", "United Kingdom"], uk: ["GB", "United Kingdom"], "انگلیس": ["GB", "United Kingdom"],
    fi: ["FI", "Finland"], finland: ["FI", "Finland"], "فنلاند": ["FI", "Finland"],
    fr: ["FR", "France"], france: ["FR", "France"], "فرانسه": ["FR", "France"],
    sg: ["SG", "Singapore"], singapore: ["SG", "Singapore"], "سنگاپور": ["SG", "Singapore"],
    tr: ["TR", "Turkey"], turkey: ["TR", "Turkey"], "ترکیه": ["TR", "Turkey"],
    ae: ["AE", "UAE"], uae: ["AE", "UAE"], "امارات": ["AE", "UAE"],
    jp: ["JP", "Japan"], japan: ["JP", "Japan"], "ژاپن": ["JP", "Japan"],
    ca: ["CA", "Canada"], canada: ["CA", "Canada"], "کانادا": ["CA", "Canada"],
    se: ["SE", "Sweden"], sweden: ["SE", "Sweden"], "سوئد": ["SE", "Sweden"],
    ch: ["CH", "Switzerland"], switzerland: ["CH", "Switzerland"], "سوئیس": ["CH", "Switzerland"],
    pl: ["PL", "Poland"], poland: ["PL", "Poland"],
    ru: ["RU", "Russia"], russia: ["RU", "Russia"]
  };
  const low = s.toLowerCase();
  if (map[low]) return { code: map[low][0], name: map[low][1], flag: countryCodeToFlag(map[low][0]) };
  if (/^[A-Za-z]{2}$/.test(s)) {
    const code = s.toUpperCase();
    return { code, name: code, flag: countryCodeToFlag(code) };
  }
  const cps = [...s];
  if (cps.length >= 2) {
    const c0 = cps[0].codePointAt(0);
    const c1 = cps[1].codePointAt(0);
    if (c0 >= 127462 && c0 <= 127487 && c1 >= 127462 && c1 <= 127487) {
      const code = String.fromCharCode(c0 - 127397, c1 - 127397);
      const rest = cps.slice(2).join("").trim();
      return { code, name: rest || (map[code.toLowerCase()] ? map[code.toLowerCase()][1] : code), flag: cps[0] + cps[1] };
    }
  }
  return { code: "AUTO", name: s.slice(0, 40), flag: "🌐" };
}
function parseHttpProxySpec(spec) {
  let s = String(spec || "").trim().replace(/^https?:\/\//i, "");
  let user = "";
  let pass = "";
  const atIdx = s.lastIndexOf("@");
  if (atIdx !== -1) {
    const auth = s.slice(0, atIdx);
    s = s.slice(atIdx + 1);
    const cIdx = auth.indexOf(":");
    if (cIdx !== -1) {
      user = decodeURIComponent(auth.slice(0, cIdx));
      pass = decodeURIComponent(auth.slice(cIdx + 1));
    } else {
      user = decodeURIComponent(auth);
    }
  }
  const { host, port } = parseHostPort(s, 8080);
  return { host, port, user, pass };
}
async function dialHttpConnect(spec, targetHost, targetPort, initialData) {
  const { host, port, user, pass } = parseHttpProxySpec(spec);
  const s = connect({ hostname: host, port });
  if (s.opened) await s.opened;
  const writer = s.writable.getWriter();
  const reader = s.readable.getReader();
  try {
    const cleanTarget = targetHost.includes(":") && !targetHost.startsWith("[") ? `[${targetHost}]` : targetHost;
    const headers = [
      `CONNECT ${cleanTarget}:${targetPort} HTTP/1.1`,
      `Host: ${cleanTarget}:${targetPort}`,
      "Proxy-Connection: Keep-Alive"
    ];
    if (user || pass) {
      headers.push(`Proxy-Authorization: Basic ${b64(`${user}:${pass}`)}`);
    }
    headers.push("", "");
    await writer.write(textEncoder.encode(headers.join("\r\n")));
    let acc = new Uint8Array(0);
    let hdrEnd = -1;
    for (let rounds = 0; rounds < 8; rounds++) {
      const r = await Promise.race([
        reader.read(),
        new Promise((_, rej) => setTimeout(() => rej(new Error("HTTP CONNECT timeout")), 3500))
      ]);
      if (!r || r.done || !r.value) break;
      const merged = new Uint8Array(acc.length + r.value.length);
      merged.set(acc, 0);
      merged.set(r.value, acc.length);
      acc = merged;
      const str = textDecoder.decode(acc);
      hdrEnd = str.indexOf("\r\n\r\n");
      if (hdrEnd !== -1) break;
      if (acc.length > 8192) break;
    }
    const headerText = textDecoder.decode(acc);
    if (hdrEnd === -1 || !/^HTTP\/1\.[01]\s+200\b/i.test(headerText)) {
      throw new Error("HTTP CONNECT rejected: " + headerText.split("\r\n")[0].slice(0, 60));
    }
    reader.releaseLock();
    if (initialData && initialData.byteLength) await writer.write(initialData);
    return { socket: s, writer };
  } catch (err) {
    try { reader.releaseLock(); } catch {}
    try { writer.releaseLock(); } catch {}
    try { s.close(); } catch {}
    throw err;
  }
}
function formatProxyEntryAddress(entry) {
  if (entry.host && entry.port) {
    const auth = entry.username ? `${encodeURIComponent(entry.username)}:${encodeURIComponent(entry.password || "")}@` : "";
    return `${auth}${entry.host}:${entry.port}`;
  }
  return String(entry.address || "");
}
async function lookupGeoIp(ip) {
  const clean = String(ip || "").trim();
  if (!/^(?:\d{1,3}\.){3}\d{1,3}$/.test(clean)) return null;
  try {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 2400);
    const res = await fetch(`https://ipwho.is/${encodeURIComponent(clean)}`, { signal: ctrl.signal });
    clearTimeout(timer);
    if (!res.ok) return null;
    const d = await res.json().catch(() => null);
    if (d && d.success && d.country_code) {
      return {
        country_code: String(d.country_code).toUpperCase(),
        country_name: String(d.country || d.country_code),
        country_flag: countryCodeToFlag(d.country_code)
      };
    }
  } catch {}
  return null;
}
async function probeTunnelEgress(dialFn, spec) {
  const t0 = Date.now();
  const req = textEncoder.encode("GET / HTTP/1.1\r\nHost: api.ipify.org\r\nUser-Agent: PasarGuard/6\r\nConnection: close\r\n\r\n");
  const { socket, writer } = await Promise.race([
    dialFn(spec, "api.ipify.org", 80, req),
    new Promise((_, rej) => setTimeout(() => rej(new Error("timeout")), 4000))
  ]);
  const reader = socket.readable.getReader();
  let buf = "";
  try {
    for (let i = 0; i < 6; i++) {
      const r = await Promise.race([
        reader.read(),
        new Promise((_, rej) => setTimeout(() => rej(new Error("read timeout")), 2600))
      ]);
      if (!r || r.done || !r.value) break;
      buf += textDecoder.decode(r.value);
      if (buf.includes("\r\n\r\n") && buf.length > buf.indexOf("\r\n\r\n") + 10) break;
    }
  } finally {
    try { reader.releaseLock(); } catch {}
    try { writer.releaseLock(); } catch {}
    try { socket.close(); } catch {}
  }
  const ping = Math.max(1, Date.now() - t0);
  const parts = buf.split("\r\n\r\n");
  const body = (parts[1] || "").trim();
  const ipMatch = body.match(/\b((?:\d{1,3}\.){3}\d{1,3})\b/);
  if (!ipMatch && !/^HTTP\/1\.[01]\s+200\b/i.test(parts[0] || "")) {
    throw new Error("invalid proxy response");
  }
  return { ping_ms: ping, egress_ip: ipMatch ? ipMatch[1] : "" };
}
async function testExternalProxy({ host, port, username = "", password = "", protocol = "auto" }) {
  const cleanHost = String(host || "").trim();
  const numPort = Number(port) || 0;
  if (!cleanHost || numPort < 1 || numPort > 65535) {
    return { working: false, protocol: "", ping_ms: 0, egress_ip: "", error: "Invalid host or port" };
  }
  const auth = username ? `${encodeURIComponent(username)}:${encodeURIComponent(password || "")}@` : "";
  const spec = `${auth}${cleanHost}:${numPort}`;
  const mode = String(protocol || "auto").toLowerCase();
  const errors = [];

  const trySocks5 = async () => {
    const r = await probeTunnelEgress(dialSocks5, spec);
    return { working: true, protocol: "socks5", ...r, error: "" };
  };
  const tryHttp = async () => {
    const r = await probeTunnelEgress(dialHttpConnect, spec);
    return { working: true, protocol: "http", ...r, error: "" };
  };
  const tryProxyIp = async () => {
    const t0 = Date.now();
    const sock = connect({ hostname: cleanHost, port: numPort });
    await Promise.race([
      sock.opened,
      new Promise((_, rej) => setTimeout(() => rej(new Error("TCP timeout")), 3500))
    ]);
    try { sock.close(); } catch {}
    return {
      working: true,
      protocol: "proxyip",
      ping_ms: Math.max(1, Date.now() - t0),
      egress_ip: /^(?:\d{1,3}\.){3}\d{1,3}$/.test(cleanHost) ? cleanHost : "",
      error: ""
    };
  };

  let res = null;
  if (mode === "socks5") {
    try { res = await trySocks5(); } catch (e) { errors.push("SOCKS5: " + (e.message || "failed")); }
  } else if (mode === "http" || mode === "https") {
    try { res = await tryHttp(); } catch (e) { errors.push("HTTP: " + (e.message || "failed")); }
  } else if (mode === "proxyip") {
    try { res = await tryProxyIp(); } catch (e) { errors.push("ProxyIP: " + (e.message || "failed")); }
  } else {
    const isCfPort = [443, 8443, 2053, 2083, 2087, 2096].includes(numPort) && !username;
    const order = isCfPort ? [["socks5", trySocks5], ["http", tryHttp], ["proxyip", tryProxyIp]] : [["socks5", trySocks5], ["http", tryHttp]];
    for (const [label, fn] of order) {
      try {
        res = await fn();
        break;
      } catch (e) {
        errors.push(`${label.toUpperCase()}: ${e && e.message ? e.message : "failed"}`);
      }
    }
  }
  if (!res) {
    return { working: false, protocol: "", ping_ms: 0, egress_ip: "", error: errors.join(" | ").slice(0, 180) || "Connection failed" };
  }
  const geoTarget = res.egress_ip || (/^(?:\d{1,3}\.){3}\d{1,3}$/.test(cleanHost) ? cleanHost : "");
  const geo = geoTarget ? await lookupGeoIp(geoTarget) : null;
  return {
    ...res,
    country_code: geo ? geo.country_code : "",
    country_name: geo ? geo.country_name : "",
    country_flag: geo ? geo.country_flag : ""
  };
}
function activateOnHoldUser(user) {
  if (user && user.onHoldExpireDuration && !user.expire) {
    user.expire = nowSec() + user.onHoldExpireDuration;
    user.onHoldExpireDuration = 0;
    user.status = "active";
  }
}

// --- Edge 4-Tier Engine Helpers: Shadowsocks AEAD Crypto, DoH DNS, SNI Sniffer, SOCKS4, 4-Tier Race ---
var EDGE_IATA_LIST = [
  "FRA", "AMS", "LHR", "CDG", "VIE", "HEL", "CPH", "MAD", "BCN", "MXP",
  "FCO", "ZRH", "WAW", "PRG", "DUB", "GVA", "BRU", "LIS", "ATH", "SOF",
  "BUD", "MUC", "SIN", "NRT", "HKG", "TPE", "ICN", "DXB", "BOM", "YYZ",
  "JFK", "EWR", "LAX", "SFO", "ORD", "MIA", "SEA", "IAD", "ATL"
];
var EDGE_SS_KEY_CACHE = new Map();
var EdgeSSCrypto = {
  async getMasterKeyMaterial(password) {
    if (EDGE_SS_KEY_CACHE.has(password)) return EDGE_SS_KEY_CACHE.get(password);
    const pass = textEncoder.encode(password);
    const key = new Uint8Array(32);
    let hash = new Uint8Array(0);
    let offset = 0;
    while (offset < 32) {
      const data = new Uint8Array(hash.length + pass.length);
      data.set(hash);
      data.set(pass, hash.length);
      const digest = await crypto.subtle.digest("MD5", data);
      hash = new Uint8Array(digest);
      const len = Math.min(hash.length, 32 - offset);
      key.set(hash.subarray(0, len), offset);
      offset += len;
    }
    const keyMaterial = await crypto.subtle.importKey("raw", key, { name: "HKDF" }, false, ["deriveKey"]);
    if (EDGE_SS_KEY_CACHE.size > 400) EDGE_SS_KEY_CACHE.clear();
    EDGE_SS_KEY_CACHE.set(password, keyMaterial);
    return keyMaterial;
  },
  async deriveSubkey(password, salt) {
    const keyMaterial = await this.getMasterKeyMaterial(password);
    return crypto.subtle.deriveKey(
      { name: "HKDF", hash: "SHA-1", salt, info: textEncoder.encode("ss-subkey") },
      keyMaterial,
      { name: "AES-GCM", length: 256 },
      false,
      ["encrypt", "decrypt"]
    );
  },
  incrementNonce(nonce) {
    for (let i = 0; i < nonce.length; i++) {
      nonce[i]++;
      if (nonce[i] !== 0) break;
    }
  },
  async decryptChunk(key, nonce, encryptedData) {
    try {
      const decrypted = await crypto.subtle.decrypt({ name: "AES-GCM", iv: nonce }, key, encryptedData);
      this.incrementNonce(nonce);
      return new Uint8Array(decrypted);
    } catch {
      return null;
    }
  },
  async encryptChunk(key, nonce, data) {
    try {
      const encrypted = await crypto.subtle.encrypt({ name: "AES-GCM", iv: nonce }, key, data);
      this.incrementNonce(nonce);
      return new Uint8Array(encrypted);
    } catch {
      return null;
    }
  }
};

function concatUint8(a, b) {
  if (!a || !a.byteLength) return b || new Uint8Array(0);
  if (!b || !b.byteLength) return a;
  const out = new Uint8Array(a.byteLength + b.byteLength);
  out.set(a, 0);
  out.set(b, a.byteLength);
  return out;
}

function isTelegramDcIp(ip) {
  return /^(149\.154\.|91\.108\.|91\.105\.19[23]\.|95\.161\.(6[4-9]|[7-9][0-9]|1[01][0-9]|12[0-7])\.|185\.76\.151\.|2001:b28:f23[dcef]:|2001:67c:4e8:|2a0a:f280:)/i.test(String(ip || ""));
}

function isBlockedPrivateTarget(host, port) {
  if (port === 25) return true;
  const clean = String(host || "").replace(/^\[|\]$/g, "").toLowerCase();
  return /^(0\.|127\.|10\.|192\.168\.|172\.(1[6-9]|2[0-9]|3[0-1])\.|169\.254\.|198\.1[89]\.|localhost$|::1$|::ffff:|fd[0-9a-f]{2}:|fe80:)/i.test(clean);
}

function sniffClientSniOrHost(rawData, port) {
  if (!rawData || rawData.byteLength < 14) return null;
  if (port === 443 && rawData.byteLength > 43 && rawData[0] === 0x16 && rawData[5] === 0x01) {
    try {
      let pos = 43;
      const sessionIdLen = rawData[pos];
      pos += 1 + sessionIdLen;
      if (pos + 2 > rawData.byteLength) return null;
      const cipherSuitesLen = (rawData[pos] << 8) | rawData[pos + 1];
      pos += 2 + cipherSuitesLen;
      if (pos + 1 > rawData.byteLength) return null;
      const compMethodsLen = rawData[pos];
      pos += 1 + compMethodsLen;
      if (pos + 2 > rawData.byteLength) return null;
      const extensionsLen = (rawData[pos] << 8) | rawData[pos + 1];
      pos += 2;
      const endPos = Math.min(pos + extensionsLen, rawData.byteLength);
      while (pos + 4 <= endPos) {
        const extType = (rawData[pos] << 8) | rawData[pos + 1];
        const extLen = (rawData[pos + 2] << 8) | rawData[pos + 3];
        pos += 4;
        if (extType === 0x0000 && pos + 5 <= endPos) {
          let sniPos = pos + 2;
          if (rawData[sniPos] === 0x00) {
            const sniLen = (rawData[sniPos + 1] << 8) | rawData[sniPos + 2];
            if (sniPos + 3 + sniLen <= endPos) {
              const domain = textDecoder.decode(rawData.subarray(sniPos + 3, sniPos + 3 + sniLen)).trim();
              if (domain && domain.includes(".")) return domain;
            }
          }
          break;
        }
        pos += extLen;
      }
    } catch {}
  }
  try {
    const headStr = textDecoder.decode(rawData.subarray(0, Math.min(rawData.byteLength, 2048)));
    if (/^(GET|POST|HEAD|PUT|DELETE|OPTIONS|CONNECT|PATCH)\s/i.test(headStr)) {
      const m = headStr.match(/\r\n[Hh][Oo][Ss][Tt]:\s*([^\r\n:]+)/);
      if (m && m[1]) {
        const h = m[1].trim();
        if (h && h.length < 256 && !h.includes(" ") && h.includes(".")) return h;
      }
    }
  } catch {}
  return null;
}

function getEdgeDohUrl(state) {
  const rt = (state && state.settings && state.settings.routing) || {};
  if (rt.blockPorn) return "https://family.adguard-dns.com/dns-query";
  if (rt.blockAds !== false) return "https://dns.adguard-dns.com/dns-query";
  return rt.remoteDns || "https://cloudflare-dns.com/dns-query";
}

function applyEdgeDomainPolicy(domain, state) {
  if (!domain) return { blocked: false, rewritten: null };
  const rt = (state && state.settings && state.settings.routing) || {};
  const low = domain.toLowerCase();
  const customBlock = splitDomainList(rt.customBlock);
  if (customBlock.some((d) => low === d || low.endsWith("." + d))) {
    return { blocked: true, rewritten: null };
  }
  if (rt.blockPorn) {
    if (/^(www\.)?google\.[a-z.]+$/i.test(low)) return { blocked: false, rewritten: "forcesafesearch.google.com" };
    if (/^(www\.|m\.)?youtube\.com$/i.test(low)) return { blocked: false, rewritten: "restrict.youtube.com" };
    if (/^(www\.)?bing\.com$/i.test(low)) return { blocked: false, rewritten: "strict.bing.com" };
    if (/^(www\.)?duckduckgo\.com$/i.test(low)) return { blocked: false, rewritten: "safe.duckduckgo.com" };
  }
  return { blocked: false, rewritten: null };
}

async function forwardVlessDnsOverHttps(udpChunk, server, respHeader, onTraffic, dohUrl) {
  try {
    let offset = 0;
    let headerSent = false;
    while (offset + 2 <= udpChunk.byteLength) {
      const len = (udpChunk[offset] << 8) | udpChunk[offset + 1];
      if (offset + 2 + len > udpChunk.byteLength) break;
      const dnsQuery = udpChunk.subarray(offset + 2, offset + 2 + len);
      offset += 2 + len;
      const res = await fetch(dohUrl, {
        method: "POST",
        headers: { "accept": "application/dns-message", "content-type": "application/dns-message" },
        body: dnsQuery
      });
      if (!res.ok) continue;
      const ans = new Uint8Array(await res.arrayBuffer());
      if (typeof onTraffic === "function") onTraffic(dnsQuery.byteLength, ans.byteLength);
      const frame = new Uint8Array(2 + ans.byteLength);
      frame[0] = (ans.byteLength >> 8) & 0xff;
      frame[1] = ans.byteLength & 0xff;
      frame.set(ans, 2);
      if (!headerSent && respHeader && respHeader.byteLength) {
        headerSent = true;
        const merged = new Uint8Array(respHeader.byteLength + frame.byteLength);
        merged.set(respHeader, 0);
        merged.set(frame, respHeader.byteLength);
        server.send(merged);
      } else {
        server.send(frame);
      }
    }
    return headerSent;
  } catch {
    return false;
  }
}

async function forwardTrojanDnsOverHttps(udpChunk, server, onTraffic, dohUrl) {
  try {
    let offset = 0;
    while (offset + 7 <= udpChunk.byteLength) {
      const addrType = udpChunk[offset++];
      let addrBytes = [];
      if (addrType === 1) {
        if (offset + 4 > udpChunk.byteLength) break;
        addrBytes = [addrType, udpChunk[offset], udpChunk[offset + 1], udpChunk[offset + 2], udpChunk[offset + 3]];
        offset += 4;
      } else if (addrType === 3) {
        const dLen = udpChunk[offset++];
        if (offset + dLen > udpChunk.byteLength) break;
        addrBytes = [addrType, dLen, ...udpChunk.subarray(offset, offset + dLen)];
        offset += dLen;
      } else if (addrType === 4) {
        if (offset + 16 > udpChunk.byteLength) break;
        addrBytes = [addrType, ...udpChunk.subarray(offset, offset + 16)];
        offset += 16;
      } else {
        break;
      }
      if (offset + 6 > udpChunk.byteLength) break;
      const portHi = udpChunk[offset++];
      const portLo = udpChunk[offset++];
      const len = (udpChunk[offset++] << 8) | udpChunk[offset++];
      offset += 2; // CRLF
      if (offset + len > udpChunk.byteLength) break;
      const dnsQuery = udpChunk.subarray(offset, offset + len);
      offset += len;
      const res = await fetch(dohUrl, {
        method: "POST",
        headers: { "accept": "application/dns-message", "content-type": "application/dns-message" },
        body: dnsQuery
      });
      if (!res.ok) continue;
      const ans = new Uint8Array(await res.arrayBuffer());
      if (typeof onTraffic === "function") onTraffic(dnsQuery.byteLength, ans.byteLength);
      const pkt = new Uint8Array(addrBytes.length + 6 + ans.byteLength);
      pkt.set(addrBytes, 0);
      let p = addrBytes.length;
      pkt[p++] = portHi;
      pkt[p++] = portLo;
      pkt[p++] = (ans.byteLength >> 8) & 0xff;
      pkt[p++] = ans.byteLength & 0xff;
      pkt[p++] = 0x0d;
      pkt[p++] = 0x0a;
      pkt.set(ans, p);
      server.send(pkt);
    }
  } catch {}
}

async function dialSocks4(spec, targetHost, targetPort, initialData) {
  const sClean = String(spec || "").trim().replace(/^socks4:\/\//i, "");
  const { host, port } = parseHostPort(sClean, 1080);
  const s = connect({ hostname: host, port });
  if (s.opened) await s.opened;
  const writer = s.writable.getWriter();
  const reader = s.readable.getReader();
  try {
    const cleanTarget = targetHost.replace(/^\[|\]$/g, "");
    const isV4 = /^(?:\d{1,3}\.){3}\d{1,3}$/.test(cleanTarget);
    const pHi = (targetPort >> 8) & 0xff;
    const pLo = targetPort & 0xff;
    let req;
    if (isV4) {
      const ip = cleanTarget.split(".").map(Number);
      req = new Uint8Array([0x04, 0x01, pHi, pLo, ip[0], ip[1], ip[2], ip[3], 0x00]);
    } else {
      const hBytes = textEncoder.encode(cleanTarget);
      req = new Uint8Array(9 + hBytes.length + 1);
      req[0] = 0x04; req[1] = 0x01; req[2] = pHi; req[3] = pLo;
      req[4] = 0x00; req[5] = 0x00; req[6] = 0x00; req[7] = 0x01; req[8] = 0x00;
      req.set(hBytes, 9);
      req[9 + hBytes.length] = 0x00;
    }
    await writer.write(req);
    const r = await Promise.race([
      reader.read(),
      new Promise((_, rej) => setTimeout(() => rej(new Error("SOCKS4 timeout")), 4000))
    ]);
    if (!r.value || r.value.length < 2 || r.value[0] !== 0x00 || r.value[1] !== 0x5a) {
      throw new Error("SOCKS4 connect rejected");
    }
    reader.releaseLock();
    if (initialData && initialData.byteLength) await writer.write(initialData);
    return { socket: s, writer };
  } catch (err) {
    try { reader.releaseLock(); } catch {}
    try { writer.releaseLock(); } catch {}
    try { s.close(); } catch {}
    throw err;
  }
}

function resolveRouteProxies(request, state, user) {
  const list = [];
  const allProxies = Array.isArray(state.proxies) ? state.proxies : [];
  try {
    const u = new URL(request.url);
    const pxId = u.searchParams.get("px") || u.searchParams.get("proxyip");
    if (pxId) {
      const found = allProxies.find((p) => p.id === pxId && p.enabled !== false);
      if (found) list.push(found);
      else if (pxId.includes(".") || pxId.includes(":")) {
        const low = pxId.toLowerCase();
        const t = low.startsWith("socks5://") ? "socks5" : low.startsWith("socks4://") ? "socks4" : (low.startsWith("http://") || low.startsWith("https://")) ? "http" : "proxyip";
        list.push({ address: pxId, type: t });
      }
    }
  } catch {}
  if (user && Array.isArray(user.proxyIds) && user.proxyIds.length) {
    for (const pid of user.proxyIds) {
      const found = allProxies.find((p) => p.id === pid && p.enabled !== false);
      if (found && !list.some((x) => x.address === found.address)) list.push(found);
    }
  }
  const fallbackRaw = String((state.settings && state.settings.proxyIp) || "proxyip.fxxk.dedyn.io:443,cdn-all.xn--b6gac.eu.org:443")
    .split(",")
    .map((x) => x.trim())
    .filter(Boolean);
  for (const addr of fallbackRaw) {
    if (!list.some((x) => x.address === addr)) {
      const low = addr.toLowerCase();
      const t = low.startsWith("socks5://") ? "socks5" : low.startsWith("socks4://") ? "socks4" : (low.startsWith("http://") || low.startsWith("https://")) ? "http" : "proxyip";
      list.push({ address: addr, type: t });
    }
  }
  return list;
}

async function dialSocket(hostname, port, initialData) {
  const cleanHost = hostname.startsWith("[") && hostname.endsWith("]") ? hostname.slice(1, -1) : hostname;
  const s = connect({ hostname: cleanHost, port });
  await Promise.race([
    s.opened,
    new Promise((_, rej) => setTimeout(() => rej(new Error("TCP connect timeout")), 5000))
  ]);
  const w = s.writable.getWriter();
  if (initialData && initialData.byteLength) await w.write(initialData);
  return { socket: s, writer: w };
}

async function dialProxyEntry(entry, remoteHost, remotePort, initialData) {
  const addrSpec = formatProxyEntryAddress(entry);
  const pType = String(entry.type || entry.protocol || "auto").toLowerCase();
  if (pType === "socks5" || addrSpec.toLowerCase().startsWith("socks5://")) {
    return dialSocks5(addrSpec, remoteHost, remotePort, initialData);
  }
  if (pType === "socks4" || addrSpec.toLowerCase().startsWith("socks4://")) {
    return dialSocks4(addrSpec, remoteHost, remotePort, initialData);
  }
  if (pType === "http" || pType === "https" || /^https?:\/\//i.test(addrSpec)) {
    return dialHttpConnect(addrSpec, remoteHost, remotePort, initialData);
  }
  if (pType === "proxyip") {
    const { host, port } = parseHostPort(addrSpec, remotePort || 443);
    return dialSocket(host, port, initialData);
  }
  // Edge auto-probe race: SOCKS5 vs HTTP CONNECT concurrently
  const race = [
    dialSocks5(addrSpec, remoteHost, remotePort, initialData),
    dialHttpConnect(addrSpec, remoteHost, remotePort, initialData)
  ];
  const winner = await Promise.any(race);
  Promise.allSettled(race).then((results) => {
    for (const r of results) {
      if (r.status === "fulfilled" && r.value && r.value.socket && r.value.socket !== winner.socket) {
        try { r.value.writer.releaseLock(); } catch {}
        try { r.value.socket.close(); } catch {}
      }
    }
  }).catch(() => {});
  return winner;
}

async function raceProxyEntries(candidates, remoteHost, remotePort, initialData) {
  if (!candidates.length) throw new Error("No proxy candidates");
  let aborted = false;
  const race = candidates.map((entry) =>
    dialProxyEntry(entry, remoteHost, remotePort, initialData).then((conn) => {
      if (aborted) {
        try { conn.writer.releaseLock(); } catch {}
        try { conn.socket.close(); } catch {}
        throw new Error("Cancelled");
      }
      aborted = true;
      return conn;
    })
  );
  const winner = await Promise.any(race);
  Promise.allSettled(race).then((results) => {
    for (const r of results) {
      if (r.status === "fulfilled" && r.value && r.value.socket && r.value.socket !== winner.socket) {
        try { r.value.writer.releaseLock(); } catch {}
        try { r.value.socket.close(); } catch {}
      }
    }
  }).catch(() => {});
  return winner;
}

function buildEdgeIataFallbacks(proxyList) {
  const shuffled = EDGE_IATA_LIST.slice().sort(() => 0.5 - Math.random());
  const iataEntries = [
    { address: `${shuffled[0].toLowerCase()}.proxyip.cmliussss.net:443`, type: "proxyip" },
    { address: `${shuffled[1].toLowerCase()}.proxyip.cmliussss.net:443`, type: "proxyip" },
    { address: "proxyip.fxxk.dedyn.io:443", type: "proxyip" }
  ];
  const merged = [...proxyList];
  for (const item of iataEntries) {
    if (!merged.some((x) => x.address === item.address)) merged.push(item);
  }
  return merged;
}

async function openUpstreamSocket(remoteHost, remotePort, initialData, proxyList, forceProxyFirst, panelHost) {
  const cleanDest = String(remoteHost || "").replace(/^\[|\]$/g, "").toLowerCase();
  const isSelfLoop = !!panelHost && (cleanDest === panelHost.toLowerCase() || cleanDest.endsWith(".workers.dev") || cleanDest.endsWith(".pages.dev"));

  // Tier 1 & Tier 2: Explicit user/route proxy OR Cloudflare Self-Loop concurrent race
  if ((forceProxyFirst || isSelfLoop) && proxyList.length) {
    if (isSelfLoop && proxyList.length > 1) {
      try {
        return { ...await raceProxyEntries(proxyList.slice(0, 4), remoteHost, remotePort, initialData), usedFallback: true };
      } catch {}
    }
    for (const entry of proxyList) {
      try {
        return { ...await dialProxyEntry(entry, remoteHost, remotePort, initialData), usedFallback: true };
      } catch {}
    }
  }

  // Tier 3: Direct Edge TCP connection
  try {
    return { ...await dialSocket(remoteHost, remotePort, initialData), usedFallback: false };
  } catch (directError) {
    // Tier 4: Automatic IATA Regional Relay + Configured ProxyIP Fallback
    const fallbacks = buildEdgeIataFallbacks(proxyList);
    let lastErr = directError;
    for (const entry of fallbacks) {
      try {
        return { ...await dialProxyEntry(entry, remoteHost, remotePort, initialData), usedFallback: true };
      } catch (err) {
        lastErr = err;
      }
    }
    throw lastErr;
  }
}

async function relay({ remoteHost, remotePort, initialData, proxyList, forceProxyFirst, panelHost, server, sessionState, onTraffic, responsePrefix = null, onDownChunk = null }) {
  let { socket, writer, usedFallback } = await openUpstreamSocket(remoteHost, remotePort, initialData, proxyList, forceProxyFirst, panelHost);
  let upload = initialData ? initialData.byteLength : 0;
  let download = 0;
  let closed = false;
  let prefixSent = !responsePrefix;
  let writeChain = Promise.resolve();
  const enqueueWrite = (chunk) => {
    if (closed || !chunk || !chunk.byteLength) return;
    upload += chunk.byteLength;
    writeChain = writeChain.then(() => {
      if (!closed) return writer.write(chunk);
    }).catch(() => {
      closeSocket(server, 1011, "upstream write failed");
      finalize();
    });
  };
  const finalize = () => {
    if (closed) return;
    closed = true;
    sessionState.closed = true;
    try { onTraffic(upload, download); } catch {}
    try { writer.releaseLock(); } catch {}
    try { socket.close(); } catch {}
  };
  const pipeReadable = async (sock, allowRetry) => {
    let receivedAny = false;
    try {
      await sock.readable.pipeTo(
        new WritableStream({
          async write(chunk) {
            receivedAny = true;
            const rawBytes = new Uint8Array(chunk);
            download += rawBytes.byteLength;
            try {
              const outBytes = onDownChunk ? await onDownChunk(rawBytes) : rawBytes;
              if (!outBytes || !outBytes.byteLength) return;
              if (!prefixSent && responsePrefix) {
                prefixSent = true;
                const combined = new Uint8Array(responsePrefix.length + outBytes.byteLength);
                combined.set(responsePrefix, 0);
                combined.set(outBytes, responsePrefix.length);
                server.send(combined);
              } else {
                server.send(outBytes);
              }
            } catch {
              finalize();
            }
          }
        })
      );
      if (!receivedAny && allowRetry && !closed && !sessionState.wsClosed) {
        const fallbacks = buildEdgeIataFallbacks(proxyList);
        for (const entry of fallbacks) {
          try {
            try { writer.releaseLock(); } catch {}
            try { sock.close(); } catch {}
            const fb = await dialProxyEntry(entry, remoteHost, remotePort, initialData);
            socket = fb.socket;
            writer = fb.writer;
            await pipeReadable(socket, false);
            return;
          } catch {}
        }
      }
      closeSocket(server, 1e3, "done");
      finalize();
    } catch {
      closeSocket(server, 1011, "upstream closed");
      finalize();
    }
  };
  sessionState.onChunk = enqueueWrite;
  sessionState.onClose = finalize;
  if (sessionState.pending.length) {
    for (const queued of sessionState.pending) enqueueWrite(queued);
    sessionState.pending.length = 0;
  }
  if (sessionState.wsClosed) {
    finalize();
    return;
  }
  pipeReadable(socket, !usedFallback);
}

async function handleVless(server, data, request, env, state, store, ctx, sessionState) {
  try {
    if (data.length < 24) return closeSocket(server, 1002);
    const version = data[0];
    const uuid = normalizeUuid(
      [...data.subarray(1, 17)].map((b) => b.toString(16).padStart(2, "0")).join("")
    );
    const optLength = data[17];
    let offset = 18 + optLength;
    if (offset + 4 > data.length) return closeSocket(server, 1002);
    const command = data[offset++];
    const port = (data[offset] << 8) | data[offset + 1];
    offset += 2;
    let { host, requestType, offset: afterAddress } = parseVlessAddress(data, offset);
    const payload = data.subarray(afterAddress);
    const user = state.users.find((u) => normalizeUuid(u.uuid) === uuid && (u.protocols || ["vless"]).includes("vless"));
    if (!user || !isUserActive(user)) return closeSocket(server, 1008, "user inactive");
    activateOnHoldUser(user);

    // Native Binary DoH DNS Forwarding (UDP cmd=2 port=53 OR TCP port=53)
    if (port === 53 && (command === 2 || command === 1)) {
      const dohUrl = getEdgeDohUrl(state);
      let respPrefix = new Uint8Array([version, 0]);
      const sendDns = async (chunk) => {
        const sent = await forwardVlessDnsOverHttps(chunk, server, respPrefix, (up, down) => {
          accountTraffic(state, user, up, down);
          store.saveThrottled(state, ctx);
        }, dohUrl);
        if (sent) respPrefix = null;
      };
      sessionState.onChunk = sendDns;
      sessionState.onClose = () => {};
      if (payload.byteLength) await sendDns(payload);
      if (sessionState.pending.length) {
        for (const q of sessionState.pending) await sendDns(q);
        sessionState.pending.length = 0;
      }
      return;
    }

    if (command !== 1) return closeSocket(server, 1003, "UDP non-DNS not supported");

    // TLS ClientHello SNI & HTTP Host Sniffing for FakeIP clients (with Telegram DC Fast-Pass)
    const isIpTarget = requestType === 1 || requestType === 3;
    if (isIpTarget && !isTelegramDcIp(host)) {
      const sniffed = sniffClientSniOrHost(payload, port);
      if (sniffed) host = sniffed;
    }
    if (isBlockedPrivateTarget(host, port)) return closeSocket(server, 1008, "blocked target");
    const policy = applyEdgeDomainPolicy(host, state);
    if (policy.blocked) return closeSocket(server, 1008, "domain blocked");
    if (policy.rewritten) host = policy.rewritten;

    const reqUrl = new URL(request.url);
    const proxyList = resolveRouteProxies(request, state, user);
    const forceProxyFirst = proxyList.length > 0 && (["socks5", "socks4", "http", "https"].includes(proxyList[0].type) || reqUrl.searchParams.has("px"));
    await relay({
      remoteHost: host,
      remotePort: port,
      initialData: payload,
      proxyList,
      forceProxyFirst,
      panelHost: reqUrl.hostname,
      server,
      sessionState,
      responsePrefix: new Uint8Array([version, 0]),
      onTraffic: (upload, download) => {
        accountTraffic(state, user, upload, download);
        store.saveThrottled(state, ctx);
      }
    });
  } catch {
    closeSocket(server, 1011, "vless error");
  }
}

async function handleTrojan(server, data, request, env, state, store, ctx, sessionState) {
  try {
    if (data.length < 60) return closeSocket(server, 1002);
    const hex = textDecoder.decode(data.subarray(0, 56)).toLowerCase();
    let offset = 56;
    if (data[offset] === 13 && data[offset + 1] === 10) offset += 2;
    const command = data[offset++];
    const parsed = parseTrojanAddress(data, offset);
    let host = parsed.host;
    const port = parsed.port;
    const requestType = parsed.requestType;
    offset = parsed.offset;
    if (data[offset] === 13 && data[offset + 1] === 10) offset += 2;
    const payload = data.subarray(offset);

    let matched = null;
    for (const user of state.users) {
      if (!(user.protocols || []).includes("trojan")) continue;
      if (sha224Hex(String(user.password)) === hex || sha224Hex(String(user.uuid)) === hex) {
        matched = user;
        break;
      }
    }
    if (!matched || !isUserActive(matched)) return closeSocket(server, 1008, "user inactive");
    activateOnHoldUser(matched);

    // Native Binary DoH DNS Forwarding for Trojan UDP (cmd=3, port=53)
    if (command === 3 && port === 53) {
      const dohUrl = getEdgeDohUrl(state);
      const sendDns = async (chunk) => {
        await forwardTrojanDnsOverHttps(chunk, server, (up, down) => {
          accountTraffic(state, matched, up, down);
          store.saveThrottled(state, ctx);
        }, dohUrl);
      };
      sessionState.onChunk = sendDns;
      sessionState.onClose = () => {};
      if (payload.byteLength) await sendDns(payload);
      if (sessionState.pending.length) {
        for (const q of sessionState.pending) await sendDns(q);
        sessionState.pending.length = 0;
      }
      return;
    }

    if (command !== 1) return closeSocket(server, 1003, "UDP non-DNS not supported");

    const isIpTarget = requestType === 1 || requestType === 4;
    if (isIpTarget && !isTelegramDcIp(host)) {
      const sniffed = sniffClientSniOrHost(payload, port);
      if (sniffed) host = sniffed;
    }
    if (isBlockedPrivateTarget(host, port)) return closeSocket(server, 1008, "blocked target");
    const policy = applyEdgeDomainPolicy(host, state);
    if (policy.blocked) return closeSocket(server, 1008, "domain blocked");
    if (policy.rewritten) host = policy.rewritten;

    const reqUrl = new URL(request.url);
    const proxyList = resolveRouteProxies(request, state, matched);
    const forceProxyFirst = proxyList.length > 0 && (["socks5", "socks4", "http", "https"].includes(proxyList[0].type) || reqUrl.searchParams.has("px"));
    await relay({
      remoteHost: host,
      remotePort: port,
      initialData: payload,
      proxyList,
      forceProxyFirst,
      panelHost: reqUrl.hostname,
      server,
      sessionState,
      responsePrefix: null,
      onTraffic: (upload, download) => {
        accountTraffic(state, matched, upload, download);
        store.saveThrottled(state, ctx);
      }
    });
  } catch {
    closeSocket(server, 1011, "trojan error");
  }
}

async function handleShadowsocks(server, data, request, env, state, store, ctx, sessionState) {
  try {
    if (data.length < 50) return closeSocket(server, 1002);
    const salt = data.subarray(0, 32);
    const encLen = data.subarray(32, 50);
    let matched = null;
    let upKey = null;
    let upNonce = null;
    let payloadLen = 0;

    for (const user of state.users) {
      if (!(user.protocols || []).includes("shadowsocks") || !isUserActive(user)) continue;
      const candidateKey = await EdgeSSCrypto.deriveSubkey(String(user.uuid), salt);
      const candidateNonce = new Uint8Array(12);
      const decLen = await EdgeSSCrypto.decryptChunk(candidateKey, candidateNonce, encLen);
      if (decLen && decLen.byteLength === 2) {
        matched = user;
        upKey = candidateKey;
        upNonce = candidateNonce;
        payloadLen = (decLen[0] << 8) | decLen[1];
        break;
      }
    }
    if (!matched || !upKey || data.length < 50 + payloadLen + 16) return closeSocket(server, 1008, "ss auth failed");
    activateOnHoldUser(matched);

    const encPayload = data.subarray(50, 50 + payloadLen + 16);
    const decPayload = await EdgeSSCrypto.decryptChunk(upKey, upNonce, encPayload);
    if (!decPayload) return closeSocket(server, 1002, "ss decrypt failed");

    let offset = 0;
    const addrType = decPayload[offset++];
    let host = "";
    if (addrType === 1) {
      host = `${decPayload[offset++]}.${decPayload[offset++]}.${decPayload[offset++]}.${decPayload[offset++]}`;
    } else if (addrType === 3) {
      const dLen = decPayload[offset++];
      host = textDecoder.decode(decPayload.subarray(offset, offset + dLen));
      offset += dLen;
    } else if (addrType === 4) {
      const v6 = [];
      for (let i = 0; i < 8; i++) v6.push(((decPayload[offset++] << 8) | decPayload[offset++]).toString(16));
      host = `[${v6.join(":")}]`;
    } else {
      return closeSocket(server, 1002, "ss invalid addr");
    }
    const port = (decPayload[offset++] << 8) | decPayload[offset++];
    let initialData = decPayload.subarray(offset);

    let ssUpBuf = data.subarray(50 + payloadLen + 16);
    let expectedLen = null;
    const decodeIncomingStream = async (incoming) => {
      ssUpBuf = concatUint8(ssUpBuf, incoming);
      let readOff = 0;
      let out = new Uint8Array(0);
      while (true) {
        if (expectedLen === null) {
          if (ssUpBuf.byteLength - readOff < 18) break;
          const decL = await EdgeSSCrypto.decryptChunk(upKey, upNonce, ssUpBuf.subarray(readOff, readOff + 18));
          if (!decL) return null;
          expectedLen = (decL[0] << 8) | decL[1];
          readOff += 18;
        }
        if (expectedLen !== null) {
          const need = expectedLen + 16;
          if (ssUpBuf.byteLength - readOff < need) break;
          const decP = await EdgeSSCrypto.decryptChunk(upKey, upNonce, ssUpBuf.subarray(readOff, readOff + need));
          if (!decP) return null;
          out = concatUint8(out, decP);
          readOff += need;
          expectedLen = null;
        }
      }
      if (readOff > 0) ssUpBuf = ssUpBuf.subarray(readOff);
      return out;
    };

    const extraFirst = await decodeIncomingStream(new Uint8Array(0));
    if (extraFirst && extraFirst.byteLength) initialData = concatUint8(initialData, extraFirst);

    const isIpTarget = addrType === 1 || addrType === 4;
    if (isIpTarget && !isTelegramDcIp(host)) {
      const sniffed = sniffClientSniOrHost(initialData, port);
      if (sniffed) host = sniffed;
    }
    if (isBlockedPrivateTarget(host, port)) return closeSocket(server, 1008, "blocked target");
    const policy = applyEdgeDomainPolicy(host, state);
    if (policy.blocked) return closeSocket(server, 1008, "domain blocked");
    if (policy.rewritten) host = policy.rewritten;

    const downSalt = crypto.getRandomValues(new Uint8Array(32));
    const downKey = await EdgeSSCrypto.deriveSubkey(String(matched.uuid), downSalt);
    const downNonce = new Uint8Array(12);
    let sentDownSalt = false;

    const encryptDownChunk = async (plain) => {
      let res = sentDownSalt ? new Uint8Array(0) : downSalt;
      sentDownSalt = true;
      for (let i = 0; i < plain.byteLength; i += 16384) {
        const slice = plain.subarray(i, i + 16384);
        const lenBuf = new Uint8Array([(slice.byteLength >> 8) & 0xff, slice.byteLength & 0xff]);
        const encL = await EdgeSSCrypto.encryptChunk(downKey, downNonce, lenBuf);
        const encP = await EdgeSSCrypto.encryptChunk(downKey, downNonce, slice);
        if (encL && encP) res = concatUint8(res, concatUint8(encL, encP));
      }
      return res;
    };

    const reqUrl = new URL(request.url);
    const proxyList = resolveRouteProxies(request, state, matched);
    const forceProxyFirst = proxyList.length > 0 && (["socks5", "socks4", "http", "https"].includes(proxyList[0].type) || reqUrl.searchParams.has("px"));

    await relay({
      remoteHost: host,
      remotePort: port,
      initialData,
      proxyList,
      forceProxyFirst,
      panelHost: reqUrl.hostname,
      server,
      sessionState,
      onDownChunk: encryptDownChunk,
      onTraffic: (upload, download) => {
        accountTraffic(state, matched, upload, download);
        store.saveThrottled(state, ctx);
      }
    });

    const origOnChunk = sessionState.onChunk;
    if (origOnChunk) {
      sessionState.onChunk = async (rawChunk) => {
        const plain = await decodeIncomingStream(rawChunk);
        if (plain === null) {
          closeSocket(server, 1002, "ss stream error");
          return;
        }
        if (plain.byteLength) origOnChunk(plain);
      };
    }
  } catch {
    closeSocket(server, 1011, "ss error");
  }
}

async function handleProxy(request, env, ctx, store) {
  const upgrade = (request.headers.get("upgrade") || "").toLowerCase();
  if (upgrade !== "websocket") {
    return new Response("This endpoint only accepts WebSocket connections.", {
      status: 426,
      headers: { upgrade: "websocket", connection: "Upgrade" }
    });
  }
  const pair = new WebSocketPair();
  const client = pair[0];
  const server = pair[1];
  server.accept();
  const sessionState = {
    bootstrapped: false,
    wsClosed: false,
    closed: false,
    pending: [],
    onChunk: null,
    onClose: null
  };
  const dispatchPacket = async (data) => {
    if (!data || !data.length) return;
    const url = new URL(request.url);
    let state;
    try {
      state = await store.get(url.hostname);
    } catch {
      closeSocket(server, 1011, "state error");
      return;
    }
    if (data[0] === 0 && data.length >= 24) {
      await handleVless(server, data, request, env, state, store, ctx, sessionState);
      return;
    }
    if (data.length >= 58 && data[56] === 13 && data[57] === 10) {
      const head = textDecoder.decode(data.subarray(0, 56));
      if (/^[0-9a-f]{56}$/i.test(head)) {
        await handleTrojan(server, data, request, env, state, store, ctx, sessionState);
        return;
      }
    }
    if (data.length >= 50) {
      await handleShadowsocks(server, data, request, env, state, store, ctx, sessionState);
      return;
    }
    closeSocket(server, 1002, "unknown protocol");
  };
  server.addEventListener("message", (event) => {
    const data = typeof event.data === "string" ? textEncoder.encode(event.data) : new Uint8Array(event.data);
    if (!sessionState.bootstrapped) {
      sessionState.bootstrapped = true;
      dispatchPacket(data);
      return;
    }
    if (sessionState.onChunk) {
      sessionState.onChunk(data);
    } else {
      sessionState.pending.push(data);
    }
  });
  server.addEventListener("close", () => {
    sessionState.wsClosed = true;
    if (sessionState.onClose) sessionState.onClose();
  });
  server.addEventListener("error", () => {
    sessionState.wsClosed = true;
    if (sessionState.onClose) sessionState.onClose();
    closeSocket(server);
  });
  const earlyHeader = request.headers.get("sec-websocket-protocol");
  const earlyData = decodeEarlyData(earlyHeader);
  if (earlyData) {
    sessionState.bootstrapped = true;
    dispatchPacket(earlyData);
  }
  return new Response(null, { status: 101, webSocket: client });
}

// src/ui/app.css
var app_default = `:root {
  --background: #0a0a0b;
  --sidebar: #0f0f11;
  --card: #111113;
  --elevated: #17171a;
  --elevated-2: #1c1c20;
  --border: #232327;
  --border-strong: #313138;
  --fg: #f4f4f5;
  --fg-soft: #d4d4d8;
  --muted: #8f8f99;
  --muted-2: #6b6b75;
  --primary: #3b82f6;
  --primary-hover: #2f74e0;
  --primary-soft: rgba(59, 130, 246, 0.14);
  --success: #22c55e;
  --success-soft: rgba(34, 197, 94, 0.12);
  --danger: #ef4444;
  --danger-soft: rgba(239, 68, 68, 0.12);
  --warning: #eab308;
  --warning-soft: rgba(234, 179, 8, 0.13);
  --ring: rgba(59, 130, 246, 0.35);
  --shadow: 0 24px 60px rgba(0, 0, 0, 0.45);
  --radius: 12px;
  --sidebar-w: 258px;
  color-scheme: dark;
}

[data-theme="light"] {
  --background: #f6f6f7;
  --sidebar: #ffffff;
  --card: #ffffff;
  --elevated: #f4f4f5;
  --elevated-2: #ececee;
  --border: #e4e4e7;
  --border-strong: #d4d4d8;
  --fg: #18181b;
  --fg-soft: #3f3f46;
  --muted: #71717a;
  --muted-2: #a1a1aa;
  --primary-soft: rgba(59, 130, 246, 0.1);
  --success-soft: rgba(34, 197, 94, 0.12);
  --danger-soft: rgba(239, 68, 68, 0.1);
  --warning-soft: rgba(234, 179, 8, 0.15);
  --shadow: 0 24px 60px rgba(24, 24, 27, 0.12);
  color-scheme: light;
}

* { box-sizing: border-box; }
html, body { margin: 0; padding: 0; height: 100%; }
body {
  background: var(--background);
  color: var(--fg);
  font-family: "Vazirmatn", "Inter", "Segoe UI", system-ui, -apple-system, sans-serif;
  font-size: 14px;
  -webkit-font-smoothing: antialiased;
  text-rendering: optimizeLegibility;
}
button, input, select, textarea { font: inherit; color: inherit; }
a { color: inherit; text-decoration: none; }
svg { display: block; }
::selection { background: rgba(59, 130, 246, 0.35); }

::-webkit-scrollbar { width: 10px; height: 10px; }
::-webkit-scrollbar-track { background: transparent; }
::-webkit-scrollbar-thumb { background: var(--border-strong); border-radius: 99px; border: 3px solid var(--background); }

.layout { display: flex; min-height: 100vh; }

.sidebar {
  width: var(--sidebar-w);
  flex: 0 0 var(--sidebar-w);
  background: var(--sidebar);
  border-inline-end: 1px solid var(--border);
  display: flex;
  flex-direction: column;
  position: sticky;
  top: 0;
  height: 100vh;
  z-index: 30;
}
.brand {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 18px 18px 16px;
  border-bottom: 1px solid var(--border);
}
.brand-mark { width: 34px; height: 34px; flex-shrink: 0; color: var(--fg); }
.brand-text { display: flex; flex-direction: column; min-width: 0; }
.brand-name { font-weight: 650; font-size: 15px; letter-spacing: -0.01em; }
.brand-version { font-size: 11px; color: var(--muted); font-variant-numeric: tabular-nums; }

.nav { flex: 1; overflow-y: auto; padding: 14px 12px 8px; }
.nav-section { padding: 10px 10px 6px; font-size: 11px; font-weight: 600; letter-spacing: 0.06em; text-transform: uppercase; color: var(--muted-2); }
.nav-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 10px;
  border-radius: 8px;
  color: var(--fg-soft);
  font-size: 13.5px;
  font-weight: 500;
  cursor: pointer;
  transition: background 0.13s ease, color 0.13s ease;
  position: relative;
}
.nav-item svg { width: 17px; height: 17px; opacity: 0.85; }
.nav-item:hover { background: var(--elevated); color: var(--fg); }
.nav-item.active { background: var(--elevated-2); color: var(--fg); }
[data-theme="light"] .nav-item.active { background: #f0f0f2; }
.nav-item.active::before {
  content: "";
  position: absolute;
  inset-inline-start: 0;
  top: 9px;
  bottom: 9px;
  width: 2px;
  border-radius: 2px;
  background: var(--primary);
}
.nav-item .chevron { margin-inline-start: auto; width: 14px; height: 14px; opacity: 0.6; }
.nav-item .nav-count { margin-inline-start: auto; font-size: 11px; color: var(--muted); background: var(--elevated); border: 1px solid var(--border); padding: 1px 6px; border-radius: 99px; }

.sidebar-footer { padding: 10px 12px 14px; border-top: 1px solid var(--border); display: flex; flex-direction: column; gap: 8px; }
.channel-card {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 9px 11px;
  border: 1px solid var(--border);
  background: var(--card);
  border-radius: 10px;
  transition: border-color 0.15s ease, background 0.15s ease;
}
.channel-card:hover { border-color: rgba(59, 130, 246, 0.5); background: var(--primary-soft); }
.channel-card .tg { color: var(--primary); }
.channel-card .meta { display: flex; flex-direction: column; min-width: 0; }
.channel-card .meta strong { font-size: 12.5px; font-weight: 600; }
.channel-card .meta span { font-size: 11px; color: var(--muted); }
.user-chip {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 10px;
  border-radius: 10px;
  cursor: pointer;
  border: 1px solid transparent;
}
.user-chip:hover { background: var(--elevated); border-color: var(--border); }
.user-chip .avatar { width: 30px; height: 30px; font-size: 12px; }
.user-chip .meta { display: flex; flex-direction: column; min-width: 0; flex: 1; }
.user-chip .meta strong { font-size: 12.5px; font-weight: 600; }
.user-chip .meta span { font-size: 11px; color: var(--muted); font-variant-numeric: tabular-nums; }
.user-chip > svg { width: 15px; height: 15px; color: var(--muted); }

.avatar {
  width: 34px; height: 34px;
  border-radius: 99px;
  display: grid;
  place-items: center;
  background: linear-gradient(135deg, #3b82f6, #6366f1);
  color: #fff;
  font-weight: 650;
  font-size: 13px;
  text-transform: uppercase;
  flex-shrink: 0;
  user-select: none;
}
.avatar.v2 { background: linear-gradient(135deg, #22c55e, #0d9488); }
.avatar.v3 { background: linear-gradient(135deg, #f59e0b, #ef4444); }

.main { flex: 1; min-width: 0; display: flex; flex-direction: column; }
.topbar {
  position: sticky;
  top: 0;
  z-index: 25;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 18px;
  padding: 22px 30px 18px;
  background: color-mix(in srgb, var(--background) 88%, transparent);
  backdrop-filter: blur(10px);
  border-bottom: 1px solid transparent;
}
.topbar.scrolled { border-bottom-color: var(--border); }
.page-title { font-size: 22px; font-weight: 700; letter-spacing: -0.02em; margin: 0; line-height: 1.2; }
.page-sub { margin: 3px 0 0; color: var(--muted); font-size: 13px; }
.page-actions { display: flex; align-items: center; gap: 8px; flex-shrink: 0; }
.content { padding: 4px 30px 40px; }

.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  height: 34px;
  padding: 0 13px;
  border-radius: 8px;
  border: 1px solid var(--border);
  background: var(--card);
  color: var(--fg);
  font-size: 13px;
  font-weight: 550;
  cursor: pointer;
  transition: background 0.14s ease, border-color 0.14s ease, opacity 0.14s ease;
  white-space: nowrap;
  user-select: none;
}
.btn svg { width: 15px; height: 15px; }
.btn:hover { background: var(--elevated); border-color: var(--border-strong); }
.btn:active { transform: translateY(0.5px); }
.btn-primary { background: var(--primary); border-color: var(--primary); color: #fff; }
.btn-primary:hover { background: var(--primary-hover); border-color: var(--primary-hover); }
.btn-danger { background: var(--danger); border-color: var(--danger); color: #fff; }
.btn-danger:hover { background: #dc2626; border-color: #dc2626; }
.btn-ghost { background: transparent; border-color: transparent; }
.btn-ghost:hover { background: var(--elevated); border-color: transparent; }
.btn-sm { height: 30px; padding: 0 10px; font-size: 12.5px; }
.btn-icon { width: 34px; padding: 0; }
.btn-icon.btn-sm { width: 30px; }
.btn[disabled] { opacity: 0.5; pointer-events: none; }
.btn-link { background: none; border: none; color: var(--primary); cursor: pointer; font-size: 13px; padding: 0; }
.btn-group { display: inline-flex; }
.btn-group .btn { border-radius: 0; }
.btn-group .btn:first-child { border-start-start-radius: 8px; border-end-start-radius: 8px; }
.btn-group .btn:last-child { border-start-end-radius: 8px; border-end-end-radius: 8px; border-inline-start: none; }

.icon-btn {
  width: 30px; height: 30px;
  display: grid; place-items: center;
  border-radius: 7px;
  border: 1px solid transparent;
  background: transparent;
  color: var(--muted);
  cursor: pointer;
  transition: 0.14s ease;
}
.icon-btn:hover { background: var(--elevated); color: var(--fg); border-color: var(--border); }
.menu-btn { display: none; }
.nav-overlay { display: none; }
.icon-btn svg { width: 16px; height: 16px; }

.input, .select, .textarea {
  width: 100%;
  height: 36px;
  padding: 0 11px;
  border-radius: 8px;
  border: 1px solid var(--border);
  background: var(--elevated);
  color: var(--fg);
  font-size: 13.5px;
  outline: none;
  transition: border-color 0.14s ease, box-shadow 0.14s ease, background 0.14s ease;
}
.input::placeholder, .textarea::placeholder { color: var(--muted-2); }
.input:hover, .select:hover, .textarea:hover { border-color: var(--border-strong); }
.input:focus, .select:focus, .textarea:focus { border-color: var(--primary); box-shadow: 0 0 0 3px var(--ring); background: var(--card); }
.textarea { height: auto; min-height: 84px; padding: 9px 11px; resize: vertical; line-height: 1.6; }
.select { appearance: none; padding-inline-end: 30px; background-image: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%238f8f99' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><path d='m6 9 6 6 6-6'/></svg>"); background-repeat: no-repeat; background-position: right 9px center; }
[dir="rtl"] .select { background-position: left 9px center; }
.field { display: flex; flex-direction: column; gap: 7px; }
.label { font-size: 12.5px; font-weight: 550; color: var(--fg-soft); }
.hint { font-size: 11.5px; color: var(--muted); line-height: 1.5; }
.form-grid { display: grid; gap: 16px; }
.form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }

.card {
  background: var(--card);
  border: 1px solid var(--border);
  border-radius: var(--radius);
}
.card-pad { padding: 18px 20px; }
.card-head { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 16px 20px; border-bottom: 1px solid var(--border); }
.card-head h3 { margin: 0; font-size: 14px; font-weight: 600; }
.card-body { padding: 18px 20px; }

.stats-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; }
.stat-card {
  background: var(--card);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 18px 20px 20px;
  min-height: 128px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.stat-top { display: flex; align-items: center; gap: 9px; color: var(--muted); font-size: 13px; font-weight: 500; }
.stat-top svg { width: 17px; height: 17px; }
.stat-value { font-size: 30px; font-weight: 750; letter-spacing: -0.025em; line-height: 1; font-variant-numeric: tabular-nums; display: flex; align-items: baseline; gap: 8px; flex-wrap: wrap; }
.stat-value .unit { margin-inline-start: 5px; font-size: 14px; font-weight: 500; color: var(--muted); letter-spacing: 0; }
.stat-bottom { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
.chip {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 3px 8px;
  border-radius: 6px;
  font-size: 11.5px;
  font-weight: 550;
  background: var(--elevated);
  border: 1px solid var(--border);
  color: var(--muted);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}
.chip svg { width: 12px; height: 12px; }
.chip.green { color: var(--success); background: var(--success-soft); border-color: rgba(34,197,94,.22); }
.chip.blue { color: #7db3ff; background: var(--primary-soft); border-color: rgba(59,130,246,.25); }
.chip.red { color: #fca5a5; background: var(--danger-soft); border-color: rgba(239,68,68,.25); }
.chip.amber { color: #fcd34d; background: var(--warning-soft); border-color: rgba(234,179,8,.25); }

.badge {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  height: 21px;
  padding: 0 8px;
  border-radius: 6px;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.01em;
  border: 1px solid transparent;
  white-space: nowrap;
}
.badge::before { content: ""; width: 5px; height: 5px; border-radius: 99px; background: currentColor; }
.badge-active { color: #4ade80; background: var(--success-soft); border-color: rgba(34,197,94,.22); }
.badge-limited { color: #fbbf24; background: var(--warning-soft); border-color: rgba(234,179,8,.2); }
.badge-expired { color: #f87171; background: var(--danger-soft); border-color: rgba(239,68,68,.2); }
.badge-disabled { color: #a1a1aa; background: rgba(161,161,170,.1); border-color: rgba(161,161,170,.16); }
.badge-on_hold { color: #93c5fd; background: var(--primary-soft); border-color: rgba(59,130,246,.22); }

.table { width: 100%; border-collapse: separate; border-spacing: 0; }
.table th {
  text-align: start;
  font-size: 11.5px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.045em;
  color: var(--muted);
  padding: 11px 18px;
  border-bottom: 1px solid var(--border);
  white-space: nowrap;
  background: var(--card);
}
.table td { padding: 13px 18px; border-bottom: 1px solid var(--border); vertical-align: middle; }
.table tr:last-child td { border-bottom: none; }
.table tbody tr { transition: background 0.12s ease; }
.table tbody tr:hover { background: var(--elevated); }
.table .actions { display: flex; align-items: center; gap: 1px; justify-content: flex-end; }
.table-wrap { overflow-x: auto; }
.user-cell { display: flex; align-items: center; gap: 11px; min-width: 0; }
.user-cell .avatar { width: 33px; height: 33px; font-size: 12px; }
.user-cell .meta { display: flex; flex-direction: column; gap: 1px; min-width: 0; }
.user-cell .name { font-weight: 550; font-size: 13.5px; color: var(--fg); }
.user-cell .note { font-size: 11.5px; color: var(--muted); max-width: 190px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

.progress { height: 6px; border-radius: 99px; background: var(--elevated-2); overflow: hidden; min-width: 90px; }
.progress > span { display: block; height: 100%; border-radius: 99px; background: var(--success); transition: width 0.4s ease; }
.progress.warn > span { background: var(--warning); }
.progress.danger > span { background: var(--danger); }
.usage-cell { display: flex; flex-direction: column; gap: 6px; min-width: 150px; }
.usage-text { font-size: 12px; color: var(--muted); font-variant-numeric: tabular-nums; display: flex; justify-content: space-between; gap: 10px; }
.usage-text b { color: var(--fg-soft); font-weight: 550; }

.toolbar { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 14px 16px; border-bottom: 1px solid var(--border); flex-wrap: wrap; }
.search { position: relative; flex: 1; min-width: 220px; max-width: 380px; }
.search svg { position: absolute; inset-inline-start: 11px; top: 50%; transform: translateY(-50%); width: 15px; height: 15px; color: var(--muted); pointer-events: none; }
.search .input { padding-inline-start: 34px; height: 34px; }
.toolbar-actions { display: flex; align-items: center; gap: 7px; }
.toolbar-actions .btn { height: 34px; }

.pagination { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 12px 18px; border-top: 1px solid var(--border); color: var(--muted); font-size: 12.5px; flex-wrap: wrap; }
.pagination .pages { display: flex; align-items: center; gap: 4px; }
.page-btn { min-width: 30px; height: 30px; padding: 0 8px; border-radius: 7px; border: 1px solid transparent; background: transparent; color: var(--muted); cursor: pointer; font-size: 12.5px; display: grid; place-items: center; }
.page-btn:hover { background: var(--elevated); color: var(--fg); }
.page-btn.active { background: var(--primary); color: #fff; border-color: var(--primary); }
.page-btn[disabled] { opacity: 0.4; pointer-events: none; }

.dialog-backdrop {
  position: fixed; inset: 0;
  background: rgba(0, 0, 0, 0.55);
  backdrop-filter: blur(3px);
  z-index: 90;
  display: grid;
  place-items: center;
  padding: 24px;
  animation: fade 0.14s ease;
}
.dialog {
  width: 100%;
  max-width: 640px;
  max-height: calc(100vh - 56px);
  background: var(--card);
  border: 1px solid var(--border);
  border-radius: 14px;
  box-shadow: var(--shadow);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  animation: pop 0.16s ease;
}
.dialog.wide { max-width: 860px; }
.dialog.narrow { max-width: 440px; }
.dialog-head { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 16px 20px; border-bottom: 1px solid var(--border); }
.dialog-head h2 { margin: 0; font-size: 15px; font-weight: 650; display: flex; align-items: center; gap: 8px; }
.dialog-body { padding: 20px; overflow-y: auto; }
.dialog-foot { display: flex; align-items: center; justify-content: flex-end; gap: 8px; padding: 14px 20px; border-top: 1px solid var(--border); background: var(--card); }
.dialog-foot .spacer { flex: 1; }

.tabs { display: flex; align-items: center; gap: 4px; border-bottom: 1px solid var(--border); }
.tab { display: inline-flex; align-items: center; gap: 7px; padding: 9px 12px; font-size: 13px; font-weight: 500; color: var(--muted); cursor: pointer; border-bottom: 2px solid transparent; margin-bottom: -1px; }
.tab:hover { color: var(--fg); }
.tab.active { color: var(--fg); border-bottom-color: var(--primary); }

.collapse { border: 1px solid var(--border); border-radius: 9px; overflow: hidden; }
.collapse-head { display: flex; align-items: center; gap: 9px; padding: 11px 13px; cursor: pointer; font-size: 13px; font-weight: 550; background: var(--card); }
.collapse-head:hover { background: var(--elevated); }
.collapse-head svg { width: 15px; height: 15px; color: var(--muted); }
.collapse-head .chev { margin-inline-start: auto; transition: transform 0.16s ease; }
.collapse.open .collapse-head .chev { transform: rotate(180deg); }
.collapse-body { display: none; padding: 14px 13px; border-top: 1px solid var(--border); }
.collapse.open .collapse-body { display: block; }

.switch { width: 36px; height: 20px; border-radius: 99px; background: var(--elevated-2); border: 1px solid var(--border); position: relative; cursor: pointer; transition: 0.16s ease; flex-shrink: 0; }
.switch::after { content: ""; position: absolute; top: 2px; inset-inline-start: 2px; width: 14px; height: 14px; border-radius: 99px; background: var(--muted); transition: 0.16s ease; }
.switch.on { background: var(--primary); border-color: var(--primary); }
.switch.on::after { inset-inline-start: 18px; background: #fff; }

.checkbox { width: 16px; height: 16px; border-radius: 4px; border: 1px solid var(--border-strong); background: var(--elevated); display: inline-grid; place-items: center; cursor: pointer; flex-shrink: 0; transition: 0.12s ease; }
.checkbox svg { width: 11px; height: 11px; opacity: 0; color: #fff; }
.checkbox.on { background: var(--primary); border-color: var(--primary); }
.checkbox.on svg { opacity: 1; }

.group-list { display: flex; flex-direction: column; gap: 8px; }
.group-row { display: flex; align-items: center; gap: 10px; padding: 10px 12px; border: 1px solid var(--border); border-radius: 9px; background: var(--card); cursor: pointer; }
.group-row:hover { border-color: var(--border-strong); background: var(--elevated); }
.group-row .g-name { font-size: 13px; font-weight: 500; flex: 1; }
.group-row.selected { border-color: rgba(59,130,246,.4); background: var(--primary-soft); }

.empty { padding: 44px 20px; text-align: center; color: var(--muted); }
.empty svg { width: 34px; height: 34px; margin: 0 auto 10px; opacity: 0.5; }
.empty strong { display: block; color: var(--fg-soft); font-size: 14px; margin-bottom: 4px; }

.toast-wrap { position: fixed; bottom: 22px; inset-inline-end: 22px; z-index: 120; display: flex; flex-direction: column; gap: 8px; align-items: flex-end; }
.toast {
  display: flex; align-items: center; gap: 9px;
  background: var(--elevated);
  border: 1px solid var(--border-strong);
  color: var(--fg);
  padding: 10px 14px;
  border-radius: 9px;
  font-size: 13px;
  box-shadow: var(--shadow);
  animation: slide 0.2s ease;
  max-width: 360px;
}
.toast.success { border-color: rgba(34,197,94,.4); }
.toast.success svg { color: var(--success); }
.toast.error { border-color: rgba(239,68,68,.45); }
.toast.error svg { color: var(--danger); }
.toast svg { width: 15px; height: 15px; flex-shrink: 0; }

.dropdown { position: relative; }
.menu {
  position: absolute;
  top: calc(100% + 6px);
  inset-inline-end: 0;
  min-width: 190px;
  background: var(--card);
  border: 1px solid var(--border-strong);
  border-radius: 10px;
  padding: 5px;
  box-shadow: var(--shadow);
  z-index: 70;
  animation: pop 0.12s ease;
}
.menu-item { display: flex; align-items: center; gap: 9px; width: 100%; padding: 8px 9px; border-radius: 6px; background: none; border: none; color: var(--fg-soft); font-size: 13px; cursor: pointer; text-align: start; }
.menu-item:hover { background: var(--elevated); color: var(--fg); }
.menu-item svg { width: 15px; height: 15px; color: var(--muted); }
.menu-item.danger { color: #f87171; }
.menu-item.danger svg { color: #f87171; }
.menu-sep { height: 1px; background: var(--border); margin: 5px 0; }

.chart-card .card-body { padding: 8px 16px 16px; }
.chart-toolbar { display: flex; align-items: center; gap: 8px; padding: 14px 20px 4px; flex-wrap: wrap; }
.seg { display: inline-flex; background: var(--elevated); border: 1px solid var(--border); border-radius: 8px; padding: 2px; gap: 2px; }
.seg button { border: none; background: transparent; color: var(--muted); font-size: 12px; padding: 4px 10px; border-radius: 6px; cursor: pointer; }
.seg button.active { background: var(--card); color: var(--fg); box-shadow: 0 1px 3px rgba(0,0,0,.3); }
.chart-box { height: 230px; position: relative; }
.chart-box svg { width: 100%; height: 100%; overflow: visible; }

.two-col { display: grid; grid-template-columns: minmax(0, 1.6fr) minmax(0, 1fr); gap: 16px; align-items: start; }
.three-col { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 16px; }
.four-col { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 16px; }
.stack { display: flex; flex-direction: column; gap: 16px; }
.row { display: flex; align-items: center; gap: 10px; }
.row.between { justify-content: space-between; }
.muted { color: var(--muted); }
.tiny { font-size: 11.5px; }
.mono { font-family: "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 12px; }
.truncate { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.mt-0 { margin-top: 0; }
.divider { height: 1px; background: var(--border); margin: 4px 0; }
.quick-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
.quick-action { display: flex; flex-direction: column; gap: 7px; padding: 14px; border-radius: 9px; border: 1px solid var(--border); background: var(--card); cursor: pointer; text-align: start; }
.quick-action:hover { border-color: var(--border-strong); background: var(--elevated); }
.quick-action svg { width: 17px; height: 17px; color: var(--primary); }
.quick-action span { font-size: 13px; font-weight: 550; }
.quick-action small { font-size: 11.5px; color: var(--muted); }

.alert { display: flex; gap: 10px; padding: 12px 14px; border-radius: 9px; border: 1px solid var(--border); background: var(--elevated); font-size: 12.5px; line-height: 1.6; color: var(--fg-soft); }
.alert svg { width: 16px; height: 16px; flex-shrink: 0; margin-top: 1px; color: var(--primary); }
.alert.warn { border-color: rgba(234,179,8,.3); background: var(--warning-soft); }
.alert.warn svg { color: var(--warning); }

.kv { display: grid; grid-template-columns: 160px minmax(0, 1fr); gap: 10px 18px; font-size: 13px; align-items: center; }
.kv .k { color: var(--muted); }
.kv .v { font-weight: 500; }

.setting-section { display: flex; flex-direction: column; gap: 16px; }
.setting-title { display: flex; align-items: center; gap: 8px; font-size: 13px; font-weight: 650; text-transform: uppercase; letter-spacing: 0.05em; color: var(--muted); }
.setting-title svg { width: 15px; height: 15px; }
.save-bar { display: flex; justify-content: flex-end; gap: 8px; padding-top: 6px; }

.skeleton { background: linear-gradient(90deg, var(--elevated) 25%, var(--elevated-2) 37%, var(--elevated) 63%); background-size: 400% 100%; animation: shimmer 1.4s ease infinite; border-radius: 8px; }

.login-page { min-height: 100vh; display: grid; place-items: center; padding: 24px; background:
  radial-gradient(1000px 600px at 50% -20%, rgba(59, 130, 246, 0.16), transparent 60%),
  linear-gradient(to right, rgba(255,255,255,.03) 1px, transparent 1px),
  linear-gradient(to bottom, rgba(255,255,255,.03) 1px, transparent 1px),
  var(--background);
  background-size: auto, 54px 54px, 54px 54px, auto;
}
.login-card { width: 100%; max-width: 392px; background: var(--card); border: 1px solid var(--border); border-radius: 16px; padding: 30px 28px; box-shadow: var(--shadow); }
.login-brand { display: flex; flex-direction: column; align-items: center; gap: 10px; margin-bottom: 24px; text-align: center; }
.login-brand .brand-mark { width: 54px; height: 54px; }
.login-brand h1 { font-size: 20px; margin: 0; letter-spacing: -0.02em; }
.login-brand p { margin: 0; color: var(--muted); font-size: 12.5px; }
.login-form { display: flex; flex-direction: column; gap: 14px; }
.login-form .btn-primary { height: 38px; margin-top: 4px; }
.login-foot { margin-top: 22px; display: flex; flex-direction: column; gap: 10px; align-items: center; }
.login-error { display: none; padding: 9px 12px; border-radius: 8px; background: var(--danger-soft); border: 1px solid rgba(239,68,68,.3); color: #fca5a5; font-size: 12.5px; }
.login-error.show { display: block; }

@keyframes shimmer { 0% { background-position: 100% 50%; } 100% { background-position: 0 50%; } }
@keyframes fade { from { opacity: 0; } to { opacity: 1; } }
@keyframes pop { from { opacity: 0; transform: scale(0.985) translateY(4px); } to { opacity: 1; transform: none; } }
@keyframes slide { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }

@media (max-width: 1180px) {
  .four-col { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .three-col { grid-template-columns: 1fr 1fr; }
  .two-col { grid-template-columns: 1fr; }
}
@media (max-width: 860px) {
  :root { --sidebar-w: 0px; }
  .sidebar {
    position: fixed;
    inset-block: 0;
    inset-inline-start: 0;
    width: 258px;
    transform: translateX(-100%);
    transition: transform 0.2s ease;
    box-shadow: var(--shadow);
  }
  [dir="rtl"] .sidebar { transform: translateX(100%); }
  body.nav-open .sidebar { transform: none; }
  .nav-overlay { position: fixed; inset: 0; background: rgba(0,0,0,.5); z-index: 29; }
  .topbar { padding: 16px 18px; }
  .content { padding: 4px 18px 32px; }
  .stats-grid { grid-template-columns: 1fr; }
  .three-col, .four-col { grid-template-columns: 1fr; }
  .menu-btn { display: inline-flex; }
  .form-row { grid-template-columns: 1fr; }
}
@media (max-width: 520px) {
  .quick-grid { grid-template-columns: 1fr; }
  .page-actions .btn span { display: none; }
  .page-actions .btn { padding: 0 9px; }
  .kv { grid-template-columns: 1fr; gap: 4px; }
  .kv .k { font-size: 11.5px; }
}
`;

// src/ui/fonts.js
var FONT_REGULAR = "data:font/woff2;base64,d09GMgABAAAAAMX8AA8AAAAB4mAAAMWeACEAxQAAAAAAAAAAAAAAAAAAAAAAAAAAGoMqG4Goehy4TgZgAI92EQgKhJgsg8wUATYCJAOpVAuUbAAEIAWMbgfoKgwHW9CwkQPqZMnqN6+oAOo2BKCupqZz77Yb4rZdLCnUm2Ut/H7k3fcCc1MXLfjdNiAh8eLsedn//////4JkImN5PeCSpEALvKg/1O23QcQ8PKGi+rxELmtKviJaJGomMhNR0TNTgRnhxioVVIhoK4S0utuRCQ/Iv2wOK27ncY8U6iqsIRgRBNch3DfEIsERhrUjHlRyZkb19KHPjvzGWXXORexY4BuOwuFMEBPENDzR2f5L1EfrGm3Zy327rsSponp09jAYeZiVdslJf1Rv5Yy1HTI94/V+MjcqYWH+mUzecZW/e3+99ceWyn+4cXFxo+/y8xnYNfBvaV9FGlzjtI3skG4GaaA0yMzYbjBqhijFXVSiEpEElQozCMJhTYU3zFgi3PDGP/bi3+PPY7SlmPHj7qvtyCn3xs4p3+Z1HhTT+U+Xi+3wCbfGbMpba21QTDD5Jf6arE3tKSCOmzxgKFNEi4hlO8pVSu+n/xD+qUvfXuxKFw9qFchkPFoJgrLbQTJ+kz8Edruf3n48IWtl7azR0NCiYmfssiJrZ7z5eGTt5M2sjDWLrLJ2FPHh+bn9ufXeW4KDFicWGFiIQ7AxIiduQxz5Mf7wgz9NZCDfBOQX38KKGY2RjVhYCcNo2zx4MJnNwRKFnv97/jcz+9z//mplEJR4wgmEcZJliQaeWXqGh7n1DxUUi4oetWhWwZIFsGRjQYwRFUPCJERMZAJGxHn2ZX/P+xdJ4ba/sjpQ7EJBw2pdNT/gUlJgJA6EIyuDQiYrcGizu1f2/FrTvKrz34qdmEU0WfOQvEG70InUCvTx974zm9a0mX3wFAxhadoK4OdYQh7hcvcd+H//9qJAs8hCbi1sa55+sxjP+fddf99mw2snC0PNOOVA3r/OQ4PPksnXU0ut8S4fIHD2Lwagyi+jkCAEIHsEJe37tNTd0vv2AmJoSOycgF0HoDiAJzuaq5y65/R1slPiEOPerRwglVWPJg1J3uern2efBAJDCe7LaX1VSzJUSdZ4MvuJbkA3xCOquw2TcdBO4s0AWu6LNPknafJ5kHBle+G0758z1QWOcrgve0rboz2rM6KjfJF58wJcBq4lMF9WfBiO1wN0LkgXoQV7Qbq0pNVDe2nJgIrm3JsPIAgVY1xr/V/q8zfz9x1zSu93HQMW8QAGsGlXJ1Mwv7v/m3Lrz8bEBKIoggQCPOE4oKhN3AucZJQYidlL1Tb5FhgAkOn3+9nXmfEagKJEH4bGmLon5/34380x0g07VOKvAZLUKD+/GFg8BfCBDzUgfl5zQ+D4/SbSNk/iFtrI4o24tkho66KeEJG7e18m4NOaetfXy2f3eBGLbnCRscEdB1YwJg2Cvy9V69qfjZYaIOkhRAdqorhjzdIbrY1XWrZmU0yN1/27+/dHk40GSAJo0iQBJZAOAimORcrjQjcAukFAGgqSXRItuzSclLXZMzULkqJHpOQdBTtPkiYG7WxO6ZQOlz0d9xhCul33cNzjNcbreYmqVbOd7kYjzLW7c7fe8XwFv0YY1oFEaJxDuOc1GqcJj5ASnvf/djyQbsjDYQbFHj78uCRgjue/v5h+XevaAclbx/elt7jb7EzSeJhAaI0H8TmWr292On5dnCxKnx7QK6eQFMgCSgLnK3xd5f9+/9On2cwbSoqZS52hCo1wGLVKLy+0zKXmqeTR/g90taxi8QiPkRyMQmIswlhiAfgHLqf13+3fEE7sLgzpVjQmxnmAddRYhJ5fv6zZiUeIXTfFJ8RNQ61SI5+T1L/u2SmaJl0Kn5AUWaMbslxJIZziclrSt1f7TfKMlXpGV5JOmOdR2AMcgs5r7WlyOn1rSuntnFIKQAE4tPtf05TakZTSG0EroUC49/77kqwyvjkVO6X3vUNykGKAAmOWAFYoCTZBtaykrvJfZkvyjG/pKPmY7YqRa/mGx/SEzyy7EBL0LuXzz9NhE7grjFhEsohFCOEqRRniO9/+rUdq93S9hPAwJohgjDFCCI8w5pLZlq+B3pOn+hIyrC4bX/acqqqc2w3792uZ2fHe7u4upRORUEIQCRJKkSLiCkMO2VDTA3NlJaWGvPdKOpcYjDHGGO/VCCFE0SgH/9lfqm8JgTPIVDBJAQNGmL7ee/zj/zWz97GlVSYRO9pBAWGwbA73Xc0OY2q9qXbOW+nVCAoquEBlLMf14b+z0F76T0sv1UPVqhERMUZ8sZfzU4jS3342ocqX9pB75uDBvKjsr0kxQKEAAJgfQFECAh4IKaQCJY1SIHzhC1AqvD2IckAGUx7cIGqjHEQHygbxHTWD6IV5ML2xADHFdKBmmAXEHIuAWGItEL/6FZh1tgKxzTZgtjsHxHnngbrgKhDXXAPquqcj/pEYQCKFSg+SrIhB0pQySE+lDtozOYOkr3iQzJQOlrklg2TlJBB7o4VKhdEl+gShfykLRv9TLoQuVRGUlmgCCL2kDWD0qTaB0GfaBkZfJCkI0zItGNOxwRA2JHWgbGi+h7D09Iew3zMAxv6ouxDeve5BeY96D+GOcoPy9HKH8CnlCeWZ5QXhUysUymeZAkR4CF+o8LMoRIRbEgICBsATwBfAFwJCMiEQJDq+RpvMlAoBoMYY3oLofM/egxH8lGcWK8Kf5k1MRsxvE8clIeZvy+RUxMABwO0GB8AgQXV6wAwUAsolIWtfMtS2F09KQ7vn3Z+Yis6v2J5a/59K1RjOjmlI/CcphZ3C/kZnN6AAS5Bap+8EEP3kcmihgx4eAARo1k/BwMnvSTXKc0iPHQMhYQUP7huCssvBz/H4iXs66SMhX3DKcWq9Nq/PG/Nmd6OoTikELvegiRZTRIiR8d9zoUaL3k1M2HDicYsAYaLESZImS44CJaqQMPCIKOhYOHj4RCSKlVJQKVNOz6hStRq16jUKFCzURxGiRIuVIFGyNOkyZctVoFiFal81aNKsFYXBEclUOpPN5QvFUrlSrdWbrHanE2cuXLpWkEAbC8hYwjKFzmRz+ZhAJJEplFXVNa29+vHrz7+InIiYxui+num1LOQhb/krXriiLQbzWQQKBRRqTV0IWQMHcL5NkPs7Pdq79bZn8N+UambDRREYwdbze/SOSYeF+g4u8sOGAAtFJXlBWTNxNaMTMq+3t1LnEB7oW0GvdbO3YUvvzEP5XrAdRjJb+XsoyGGQE6HKH8OLW9nebk1cWq7BQKicSTB4kYziFkLWADE5yFE8Yl6DjuFd61vi4IIIosUUMKLqQTJJjCA4XzTp/EYFdRn9tQc8MeCFD774E0B1ahBMLepQlxBCxZ5IEkVa81hbyChj2RdyFpF8UsT3f/MP/7KTXexlH/tpo5ylw9Jl6bH03xnU6SRlVr9lnk122WOfAw4pubeR/W9x4FFHPQ00GmCgQQYbZax4m211yt9uueueBxxxzCX/uYYGdTxDoVAElAiKgtKVoby9Vf4KVLBCFaloxSpRySpWudqllFlTGxvS0H5sVLGNKa7JFFJCKWWUU0k1tXyljkaaaaOdDjrpooc+BhhimBFGGWOcWeaYZ4FVTjjljD+ccwF1X+brf0Nv2A2/ETd6MOnbg7FTWDodkb6ehQK9uoPd1hEHEmTIUUKjRoMWHXoMbmLGhh0nLjx4KVCco6bzyvXlSzAcrpnWItJkyJKnTsNd2p7QaZO2MWXGnMVsGx3lxAU+fPnxFyBQkOBEzvSKVa5SlWr/6/paAAgoGAQkIih0M3N0hhK+SLymif3Sri3tOXjrHUdOnLnEax5fnvcHU3t07cii4TlYEme3ODBb1PVpjvlKNk6nHfdNFufO9RmQexnuMmrGzVnww5Jlq9b7d7bOpm279h067tPKz5+6uPMOdU13vbm+N8HUzG1cLtx48Bb/K4MymwPo+xqSh4erBQwKSEAOjQYdBszYceGluNzN1A6f4UZrMLTDTceMtTn7ATdet0pgRf9MiRunuduydjqOu2aLc3J9zqjzjRGzl80dPQN92zB2CIs3V+vw4Cv+jaHZDWGHz3CjXTgbhdvxulUCK/qHIG6c5m7L7unok86dszrf6+HI24vDednBnj17J3uuPDNyoAjezc36Opqo7CzamQuXdT2AgEMhRYGqMOO0+lUbe9X27KlQoULFNuBQSFGg2saePXvf701U7mjkj1pRG5jCjDkLjlz48OXHX4BAQYJFiVWuUpXq6RboNl9viJwZhyk0wnsmSqLFiBUnQX7MfXwRPk0GvcVsnGGjxv2wZLnWJ+NU1A6mzJiz4MiFD19+/AUIFCRYlFjlKlVV9RAGiYsX3wofp8iwUeN+WLJ8sj6MZ/QYRq9R6wM/AR0yOsNEiKqYtV0Gs6vzdaj3S86v1O8TmLwAm+97sfy337geAhBQCERQ6Pp2scqRp0DJ02DrSrh3SmDbMo7lvM1z8T8L1Oqzl2Wk0PptjuR1t/ATIEiICOVKXjvtOT6dTv2pi3GZceHGg7f4vxhJO7Yh2M3sDn3oX7jFad4Yuf97wfUQgIBCIIJCV9hx5izUqgT7HEy99jHoRMZ+DaJ7XRiCd2NWWbgW1zYEOo4e7pr1Qt+LYu68QUHcTHVGAUw8lL9V8Z/FowJ18I/IKZqGqW5pDJ+uZStajU+afdXVM/hkUKrgCiVdaU42C0SByBAl2f4L/IJ3F20z63NKdL0HfUNy16FO+x+69CyNHoAvAym1NQiIMx2SUIRR7oeeNcE7hEJtaLbC80ZmMlbUxIt1t2jIFxr7VWJqVVJ5Vp22htS2YCLdKzPiY4T5d6jPqUHEQw70/cnggPr7hxbYYeNb7cxzarW1vcqZ6ND2y9nrTbX7bsfNtgomSu30RE7RTvYQ1M/9TPv5laO3l+hw8Mc6a6yH9WKp2A8F7sPkOtDF9+FC+7YtwkvB3b2t/Rz9Kr4WFTuoy649++dN/gZwz7GNhIujh7WlHEslHpXiLnjP5a0+cGmJXYtsBSlPPpV+tdxm62J26X83W9Ha+hJtadX6M1DTzZXT1wbaKataH3RL624lX0wnIQ9jusc1br/pGxxQFu80pbdWQh1edhXFVF/dACPoW15UnbEItip9uIeFtOv3Pn1NoVOVPTW89nzaGbUMQTCwtHFuAMCCxPNoOygq+svS3RR17bRuN0+XO/o7Vt82K7q88/0dx8tf5kpalHn0ubt3EdDsGZk940uqkFEt6eylByKkbn65xFzdpWEzHf/vqBZZ8Yuzf3I0I4/KrP9tt6kWShCdt/3KOSX/1J9uMXFhdWWcdqhzwfCjVoTcSx6IwbxRu0211G+D+lIGQtmQ1s4lneSdGm+tmmqZS9G2qDqWZd2UheNr9KfMo6/0Pt/m3sC7g+oSyrsYt1X75cFUb6nGrfve1CDSXtxs7ltAHS8pc3IkXsVxFzv268r8L3nslzujf1X5tXEa6WSQSTYIkGAgQ4EJCxFipBRTgvJKiEYCmDxdzEM/uSMndzzE8l3UKydeToMnEubuCDhvfhZkYRZfD5EKSBV6DdB6KGwF0gvpp3AQtp/IqSujHX7lxrVRqFA0s+LyeaZ+GqZxmkDNuXzygvUelIhBkaBEBop8owSFRokaFA1KtKDoUKIHxYDSTVDMKLGBYkeJExQXSjygeFG6hZkAGsJoiKIhjoYkGtIgZFCQBXEbBTkQ8igogFJESQmCKlsabN1lS4utR2w9Yes5W7ps6bNlwoap3aKQiEYiFql4TBKQwmGSiF4SNsno4bFJQ+8TNunoZWCTiV4WNg0gGlFoBtGCQivQBrUDHVAn0AV1Az1QH9APDQCD0AQwCU152QR2Pex52/dwgNUhckdYnSFxgcQlEh5x7xDvYqOtgAWMrIQlZaJFlITrz0rVmQpkl+Jy4/ObadbexdAWQ1sMbTG0xVPrd1PVVKtSV09Tc93WS/KnhvmtVf5omz85jXTVSkdhme8N5L7h30uHL9/F1Gplb9//kiGOKDYLt1U8f4vn1pG5/Pd4bAeVozvO5V2u/xcKWAgoIkRQVOhK1zdc5JjFGK8ExFcrtyoU4QpfRCoyVeKID+zxYVM++lWKnId45SW++YuuEOGFCi1MpD6KKEpIWGHFiE840ZUsAcuXGisQeYVCViJ8paJZmWhWLv6rFL5q4asVvq9CVid+qxd5jeKzZtGtVZK1ybp2iddRK510dpdkWY/U65VqfcL6JdiAsEEJNiT+hiXaSCmjjGaMsYwz3rMS25y4zYttQdxWxe2XJNuQZCfi7lSKOyvlD39yznlfSIoHBRgfZlE9nB/xfrjGq+ZXVRI8FphwPKF81sSQAB0Suo40hJAUBh0SOiR0SOiQ0CGhQ0KHFDqHjRL2hNJGaYoKzaQ0VyFcSgsVIqS0VKGNEm3VES9lvAoJUhJVSJKSrEKKlFQVnBrJ1chOKbtU2C1lr5R9KuwXDhhRKhw04pBw2IgjwtG8Pca/K4oIMpOzJpwXLgqXjLgqXDPivhUP3HloxSN3HltR5s4TK8rdeWbFc3demlLhxBuZt6uf8zb5xOoQuclXVofUTSpZHYJXAWEP7DUoBEqfX0NAEPQFNmIIMX2EjQxCRt9ho4RQ0qfYqI+avsZGe7S8Abnh533AmJom8cvrguVYUpPljN8Vx3EkUOaY69mJL84xD3kPfI75lDUgOuZX1neVIiMjIyP3B4HUAB0thehSQqBCCHhIxF50gqxWYrmWl5VXPe6gZOOKo8dhYWFVHowESIgEeMgCCFo4HFYD4qKEuMWHAHwIyLp9uwrRp6QSffPh01Jv29UQ0QelBOWRQvNMUfJKIXkvo0/r9G19VzIaGFKVC1cJCbTy4kgRxad4llCi94ym+qyIEqIXBoNVuiZSPPetRE93qZrZIyUBIUGEbsPQhonFAA+qt+8PTtgPsS0KWxLbT2HLYlsRtire1oStnzHM/ZszvufeRPxt18ouu9lnP4cc5pjjr4U3kR4gCPmvAx7GMUU4n2d7N93L8eYA8tviCZkbVcu5EqD8v/JQL/rjcAAYWrwJAhE9gi/+zn2Qft1Peeusy0jI0/OdtmqXnLhHj/3hQLDcRz3/ajNc15KXGlXRlZbLey97Rldwlm2CiXZ0pS9RXH/3d89vary+Xut9hvuG5w+1PtV6xRqAGA5E9Lta7eE7YyB8b/5kRpQxftf3kgSfefFhf2CkMo0r50+j7UmNJIMJqEZMr9coh7lHyYIidQwSEDdeHgGUMOU25rzFEEfcscaTWByJB09Yd9lU0VTQRCbNHG+pU2W3rHguYermJXIRlmgvsYtYxPtINEnWNS9pS4ykU2sqq2h7VZUB41TDIl5Njo0G73Ay7L1qcfhDbjqoNg9yLh0eO6cur/2hMZ+NgW/40t+aKZ1PCx9WPqy92FaCQey0haIgTrq6SYWWmZhOiD5q5qHWLPOolymbVrVaho5ys4rBGz6uGvGZnxdBKHShhRCBZhdS1DGvKERDC4smw/jrReDgYIAQ4ONU4QCtIJXfMcnyfw7QPyX/V/O37te18QhU3cyUtGFob+12EpaYJCY9Lp94JeCwyRcqKRi1ms9oLreQ3BQvddkrXPlBDqYTwvMWf+O+o7tIZerSnM40UPeMq1zNs8JYtmuZCZEfa1/vXu/jgZMz1jnbTabyJv4vI5DzXyYehrfyZQcvIke5yF1eXtThuGjA2Lep7jgLlDVZklLhikRPutwVrHhl/TCqr1FNV/hYH3eDGlHTWqX8aELZp3zu/dTB+9zq88kxK1cQs8/X+qvIxjW5mc2/sItpaavprSv3itvdgTVtaGsC3t3m69zQJghoo77vl2f6rHpfqrHOILerHRyeWz6q9OnqEPejS924fzfSvZ4cn6F61YehDMvPL2IENj9e2zd1C5M+zaf/uOloPsA54R25lW0NHOymL+4l80fxLvaoHnB393Im5OyQGOPY53PyfdsfOvHp0BI+fUDr7MDytOOd8OY+R3F0WGeSkz9+HDHjVKc9w5mf4qnryIbX9Ak+8cRs5nSAF8o57vFhSB/j87qA+S3kEi8dr6Dy6pKLGhRnwu8tXuuX+fJdPgB7YE1Zv+A/XlvgFVzJMYd2UAazDVZgzYNm8Bk8hzUEpTCPoBvmDHRCPKEPMDC0ktvAzEIEYK3CuGE1wlhgZYl+4wMICFYS+KscWAf0gzbgldzTsRdogPlY/Upf9QFIvIbXGuPV79dD2nG0pRyONgEozbQsA1YY1OdH2BsFsAI20Qcwm5O+9+8LwEPbqMEi2LM/rO4nnVaWOQHs25AWW+l7eC/yHwkfzHWR5iLxJMC3Z4KSgFQS6KMmQwJDFCw9u/yN0ZPKlZaYdfOcfA+xglZ1aQVSOjDYvhcvPwLuj1wk9hGRdGAiHUAiFWjL5WmLsj+vUl5hP3p62zECHQG78JyW7qt/6vtqhoXX9AEGXgSNSuEeWNNTaTX015d8mRQFcqBkYqOlOrIS+ahQNNuhKlAKZPwhOkYxKcVoHzXNo25hfdIQ5SFPH9ISaUtNfzvcszff1HIi7yoN9m7a+Xjbd8nu5+uZz3fpXzbW6lYxtD/3IAvxegLuvwIiI6WixrPomfJqWx90rb9LLYVklZh1jfm/P3pPtVUQ/P9hpIbRhIUk8GV4vgLqVtPUMHt39ivl6QUeRg3Dlw1cRpJbMqp0a6KioPb5xVjM88FmnzDGDAKizmmeG51TXJKgUTd7P9B4YptviorZLD74CPPtmOH6d01xUnGaR8QsA1d2fc0uYkxTxqjgJ0VMhVqrBbOALwHtQDtQqvUmWwHijXfWGFXj24Dtu1HP8QV2KEJHpMq8p44tbqE6yDtS84yZ1k1TtZbVA4OG/6etjW4V4rE8pA0+lnGrasHFAM+J/yT8D+nlx9epwnr/3rRgSAo4WrTyrcGAEWAk5kwAZAVkwn927GzIRIH0HZpBIkUHANODOBCfLlxH5VJBTQsEWgz4Y6RukE82Ptn4pt4nJTGpTw0FThYEHwpqvoUt7mCHUAcFhoO+stMIo8W54d4oEVSjGW0E2nNjVZNGHkU02K+KSLl+G/CHo6idY62eWED71HrY/ZbXfMjhLMabY5G/ULzX9uGrW2krWtmvrWt9G9rX4Y5CCZNGhtv4jx0mLBqYIZNsclVSRbhI7zjsuNNueeSxl3iIoNWck3xgv8D7q29JP7esNa1tfwfBwIII6mActshi2+123kVX/MXRT2nYX+2CevCJ7UQr/tl85IoeW4cwqpXbgla1ugMd6kjHYIcPb+pM94uV1npOCg3PLh1h8aaYao65W8ikv34lLSUJaQCijqnQ0bQhIaJVsIE+TgPwsD+Ra3N/4E+VudP4PNDcBIjMy3s+oUqynDajdUIC4x2xuVmqaYNKntgiNV0vGaKKYy5BPEhPWeOSbLF0pn69qn1D2hQljv5RRcNhhQXMKB4MYjGkvJYQroqgdfIdkTpIGwxiEaKrUK7ISTyiLHdxwy0ZKHtwRoTUOL9e5VVcdMRONBdQgS2HkBCHPMb7O0Bmhg53pKMdgzKjkCxdROwyRQ2TYUhgpuhbhUEfFhDOXjYRYEEDD1EM6jnOfLgQRKQpRD/LhANOuOD2my0hjOFVHA3dyqhmISu/n0vSwIUh0nRNeS02sSdoCDUqBu/ozstqbBNCEc1raxLbT5Y2rts4KCDIk0ZDskp488CzqQb1lqOjTDmUIm7FyzXpI4bC02sGqZsu9MipGPVpsnWP5Y9LqtgmmRR4wnPRlMkFubaVxw7S+nmD/K04cqVTz3Shv/o7DCq3E9E/KT02vsFhpCB85DByED1K2Pu0njt1KbYfjSlxOnlZHWZ1sjmvNORF3Ky8bfAP2w0hBhwAamAWsSCuusp5eaqJ/v8L5NGdwEiZNbNQAzv0W+QxDLiItP7gMMuP8iE/CupP/hnRf4e+P+Gavt5v8tvhA/W/NecJJsKd3zSxJPGJHIp+cBQJiu8nyReqafilvgZa6Wbw7PWN8poW/AOo1OIPDlsztFV38D3h+TXziPL5m2X2WSiggUBkymUcADowg/N68/vCdxCFdLihCHVmcgC6MAYEkGDgoK8ITBQSEOqRsobXf0YEIAwxSEQ6csO9tg7NiVMaEOgE/PtMhAgQkmWNPPED/zCCKbM3xRp2KuAiG9nDHV76jYiBFlNSPaYDeEVWclOQ4r2TOIT1+OwcqSmQ+jSlFR3oRh8GvUtFMI7JD8qM57PUhR5Ws+HqYasDJEjw1cHAzYyBu93g4PFqNHz5i0iOcYZL3OAeH3jCKz4IpUSjjzQnlgDlsB8ajRj10c15ny/5FWTGMpMlM0+WnIhdvBKWpOSlKm0Zylw2cpKH/BSiKEGVqmwVqlygYGpXr143mTtI3/RHQ5rQnA60oi3t/Uw3ejIaC0cuLWq6Ky0Y3JlzB4afGF+kW9Hq1t3NA6Ht7GKvrQCHPR/jRKc718WudN2nm0PiTnBv+58R/uGfkSnpySkveM07PopI88v4H68DBE/S4yfWcEfQunhkI/GoZvRjFVP/dw5xi0+CEpG4JCcz+SlNtf5uQ1rTncK+0qtfAXEk2F8gjpEK9rrQqlvD2Qrcl90pvoTQui2BXD58dVxvmuutlS0LRLbXWrF0/vW/yKA62mGCkToj4+ReTdtI4/Tfm/j/7TL1JFYaNN6+/bPRUvuLhEVPLu6bt1pf7pjyNEO5/VNI6PfcC6/nVWN9nHGzB/etxqaiVPnaOvYeYeTc8KVr8aHqU/6sFNMJrd8gFMpCQ9MYVQSWVHr/yEK+NDlNV7pQE5nM963dW2uXqK/pD7oQYDnkoHthzOPlfXcupObH8PnevbKv+TeXoyKv1Qol/65vdJII6IwNtXc08y9vg39XzuzY3TXHvmS9u30dotrwHyOhkfqVCs8ySucocixnzFr2GAhyx0w5WmRU3dLZll5dUnaFbbR98hKuER9k1+wAN0aQMUaRH3h//qpQVKnfiVwXuV0R6mnxyq+YgrD6FmjRp8P65UF+X/23abxKpemobhveiREdG/WattvlPUl02ZPUrzhi17jdESQSRkrcUBMO3H7pwZxkvxUjiQp4Yz1evMnA6zdc50lHEmGwxJf81x5te8HvsKSZ+cbfPrCKFLVtZZ/6VbDfn7vYa24CRC3VubHvnAkGfJlN8BV2xc5a0a7nvtBkq1286IGlEPPK+x4TNgzMjcV2H/+Qany5cSq/dhnpVkqXL0wNPLpGIjRDcIDsZiTNroExc+J7f5BzT/3Odu11tlge8by++HzEq0pCk9W4xhTqJPS9N4Bq4lEfJrXOv3sr20auoZXfPy0VLV5RvwVzpS1gVYh6M6cuJtJ0EPOsau1aZJlEjbw2L1kPV8lrpGsL/HjC5mQ0PHGlXzz+Wkyyxc7d2IxleNUr8bmhacOX0u0bdYIF3m8NMqYCtcGnZKdLT5hG1s9l33hS3oUeZ/+/3C/8f3OQdY6pJY3QtHKnYd9k0wMaqZPK/YAW0Y8PLQMo5P/gA/kzoJc0DZxe0zxE9JbWIaHl2gaTZEwL/wzIAAKqnl5AIetqviC/7pKnxKQ5h6n+MFuuBQr9a7k1Ntlur0NOOOeKWx4oV+F9fQ0RtZMPNefkcx2eVMeiAbvrqzUuviDjs7itzuCbKhPD8hoNcwh98he65R/rnV0X6ZQHN9mJKcfMVPxBODu1N8jdMKYIgrKtd8nvxZvkWXtHBux58ahvVaNF4CNh0ko6S3+x/kIhQVsBD4iLhCymG4k5ChdhmxEpSLX+Vgw/YMvjtqP89wMuuUlQ2NCvz7h+lA/ytwr9gkLD2ytpR2geFf3fylWbnhOV4y8ClaH/qhejnIkK6J83D6FRiJDizWJLOZXU0sxHom34J/fvDqOkkkUBn6n8108dzXTSzyjTfGeFDfY44W8jBxRggbft2EEGGjCCfeBA8EIYklSEPFShDUOYwwZO8IAfQhAFKFKRjUKUAwQMsByhHb14rRl8wx9HH1N/hMTQEgNNHNwcVrCFA5zhBk9EQ6GfRIMpm2hJG2PkScdL9hRk1h45Ef+zqiilqUh16tKYENrRhV4MYBhjmMh05rKYlaxjs0Ps4Sh2Ek64oQP5lgj+4D+OcIoLXOMOj3jBO74IgyzZdtlBmIBSUSVdgFjFLUGJC8kyyrxtPgbSlL5MZSWHxtr1lJt8FLQVRShOycpUvkpVrQa1qlsDuqL3+qJfQmpMM6xC2hM6uf5XejCKsdhzbhozmt28Frak5a1qbRvafCCbZZ3sYT+HOApB1011tgtdPrcwSENsZKtzOgYMc7t7/dof/c1/POQJz3nFWz7wmW/8FDQRiVKGLszhDH9EIx3FqEc3xoHELi79J7j/A3o/5N4J6JuAngm5DyKcta4FDADQpSAg9x/IvQdSH0Egl5jWqg7QASAEGGj0SwAPaNeb7XbQjJcb4tAMtzW8oVndO5oxJsMOrV1o58qtW2jFmpNVSput0Ey1NUThS9ZUwW1XPLvTVfCm247GhS6UDx3+OGJlfe3z4q9YrGln6B4fsZOJkDR+l9n5HX6umNPL8rf0dftr10/+2l7S3b0Ha5pND4ksfx+1Bka5cKkE5KenmaVnCVacQpNt0oLSuQTKW5cPnJ+rF+jD7VH0V8iR50uhyCj7poDvM+cxH76DMpf45AtrlyZsm2/SGQ6JkdvPDw4nWUe03UBrHFPfrpg/15B74FB9/va8+f6Uv56//QLEzIwfIVz9eI8Qaw9gbEA07lkLDwHz9LfiUc7zjFo/Jng8EYRemNm/mHiQCP1u7v/0qtUw6A+ciNVTc2fwMDfM5036Ej8279Huhabf6V7FU/PDxk1HZkGspllYtwv8c11GDpU8sc8D91InsU/unueDjXP6jFngLlvikt1FIfsMjE+esG4jqHMWZZM/qyd0q5rwtpbmulHahJUqw2sStu1lc4m9JIRFoy57S2xqwFYJeXtI+GjpZgmm1vf4xzf+4cxrsD1O9yeYurs/SKKjKz+fjny4DpnfKbDeyhCE/WSUoznhWOeicjwc7qOX4z7cB/s5GIA/Ce/FTcJ3F1A/827vCsvh7uCBKFRpp/88RtieWtAMXe41ujxruM7UdFlesHV6oP5s9hJaWBKqXvknHS5TyCe28Q8b/B3sjLTQ2JpwW9PDyiYQVxajKbOX/GijQqyQj2dmxiX89EMf8/tPn3tgeOTaRQHFa2G1orNqSjRNBQKsmRmHIrlmsG6eDvrlA6aV2+/dvrQyIIJSdAgPA8V23Fml3gUP/pDgDBwO6S1weaUCVqNM8G6R4Xu74+vS7xWPwbLI8GhWung2xKtNUDxsgT9aQXVFeOMPeNuI/mKQ/3menD4d+VTROiv9Ld/ESzaLfYgjE/xkovXR9AfPY2VI0YZb1bZoUQug8qKoxwL3KMMiGyKQ9CkDxy2Oz4pFcmZ2MS0Xrmby00nMILVJyGyI99y1QD9HcHgujJ8H/jxuNOEJPO7AWZx4jrdyGrLxnnZbBEuG+LUCv246L3FcmZi7i34/sfv1Olr6Wh9S7ge30nFOjxS/dgXxBygSGmw+BLYe8mPp1T8cesZ2tlTNwEYM8p8oLHcXnKu2Nyv38/e5xBOysiwf7RURInHR50uPV0et4r2NSBG5yBsGX+zMV3MTaerLl/1VF2fCcSAE5u5ClPQ0SxJZTyLWc4QuRPkMSVfti9NRgafw8ztwm4f3FqFXsaNDYSYSWMTTDDqxbemUlMU2XslI7QRfNUYXNBOCGQWFIvna/hVEMCbnmnCUruFx3QT1kh7yCYXDEiZkODN74JURtzdJpwH8vYb+euap3FjmQF4lbfeVaB9gdKj8D6xp/lMCMdGGGLrTl8GMZCzxJDORKfzCdOaQxyKKKGYl69jCTvbTzSAQWqPP52nRWbWVEGTXaoVevEXTPsVfbn2unpNapyqyTFkz2wfcsgzTsoZe6my+Sy9w2bZnQ/to6ORh3O4K6OW05yN8PnA67bQ077TLomQzdfvXfl0jhj/5EyPgP0qkT8Khhie+BNEcT7lOOmzXE89PUoN9q/8aUJOlibp1VPurU53PrhGvT8i90r+BAhU00F3oPdxOP9gC+b0aZMhDOwejdkQ9QDqDHNi98PXXrberPzHAB/uIhtR1BTr06v6hOk2QOz62SzDO3Y02uOyetI7e/0u/3p72teNQz/ue3Mc3/EjrxXMoQHO9rgWFpuhdnq5FD7k8VsRjRTyXV625Fqkz3FX9T9DT2iZZWPWTOHkyNvwkTUmDa2bvvx96ujphPM48XfNDCi49U5FqwY1n6i023Pu3ypt49jqw4LXh4+9Vz3/hjykEmfwiWzIhe4EaeliC678H2ST8fzqfSERfFLop/dJ/bhGF+7T/ImovS7GlkXsvm9SseTx+uefnV69ITbARo3tiO+dOHQTSXXQchZuCZmzkjyNDFFWUpp/1gx77fiApSxxiJiAiZKQgg7mhfSawSpveiZad5z5qg+L2sFPeWFga1oZ/kjEPtefoQln0F++LK4t3fqHsL2HlTPk7PNz6QZUlATQkl19HhfkwRAyt2tDIXf+T3RQzLQlInRe6WiSCZVNHS/v/q2hmLNhx4cVPkAgxEqTIuE2eImVqULAKkFAxsHEJCIlJlZBRUtPQMahQxcSsToMmQUKECRcJK0Y8nCR4n2TIkiNPoRKVatRp9E2LNjQWT6LQGCwOTyCSyBQqjc5gtjkcOfXHX35uQAodLKKLPi6kMlgcHiChWCpXUlHT0CogQGOi0xxLXPaPpFBNCdLlKbPGOpvY4XiR7p33jbrJ9/pmCsxPBoKwuEBoYLddNJxB90zT8s4o5lUlBA/F6d/MaJsMgeQttF0HIeiuESuH3AEzFpXlzhFaPlRWrPZG2uExxhonTvzbX2kVqvG32Ho0eu2z3wEHHXLYMcedcNIpp511zgW/+2O8DJzzfSU6DCyMbreWtIbeUTJXlhCzzTFPpizZdmNVqi1To9Zy9Ro0W29zJVTiEuP1ub430d7LgBt4g+4UyRTGxveWDRxSKA6bp/sNGGGFA274UEGdO9znIdo8Q4dXGJNPEaVUUUs953yjShgECSGBkEPQuOA+FChRO5JzYWbDFiYxDmenuFdWMB9spISpOL3J5GskLu24QS4niVUeRbkbg5ANVJOwy3Y/j007JA1wcs7yFCI3l93Z3Ki5n6ZuFN1DQRB4bjZYdZ6D3CB0bvGgdmLQL5/mhwC3xzEnFqaBAqiWgo4MuGOAOQHopm+AAAWhnEH8CohtgGRmkFIXIFc4APMC7MxAvZP/3PMFKRzJ4TO1tNLPpUgIGjgMSqlmj9MF7J2qqbeEpSIthYqgdn1PJPNPrXyRRmmdzvkph3M2V3In/xe6OEqj3CqrSqq6hutnbZnJd/zKzv6EBD28CSSYEMJQgZLo7ANKMvGBkm05AJQcgAdKbQqFEp/kkEFJ9JGzZWH1Om7Cig5UOjLEII04x+KPsf1ZCQIZTDFdEyaCiKaePbDVQZQ1K2NxrtxsI1UX9cmiZEM1C+Hv2YZ8QoZnp/ZZQ5phSu+x0g/sDdXsgSN0mGeCqMs+70N+t1pzLupnlisN//j8YvvPI4PyXNyMUsOPonkaD2mqI/p7H2dSDVv5ol8OuDYcmOmxbHHEDnsctElcHPQs2lZzoo6bi649xHqF6ODWiUOAs9z5gTT1P+mRgENa/Q51DTp01mFCGpO2LK/XsYWVV4TUe4hBNCYZJ7Jjf3wZJlijywzehJt4Y7Tql10RIGv40nLm+i3Bz6YH1SJ17FGrEMdlB0WuNWchtGDRPcbmmh+ss8TyelWaY+pT2GGJ0ZiLMY2Ovz3Zl03LXr8tR23aTI/jCLLNMbvs3x4KkkOFdptV3TPNHlinNj9/chcWYfTWd06coKXSiyeOmU20I540HOSx8Njd906OMcIUcyyzy1kQHewxUocQN2nO8UrLz3wbH7fZHqecPRLj/0WO+89iolkyVam77d8dc2RVJgFafCUAAcpvVzalmhLmj+2bMKOPoRgGPeMh56hpQwXvk4+EwlRg4u0xHag9/uZMbJp/1k/aLNKLF78xPzDIoINN9iilCs+75kunrac/AWHi1bpN7O6hxFrO8/qyQGaEIeb52QvJoXcliVOg4qYOAtmVhtUpsqsqKHcTolFYRgApkGQk445APgknSSHlvUbdkLRPCHL/N+cIvz+7SQ0311LLPJcMekeifOU3hUSnAiT+3Bxi/JwKNcsiT6USIV6Ryps4CCTkM50+DKWKumFbGFZdRoo1xjgTTTbTbAsts8KaTngYEfhNxza77HPIMaec80ebXXbdTXc99I//BkQIOAwBI4azKgSV7NDBqJS3YVMRTrjhVR5+hBFXTGVkUUBFjgjQYiBClyhWHIXwLVKg2BIkSlVQihwjVVJl0EgGOSEMG1TYvrBFwwr38kvLSxhZgH74sv02tjBLxzsBHIaCkQ8w3BhaGGCGBVbY4YALHvi4hRBiSA01CCGE5AbjIECDMV17NjwECClChBgpxZQgw0DFuIM7O9E//L7mhyfBNPMssdwqv9phjwOOOOGMCy6101V/u+2+J154pdW2w4hgpHARaOSFHiZlEEQUSSVUBYISavJEgaUAihFqWwBXLRpq2EfevmiyFS9++CX7gMW4tgCY7za0nC0MCSOBC0MtBze4qTQCiCChuCpkoYiqXJFgwEMy2Mfi4ahEQTV7yQ0hsqKWZCa/jGBnc/mkH1x/MTIqkszxmQkmOHr8qU2YijDzvpPYzrqfN3loF9DNurtg/dH9eBAUazmKKs3UkAi6MhwrC9QI/aDfp4WL7JR0dGlLv7Wql766Yn+y6xDIztkPMxGRTqLRaSQ6g0Fn4+h8sL4woTV2Fs1rSqPF1xlvF9yrWf/w1gTvOtqLNlTK0GPCbLgCvtXgHtPNNd9iS0eMoAAE71rayWMoKNBQTY3B8mqrVotp5phnkSVDIEiAhAoZb5qRyIsyuWP3Mw7oW9hQh5jXZ+fIE6+2BZN82HYa6tQGkzsakEBjxMBV0rtqVefcXf+MRDO5DMR8zcPr4zZySiujijCRoiQ5bAK9G+0Xy620ylq/2m6H3fbY74DDjjjuhODVBbwukVXIb7TtzItUl5x74aUJ1Z0MTtUY0c0WvsthhNCAdVZACRXgoMHqlJqFSkdFuMykrKoIUWLlaK0QQtBMDfjsb3Hd32667a77Xvhv6FEPM7r9FkZTQ2Z2ihqa7EBWRCnQZt0UIq5wSJkxEsplDYhlf/q9wWiahhYptUTxQd1XeTUQvLAQsWo8EYsdcL1QdfhqHqSADBCBALBS1uFpD0X0NGoIUwKUo/eQa28P9ugMk18H9U76aSgE+YsS6cQ7s/xp3/OOO6xCYwp6D+soyx8+Kn/kaNwxXraQRbPULGYiAtUEekX2Gw9lKuvYTukNhAWGuilBm/OhkH16+vT26ePTz2eAaZAChAwRXaYg6kDyZNcNLsLYP+XJ/0D5/ocqHKNMLXzlES5fTNafDWSD2VBQtdYhmtO6/OeClbW8+2CZ9lex+g7H7Sfq3/liKi32mXL9BxPWmJOU4pq+9JaScItaYQSaFBURsoQi1MUvJBHDNURfspxIPkeX7UCECantWezbwm+wu5+Yck8Zh4ZHRsfHJSanp2VmkxsCX7xMOno0aElwFeB8VsQiANHCKYAYv99/dhVLUfPxuf1GcPrjVYCCbxD7Ae7Kl+T/q4GSbwxAx88KAI9uy7+vDwdAUU5+bxhMfi4/+LBYhT8SfgHQ4Zfyi5iIj+wgxEFc0+qS0Ws1qUd9+qHjhDDGVMyD1WlyydC0fbNZW64V+0G/av12atf2aO/27YAO7fCO64ROanyndnbndVmXd003dHN39Gj+ejXVi73ZF2spW58YDx4ICaqooYkBRljBFX7Iw2dUoAHfGIJdpjFiMauwO4LS0NIhlSzyqKAdmZBF1B8pVf43+L+f4VBGHWNkkk85FbTynSVW2eS68vv+eZo7Q/mU1ZzEtLsyNwAdbGRx92dZfsJf6VE3ml0ITtiJRKMgC/oeYXwsw9SHLH9kE1EWV0ybRsjQAPmuCgfvv/kWsH0I/BKfWIRcJzXQ9+eyzb/CdbZz7PUr/CD4Y9Z8asi/n2BRSg2dZIx9F0KghQkWWWGDy3m8THWmMsNJz1pOB/ou3anWiPSGeVLCB8AN46y1MKCRARUMyORtrSPfXjkg1khDDTJQf8MLbHcFtg+TxH0JFWBprDEFyL2Cz78DQV6tb26+aQu+/IXB1v2U+wzpMnGTokyl2vUT+7RwSmFxLmJ1YXkWFmIJIO55EwDyys/dsDHMBZulD4A98AMAWipnAMqRQ8OBcCg65B5y/OFPPoQcgg+BB18gmzq4vRolyYDkAUiBTW+mpqv/a9QuAUtLZzCSa2OTDTM1B1OGxXtq2IJqlkdzLV7BdhvLX/iL8svgddmZ4zlt3VcQLulMju5DT8zqqca+wR4ipU9pRwi6t/wObgiU3AcJMKu+Mla8/MMHfUGZoJfe0A1CydVilnwTtIdayGHBzLovnDZPsBHGh8ZbV9wwBr1I0M3BHQXdU8wYmGiQmZ0HGz5UjViVulQ4oQ6LewLgQh1b0Wkh5piGQyFcaLwlWStpaG8kQqFUUqYzG67UB9P42vcGq1REFt8Vvf6U6qQLZwutA9TY8NFCDCU8UMMGAnGeo9qMOJLBeOKLPyZ8pZtm2pmg0x1GhIML3BAQ7p1YozrpQZgiZPqLadW32WAN2ttO+L+COC9FQK6hoHRugrjrarlqNWpvmIU3YvQiR6bMboqZsOJJWqJJ80SVTlbD5DRO1140bNgTW9B3kLs2YucKNp4qb+vn4GlcvYSzF4lwnFCH8fY2Hx0jUO998D7RTpLgtDMkO0e630lzgUx/kO0vit2j2uNt9IiDjXBgsMpJocB+AfSJCOwWDNyUWO5KMrclkYeSyzMp5YkU8ljy9W9g3uhlXkn3XMd0pFCXfJfDOe3moaDOtxvBeMxjO97x3K0TmeBJTPjEJnSr+QkJIYI6pY5PIquY86I965Oc4GqaXjjU9K7c15OrLfqWu9LVbp473Y1uHrGDARMGhcFqOYsMRl7HQUUNT8U6VNG22jnruQHquyeZCDgSonbQyz+l67zuy7jow0oEfd+YClW4gr1V/vKd0+mvyG2QyOu6rSpXJo/m2y9bZcdxqjrGqt1Qo5vrPX3K2Rf3zS1d/aXfp0u9NNlkP1Va1ipOlsIxOMNMs8w+71sFFlYX/See+adKuDp//eelV14jIERAETAE/CxrkXvd9+EHiC91gOTbNYH9CeR/gf5TgfcvMHzysQX6anNccEBRToUhGCJFUDEOWhkQInAaPfgcHEob11HWMrknpFHrgI/MdzkVZeku0Va1PGent1AGZWm0RThGZaX0EtQeuUmEfXkH2Xnmus6fkiAeivBaIBlFFPDbnny86ZDmAioC2SkBiGHGGJGlSqSjZGUCDki2XIEBZ99ZYY4DscNuTJYiyScvpAiZQRY6NoE7plPhaedsLw9mOLF2UhgWUhc7K9a2A+YgPxqgCKWilr6w1B5vL9KgTyVT7rLCk21LgnIAZ4xSc5RF1gQpebkwP453RWRnbEN23Nf+hesm3g6ZQkLE/tupqBVjT0H2nZ2XSjE46mQGwTtFOGwWS8oJm+VGMX7GwZN5h3W+iaXz6CamuOcKWrjvlnP468/27aUlyopNu40syp8ph+tngiyPSozmbhXHZotCp6xAHRU6UQac8UO8kEfYuYHS8a8czZuxPePR8STbx+CYjTYtI/saPjz3lnuMOWZSlqtKkG4y35SLt5Ib49xTADoEC5X3MQ9uL06NzZ4GR24m46EqFguhP90ztiRhL4bhwSe6yaLo+6TSvkq5jBuRBawF0lTT3oOAOY4XKS3tiUTKwLq9rLOTwglBUomcJz4Wj+/H5WQUmVhpYW1W72sonp6IhJByUsAroZgnrUaSH5RzgEdJWMffY2uAYYgiBngUZhNEUipra8zGGvIxYwh6QS9eujon6oaKqJwS6B8CqMSYINlffuIsS2CYh35SeJ0ao3llzFsgDMFKWPpsbYCqI0ZrKzJaZ1d83ANzBaAJOW0y3kivixuudaF5GJmmq0itS8OX4a1kdkpZo9SeDMYzRLRs2DJPiggRqi0kW9+XL9EgET2mE7wbdPfmZ9v8qDRxrTON/8MQfRusudf34yiQ66iq3e2WtQDM1I6wQR6tOxthqKG+AfaEf5ftU/EGzVL0OtYZvQFWAlAQGuRoPg5DyPH1lqZVljke51FScpiTfOJRwQGVBgbaAez8JnY8x8eLT9vrNnOGnjqj3t2B5I3NT/XA13ch0bhsaDzPi8jzrqunlICha8uyiZsgDJr+VspCtki5kkwagqbgICKKXtMEwOnl0UQmGMrff+Z4vdSJaSdqW9cS1ToA1Dw3ejTgPYUVr/QIlYIgiMFUoonLxzS8srmtsSMbc7+f73X+H2V8Ep04RStSXucdNzsvkL70VBy6sHzHTTPdGTVRp1VHS7FhDwwTGIbvsQiY40EAOHUF7KHufQz0fcrKUlqSwfSY9XoAG6qVKmQ47HpLyuGjbqVXG9pGRZkvEwpFXEh4GJNMAChmkZFiAHaEjTBNkybNFm0AsBi0ZqUysOoDh1d6S9YnsOYu9kCqaWw4pBe96TYjjVyXB749QCFG+0pvUDasezXfNV6KEAPsuTmzaVd4KRMxeTFJ1w7CZvPirSFNgqu2kbCYs/EYOaFN8fcUKijqhzLhACIICIEqTZfiKDENAbji4KFcNlG5q0GFjIg9YSHRZyiAOXCtygW00Hd3DiE7VbtAhBeXJCZpdctdPFAFU74BFVFK+EA7cMWVYjbJMzpYfVqKgfY4NNYlGemEDSxjBQqZwyKHEeib+qv0waECuwUyhSS3MZQjySXmDQjXXeo5O01hJo8x9ZtUIx8Ij+gOgmx88r+RwMngkQRT6IEADuoFTsqmSynucYOobYPWHfQRA23iijGWoOK3aZ+YHZBI11wlMXvY03hYv95y0YgjKoQSjndCk8H4uD4agkEnCOvHKMN8sMnBTxJSbcJ0oPYItn2HQ3J4EEm8QNbjDEb4FgsGFPLnKhKyNexjyYBFhhrNVSF5YDEVkjGFkVVFLkRsUWZkkqM851KVL68NBBm2dZtXh5GPbMSxNeWZKiomWjw1bSwhDp2/yLmH5ASoHbbHoW7HkNBECWB/YKND3WGbovAsAiN6E8BCgUrZS5/JWI7ylm7hVklocNinFRrxRYNNCO64nFxeSAbkIjQYNGbAstRXGVwSeF10ZwRTsgx2aaeg++JvSYl9qWkbtlU2B2pAazQjWnpgUVhgXqBqbK2nyGVNnBNiMUhgEpEhuts1QIyRylmL0muBdbV8xgpHLi08XTTKMBizlt4Lk9bocZV6yvcdeVFV7bDgxaYQeUoayH0E9UUr4ZFNHLhiKwGJqcBtKWA6sJboCyM+QjzYueqAdH/AkGYg7pZp+o+3E2Ks7vREgUti7hUIq9pAZk9oaiN25tpk/HQdPX7Htc8Oj1xBK6hQ8Ajo/z7B0WAsU4KBsl3qA0WELs78HKyeUO3MaTj2+OIuNrtxEtZsho1QP+WWqoFAIqJtgidZDHh5lARXcftSG8oFuG4CNTajrovxSmbodDBGC0AyjEFCMi76RTnKI4CNz+biEIgwLLyUhZArumAaovRWG0UGXe4AF2Vc42Dt8FhUpMsNKd+korXqYGIl2C0UwfX6YhlOqth9NYRkh7qrPlMcylWGqI5FVJBELc/Xaz6zaD4z3eapaZqZovaMmWwRb3MC8vo7NjndwqggK9sQHDQLsAz7D6NVpXPK286L3vzIeEkMNkG4TDPSjqpMcZ0nuqyGlzad8a/UQEpaw9ZTKQ/AvTK+LI94AlT5qrtqGe9G81s3yfppMChH5ZLDxhhY2iJQgrj1wSd0KWqnoIPn5+F8shuh0q/ZsOJaEtU0fzRQ7+8ndo9ZwGCQagaG2la169laE7wAb6+9FNvOb0kjc4d2NeUS3VX3m4lBMPt0wvFxead+z9wzwo3SzNyUJQOlGNX1UaK3LmgU6T13cRXsahVq87TRxhfWr/jxBKZ622Xl3fqYHq1xZVyOVAOpakRSIH6GaXDXubg48ws1smaiT8rxJJvBjP/ZP5JCn2lzIOZ/G/O5rJsx/gU2S+uH/DIBEW/qQBFm3EESQYEtkepyKGXN2WBOgBZTEcR56CySGYBJCJGVVIO0IIF0at2LLANO0eH4TCGDGM94oYtsyPDsgaXz+dkmJ6Q8NwY2DHBCdYoTEWeSCGsdYrKPgKVmyFMNmb/2UDRQNS+06HxnIwD7V5MSMlxsXAWogLDeqFKK3ed+axZ9YrOkn+i+ZhCtUy/vAMAeU4yE9oAgCxHnK7CVYY6i8SHOW1I1bf5hQzFthaRKe4DYsF2ktLEgeGhRUezranCEutknnJKUl+713c7QVnUpPKkiBAARsmJ5nu31LBbBL8jCx4zXmisOaZKOVVoBjywD9CgLCMejTajTjDbCJMenrd9ubse7u4dlmB+DHJJiGBLnAx60bDf5g9pq0/wpaD8Fs6ykCLN2kjHTL8eRkFISwek7pUIO9/Zvx+vMuPlG8yTjSIIpMv/sFmLvzFMmzSZPk3nfuYvGLMSh0AWh+UxtRIOUuKcVBN42LPfp7D4BMzOdQjFIEGJz2EgqxEQutEjF20DfkhXhW++o5lHRBJMgZS7S+6y6wE1g3HruAmRbQWXoxd6gomfOcg2HnlkPmUGVjgusmC2Fpo5U1O3XCAIYHPo1V8hYSEYrEYZyTsdpzti1ZUbzVCX026rhAyvXoYWnezvNvXGQfKhM+WQHDabJllqPW/0DAnT59PF8m6rugQSHz3C8cO8kQQa4oa3FGuudTQ5sJwRZJQ3ljkqe850/T/CdHzBKtRt11ndWvb8AdFWbhcvW50xHmXmhQ2nXCtNwyQLfzA4YeojKk9QDg9k88sq1UgOUiUFekau/aEckZD1uIUbGF5/4vdkS32o+oKJzdtXpqy2BWVQWQb1VanZ5mvqqlRjCvr5s6ft6ISiOB9VSiaVw/4haeaFhMFYLx872ZyYmqYkt3WryJLSNimwEm5xYdNVApDqniENxFsORVL2oboA2YWQxrlbhosKGiMz4fa4qULGh6JTJJ3f/GJlgFu5dt3GbjNE93hKw6wacJZC231oJhd7oO9cNd9BDib1EyrzEkO/gV7jcdJbXyekWT0xHGlnI1YLB5Y4vn4V5iL7/Dm07rwGRPWjwwUG+zCIRfhBfpCZEgIiKgfREZvvrb95Iou2Br1JSbmhcZPw3+hKSMsfqHhco9Y4DbE7RAxp3PBSOC0EP4S8ojN8rFY02T0/Rkun2jIG0TRa95GZzxbHU0Ik/TIaJotv83ZfnAinz7lOqFtRu6smWnJgMmhMKCc4vjiywvnQrCHMjHJ72HLYZAEcwFU/RLKM7iTQ+eIUkPHFPB+Y26paMh5Tsf9mhgmDF3h3N6ad4B7GItCzdeMD3EAfbgRCZdOSADxQcLNrI9tyuxMBAaUJPu2zWpT19vsAk0GJTvsnY2BfqgXZV3eTKSz0DVMpDlUaxsEGEnYPdwqBRXA0RSrlxvdB6O0J2Opxzb8WS1piCENt7OZf+kDik4gguMwXKv8fHTY5p5GjXdbs6T9hIOMYuhHl3zBcmyutCiyEbIdCWpKRgN4jghvCCCBNfbT8jQ03drLGpp3WTDXXvmr0cWT9i3+2+SM5Qz+e1Iz6rgj7lciIW83c9XMaOE5jVhKoBEYJWKyD4ciTR0Y3quV8lw9zWlZmMO4jZVYT70E4XKI5N6WS7SQugu78lETRqeLccvQ+1tbE7sIX7R9pZ0A8CkZT9jFnExzmZv0O2kl59JMjSk7tdkKPENCgKQFJiRXvWtDfQQSXWjzv3zCOa3i231ZOGf2KFpq50u00BbNOHqGm7qDdYIl62guB85PoHjCFPlvea4ZywHjeQrDPTZeMYFF2ryciABgxWHY2xkCHA+ny76FUNtc2yxLbpT5GgvKcJ24LJm4BtVmDfBoF5DGVzAuxOwx1rDoJ0JsVkQPvNKfRU6ErYXgtzAdVMG/TrtXZBvWaeMqkUd3pRVqfFTlRQoFa0dWikgh+hrLuvfHARO2lt0JeoS/JkqXtiFsB7s1JDn9quydAmhegqAUHQltgklq1sGe6096kwZ9yPukhrAereoDx9J2a7zfNojSSwt9d41Tl1Ug6B2SV1qWNT82nbImeyndbQKnniVa8t2dUvS5gWVr1lXylUirwCrMvg4Lq1ONTOLsFhUjLrliOwFMVjthBmwpfa/sC0sVNccwEe3JMZ3dvKLWe2WwGz1vYJxci15moIB+4g203WQ7AFx6VxDLFTfNsxVH423r3C+iQo+HppWnMgBXY5U/edYatCNUEOV+tsrwVoIOAVnLg9YDTEOZz4evmtgObAKZJi/zJgFuK3KTDXnWX1ht9sxlTgP0AgcrJ9bcDznrgIii8oFLocXJ0x5XzhSUybpiZPUo3bGYBAlQN/8xjZUea8NFZr2Rv4JJ83k/6qDPV8vJ7S7IAGlXn22QU+RhZkuK+eGLPMbty6ruEGcwHZ2k3XVc/C0B+t+Zz+7LRVZ+dwZ+CiDKpNb663z9IsGf7nbzObH65bLAZVrnZxfH4txqmOhZ3QSJBZoOiWbPtEAO6O2wMKP4xshEQ33F7yO8NbYS0Gz0acujEkNH+Sf+7gHoXadO36ogN/Vn87HQ9VVl1a0OcHwuvlw/r6wIAk5GFBIkL96dT1HfVFERK25i0j/lN+hmw8UWNvWw3Ez8BLQ3xOqC5bypFdK8XthZbHTO0q+xUp0tOIomFX4kkhadGzL4DsFTd3h2fcD07MPF8wF7COe+qLnPskK1TCMiuHcnBpUyZZTIAUhzV0sZXEAWartMGjQV/aBxrlBh58yVwObcjL9tAudwD07j83D9Z7ZTgMP4VHRA2Jj0JttUfnhPvbZdYX44mDKdno7dyaWlIdqMwlBSRFNGEn/ptiTcP2L0KoMmuo9+vt4RKeDfjv62pQoAtgbJATHpjuvVSDr+hhJ45zSyNfX6RZt7nmaT8Yx6HNpptxLWi10Xn13AyW6Omdx9Fw7USoPSo3DgSHrvX2CxHbQ1QtyULwIpS1qqJO0I6XPe5OfFEf/CFiuqXP0tcZbtpDZbRP7jijt50SXzB6gQArP9So47cCn514Xy+P2AXWwatKil0DnTZAs2lQbnltJBQVtiXxzvIjSqampZYVE6hA1bmltPQI5/607v3GzM4rbc4kltK6z2IrU7YVGa3T9HcNEs5s0kN1FlUbaRbHCUS6zXGwkBs8lAjNdpn1aWRe1jdY30fihTj84JlUIKQZQGUb0UjByG9mGYh4RX1DXyVJ+/mPjfx2NTD8V5uGP3IH2nV2R+1SxFioC4hX/teGRQdAK1c1e4LwtA2ETfiQs3pcI9NmDKjDxwbXq95IdWykPjY0aohhbIEVwVJunTCDXVc+K0Fh8kYMUpRKAWKTHDOAM7Lwelg8GBk47oH1xZ3c1d2YIifA8vk6fJIBkXYx7RA8D15j5vCaXDyZFbamptOd61qOKLOyM1EYT9W0LF7l3F26DvQ/gW3tIt1V1KBLOrF8ld9HZX52m8tMuqFfTkRB1sxlIs1YYS3UnWIxp8cFIlcbPqyboLPMh/qRCAv2msiqtVfpeHulZbBVShaUGrKyrdwxDtA6sxOeCFTL697+VTDu5wMYetlN6JfW1GFHJej6xGccFH4T3F4/0E9z9dpcPyC7Xm9cra+6VCiNsa2RC7CMhjIg/pw35vGLdJQ4S1Pgna13PB67pyKeolE+Kz7FXhi4Ju7CLAbBoJbpGWrIwqVV/WlJUWldQ9Ox7KLbpL0sTA7+8MD6IfVqeFfSBHpc3UjwZVl5gmim51tq047hA7aesQ6spVZJ2+QCclrkl8vxjnNHnZvumMc5QykWN/OFqYbiEke2N59myz3eDO7R0gnwB27AB+0sSR6IxAgQUTNdlRwir7rOiO1Uk976djMwDv78Vs/ZzZ02DZWLsytdcbfD6votHXe7w3gSG10d8xF9pY8lMd9zytLPp9tnMbQD3e5v01tYfnBRNWiXtUltiHBtxWAzBa3L5lQout/Lha+WBZp1rWbL8lqTnpicEO5E11MrkDqahJj0WlbTHVYC9/8gkEboDisdhXtgfMYJV5rWZCAkKGpLSRGARWXpZuenzlr4e7T9467Uqr682JqwRrhfqm5FGYP6iDxXi8V7g2tGMw6bg8oL4k629W5Bz+7uhR8cC6HeR84DdN9Zf9W9Urb22oOHwZGIuBe8PICcdNv6NLomEtGn0qbrTFVrRRUaZdCXcA+TlKqd61zbAw0vxL+kM2CrRJuXg8n8U7C3SE7GrSWw280pG/baWu5MUEn7IqFXlwOSmwHNhqumwWUfr9bluSbIp7RYaEjDAHuQLxgiAgMo3ETKguLy6B39Y6sg/Iz3JK2RLrhXgeaJAJS2CgVO/pEr4ADOmeKNcF623lQnyGc4oAyBVkUV6XfOREM/IOhKi0HiECRt3dkYVziJZrLHQIRSNs6NvSKaivN+ziTeCnU4IO6rDA75KQh2VNXvq9NsXl4BLzq9oXZL40699cyNeoJt5yK+uC336J7RkD6JvcvkjV1MfZm9NFDNbJOr9UGf0HGPqllnwXMhnVjx2dxmtc04mnl63gq6t73ZuNl84P66bicArdlvxuxod7nClbBYiGfXggwFve0R6hblRGY4uY8Iy82gyIxFI7Uq6L4DvmoOy7PIs7u84YeJE4VlRUfrWTK20nbOoIU1i7NTG6gzDHDBFdHZzaAviCcakbioYanmaoOFbeQZR9ioEqycGoQilqZ1QXuJxFVeWpinGetVq8ugyZJqloyTfGBpRzpv6dMYS0m6bbkObG4TZJS+XIHZ3EdDbkycR8aKz4bNQDHMjJzeAUS3knpZNUQfveReOPGDIW3PqSR7QCydWJ1VxtFh5xxmllE0LRSZ3LfxonzS3VmSiu9yi4W0tNeGIZlOjn1xaTGzvqKH54CWNu9JvyWPiC5pSzbjVjXUACF7D0bufWAdGRJubPuH5a98vQIAQhSPkndARJoLk4npuTHumIvFeK5g2dnFti/beSIXRxM1OxfnaJrmmJo7lyqOpXPj8JfL6yxwiw9XJGecscUlj1ZW8miFmzRaqZL500XoB/WS+5j9IpCoV02zcg24fOxhidKwgHoEZlFtmsiV0TEjyJhCY843KgXqh1kkVVHVK2kRDMU/lcbht+yyRT/ffB0L5+tbLbiMUMmVHwFFD32w49IHbWBeUpE54hTvrNsJ2+KSPbqqqOUIpujFjOyVteyCF+GadJaQvcGwdI1BipB/eDQLT/TwFvlDwMOo3CmrtNKeWwkqvJmsNwUCME1Z616wOSC2hsaBs4oYhBnBkI6ou+RChS7TS51ZYPS91ThkMnGcMJzS4uo+HBSTAMUWvm5FOO46tL6oJYfW+nDG1R4xfmYsh9C4TtsebD5yd4qVBVTsR7Kz2dnydvGsUKcr3F+wLrvAKOxS9cCQmn1+Wd/E2qTYZYU6BshNJx/LGBiAKdEUcAnI8tID3e1407TWeBo3aIdBtWxdKfJ/gzev/DaHT/ML22RxmvLXxVQvjXfhw3VgtboN/uwAdQZioI1AgI06vzMZKYBZ4TdgQk/QmOv0kXNt+eaJNIQA7MLq0GKxG52JGZmnJGkn4pbyLR7A3u2XgBh/SDC8aWEXgIYTy+O4/CwfD+i4FoPZ8b498kTVD9kgw96EnSUcf/RvDIny/gShFN9zI5VEgook4xsMWVdQM9zWdxbwv5nAu3QFV71VrjPDVqxqBLQW+ZHVVLUVi/gzaoo1jaZk1A9YLvVnafYybqr175z4ahVARs8ICUFqbvwqt0N3d8QQZHOGv42S8kAWQe14ADLMDzdYVv45RTf7izL+mStiWi3KiixZNYgcaEkcL8C5824T584LN/ppoSnQb57aRIbwNu3y7uKoIRRzTBFkAm/unRWAGns6lIbuG/MJNp8Zhz35Etv9D4QXkWvzaqp8bZYWNWnjtuG1fXf0KQqX8IVAyOgIiWoKCOw6e/s5fd8ubC5vS4baWwAdF2P3RerD02XLLZIfvHEuaUngvT8e70phIjlosipDS6jDV9FMPcbfo6OKc+9l+Q6M2ZKS5kniUnOEem65Ym8lMZEWjCYOkDUghNRpRAEzcTec51ppDwviFWAX/01uin7IJP/0rUgIJze+kg1zMe3y7mAkXccQXZQXcCYEvdVA1hKFSqUroerflFf8B4Lw4+ffugEL52kzfk/2wG9eg8jnlKvUTMMcPkleb6u77UglHD1boxLukCmGJ0eB+83YpK6NlLwnhnXsQBsG+1TDgrVCityTHzpbdt5MGreONpP3yk5VvdsL4eIhBqoBI60UXX5zm77lpf8LsCKDcYNYEeRCdf6ql+8rioFW2uRkQnFbz82NhBjtrYLIAK+4R1pDQMbJY4O6eHtxJWkx1OO0wLLQ83QlNG1+8wd1eQOli09TTHruaIMVIWkhK9HPB0hEAAThUwtbQbb4xMuJbDHeAtIQ6oX3fZvbrPuv/21Tgd98rHXBRVjUWZFKYdSf/6EkNCflBrnt36bq1Fq+DYKnESk5+By/wuchShDDM14mBz+zsAzYeCwIJVyaBI2f6Q8ZcLwAw4TDfuG9sJnZehkwGCJH1YGGycz9wyNAEBIyxifd0t3gQO4Aj+fCsqRYPHZNxriDLbfBG1UxCsOGo5nyGMJnwAa4dZQ+bgKc4XFrDC605+2uvR2N/f8IMilp/0ofs+eoDl4e38c3Sp0BCTehTXDSxuYyQMJXl9WksOrOkU8iVJGUHe/KeIzUvWvisL+KiyvxrNJ95NPrGgiKeRoBnxPWYW+/jq1/F0kreo8ndjP/vjc1PZ/o0hTBXDLNGY2O+1MM8YOPzlZBNJk+Hg5Knw68Iy5gDZXelR8rfapQVHzUG8qu6CGaLMp31HKp9S3IHj+fxo/+3v6w4aZuUB8qr0ehyIh7+85BaeR8imYkzSPZIdkjDTN8OjuibIsewiSImJHIQ/0pJz3SHdI9UlgoDAdyOthnJS2XgS0hdPb6W5DaHmXZ9stVrOMkWw6I4+/TLlRIHmAPnnQ+OJX2ygmdoPZe+Fhff9up8fJOEqGpj1R+57zf/w2XnzGelTUEYxLD0NRpgHhD2RiQE09n9O75oaX99xMvtm4Pffvhz2HafWcceY3m7rnZp+dZV86+N1OrS6340WsQ9DOnTnxKD8goLqsVSzroHYzuH8KfPQ/PpwtomRDm8/CnukNASrFBLbaPCxzuZlM0ZkZW/+j8IvvuBqDLJzgvOrcCBKE1ezG7DSAIAKOBhRpA67H1RwZH9VhAp0lgX2RvYw+NCQVt7VAr+Axgb3FabF8E27jAoKC+QA+vpw26b219i35BHcSg0wDcCCEABAFbDy0GizVPWiDaVkzUSjT4vmvYMjR0RP/92Zi2CJyfm94SB+KfyTXIvTOf/fLCsXJDy27SrcHaiyfjalWAFTpXUbfbhmbfw+llG6wb8oE8QUJAnKKfEJPymAhI+ue/L9Cisw/c0okSoj3qsfX8AdGRqWuLiP9QqLamp7uQsC4NkCXg8WAOnh56EkL4fZ5NslrNkM98ghIZPbBwAR9oQr4+Tkz3mb4AkCQSzpknc5k7c8+750kiS23CfJISz7yWRv1GthWgqrH79C4x9GYxh9j6eGoq+tW8MPqJHGrK4ToglM8W0JHK70JF4FH6SlR3x+iNQ0hEl4OI9x3VT76JPWvLZM/aZgmJyeFBnelGiqyw933WehQHlMQu62+Pe2ombVoifktp6Vjbom99Ym2cyB049GIxrv53zH/Y2nbvgex/1QnPf9uivdbaXX94H7DHLR2G9MnECi+r18WN26/BzhnKkiUnzlQYisZI8LLxFmZNxjVc6pxK5zoXRRfeQzjE5VUEE2AJTt5OBS0tWJRcmwU2rUs50e7sd6d0NleSKSXSguIe8rIX1xD4uWRTcXBGREh0BpuaDzu/ARiupcXiRfAkF2kwHyuHWKz4jCpKlJs3mMfJES1+riAqipVrljKCj9A0Vk3TwIXIWUxV0yAGaFZaqZ3wuVwNS036FRZwSVAj+F+thyWlroX5XtUeanSVTqThCBNdGt2Vk7i04klwS7PrUSKZGpGmyHjsfk/XVrNLIH9UcJEURU4QrYgkOx8n6wiZ71spkbUjoovisSeSLen5OQ+UubDv548HbGdx93xKiS2t7+4sZbFVCdNxhMBVoZZqm8KQ7KV+TIF2AtJgPkYOsVhJzWEdpqRYET2P8ijMDuwLZBZ5ITbZPN8wX+WMfw5T+cMkcEtfsjY3JeQ5f4tkucjML/iXGcXyzTnPQ8TK/HX6am4wYzb9tXGz47iooO140xUU0Icw5AJP/JeKdHGuRPf99ci8/PVI9/1ELgnCp2p8e3oYq8+PIZ68jJHSkoyRPJ5B7KIPa3p3z14S9MxkKib292s9qXMFkTdgJt7L8mBU+pXaa8z/FVVOvMVbhdQ5n380e7vYCx87SU+MhGdlfDieO3PyPXtj9hRXTbx23K9Z/V7B45A2OtQ890dI2ZhXvdJdjfuSou1ZCla9xY/kXK6mi1TXmJB405GnJWHdS4k2yCt5nvwekiF/1en9rYAJ5Bd/pl/JvSpJSPd+AG2JfAIMaxhr67ETM+vDWUXrLdOKjPmM4Z7OXGZNM3hCg+SPh4i762waDHAXP75L9aTb2yqRjNQ9TNPU1mLEvPnYmXc8Ntd8nuXtsKX7sxo/oXXPV19i+aKKycS+y+xHuiQyf5e4copamvoY3x8gpmOzk/OUmp2XN+1ThpPvOB4Yw1pvtDVgSyY3vpa+95514GNdIQngPDlIO/Xz1bOEZgOQp3LUyDJOfBTOO6N0fb1w8jy1aJWYt+btfsu51TM9Mzc1IdRCf59nldgfzfWREjef46vGqRbtMhnvjA45tJqZ1x2UN0zO8QbiYvxiQvdcs+wZWoXX8+KM7AY6ngZGdZvY7DNteO2nb/PxEGGQba8y+dpER0ti44+Ke9wWtLHZXg2PtIVt/E98mvRAHc0tMUtR7xOiJKPTwbj8wHKZUuFomf6HZZNclckKw0YjWXLoioIMj3JfsxfE7WIc3o9vV7mB++9PZEwCBHUzV5rIAMqT2JSYk7qTuTKQqxrGb0g3S8/gZzSqqkXH3jQAyXtCPTddxqzDu4tenkrwNySDTq6e6fiEjpPOPvixgpcGOscnWBtEYuv7awf3CovXm2dqd0il/LX5tQN87CrlE1rn8uLmDuyxuD37iLm8uZa50rqcJPzXnFIghcE2kAV7V46+9m0Zfu1+KpjsK1lA8gevutEPAeAZsuyh3ltLbPSEhcsn9R1tXQ3lWZ9CfsQIv2NrBQgC1o8/k94kL3GhGb3F870kdRXg8i9nwtx76SETqzyj4z0knvt1BCkpWZc7xK/SQmDR1LrA5UjkN9kJGn7tVt+rTbFOYJgkMGIIY+w1hFL2fAJ4xIGBKbvNuZ5emlUb2hvg/UpNc55NlXDOR2DposifWG10iBPl1J3cdG/p3tK4cpfT0RJaKaRrTK2g142yxT2fUt3zDSmN7Ln5GnUetgytngSHe3YklUUV68hcLLc/AtQWBEOhx6mWB0anF1ctZdVVL4QjBNDVWKZKlsofEap4rR+3GngbvidqRakCii6Cx7zn/AKrWSxbG5tbB5CvYaVV1EfE0bKzpLocuWLhW4DJmpkJGUz6PNBp9tde8S0dIA9tsUzWRrWYBixV1VGGOhAVdC8xfYpUrDnE5A5yj209vXSGJdLrdYrGUuQ6STF8Sdhy4pMV6+/pzqYYx3d95sPSNx+l7D0iKSHKlGBr9fxl7o9Iw0AU18NfIZAO3NpvFuUzkuFPdQvL1hOjs58dffPhC1VZjby8pZx4xkmoGrpEbzAepyXSckkn2DLw/FPEx24vNpeg5/vF5VVDWCdoB0UEmYy3N9w1DZxwaGUIICTVaQmpK6mEadKjH78HtVWQMMUSsK1TLmHfxsrHuI2CHo1GkXdgYy3+w3p0nlKj6Vlcn/94YwW4Gevx8NuI4qEnCt16dfP0qVo2nlM4w1q6aZ1T7WHQu+nKsiE2VE1BtPwdMkifr81+qsR8+LvUU5sMaGUqTIb7FskiZPNEjEKOcashUdkzOTRarZEszmJSYUXOOPCVw6mhw7WlklZmHiYFgxM1cCqODfaLerAFlWgCrfYsI2eHL1I/s6iBXcuh3HhvwkCMTTufvVu6JwnJtIHG0XOIqRgUHAolMNuxKr5mWI4PSWbkHg4kg9zDdt58sIGRm9gZhjNxPeQKNMjLzKcM1cGV9oBzK60QGNmGG/1TGSMCDzMjvlvPb86C4RnhR3/iRZNtYC2IhDcgC7I84c3OszF7AvMHPRE9vd29l7o/kuDf66GPkaSKqOZBezc4TPbJfjIJis4Gz343DLbw+Gt+S9EA+ez5Ty98uhz9zD/qGUC52E8A2bPDQyVF7FYUERHPTEkmMFXCfTYK6txQUVFhJw4LFdMSk4jCCtDYcYsmjhM/FqfZxrbYC6I0cZZk7rXdZv5awGlPoA74bTMvYa1o0sJXC6s5nuQ0eg8TP9Lz1uka5XG//9azZWpzXk1y1FZRmBQWHEjVqHPPbNE6VqTP85+kPvyis3/Hv//DJuTK1KvTUVe5dajYRwKCf4qXT+3f4b/tvi/3A5ukvvM2gk+P7IO+1ZH1PpksTDHwIhSbbeP+39sSUrbvIwCnDneblfx2NrpdOY1PRdnXLgE7sCGfCrOgSzvPdYl/X693U6etmFWKkjpRMPp5CKZBDLLFxWZFZiX46M2DjCPwMgCjQwDI5sQ/yoKMvzzOYTyp4Sq1NsMObxqd4pzeNJQ9tFGxpkaEcfM4uYW+bvYaMdc+oCusK6Sdaz7spXcOyDnwOLuFvW7yGrbR3W/Eb8Svm2M94vX6ghsXj9NH7tQI5VqbEQezhvIhR7NGh2Eb5drUcMBWs9ECkB9b8O8AUd07AMDfERDVOeLbAPJjG+Dinklyy8RFRGbh3JLk1V/TKAgOwEwRzurPSJOa6+nrQcTCLV17rbCoTMuK0rHXFAnLNEAxyAznhtQjwI3dDrWYuxycxFmfxvHHWZ9O4XL8vlnan4C/IyDNPka+c250kaww4jeWqPB3BtT511CSVJxFcuXkfEFFAvAh1SlGD9jCSedEpK2mKE5K/CHXcyTQQnwgLwxHUqyMnDYatvxuFKY8WwrgDzgLbyF64JYbFlPp6yeRIyVcRbYz8MmRZE9iEa4IT3riAGLHZB49znhBj8o9cDl+RgCSC4n6+neeqcux8aoSEU/xQHdPWxu9el/B+h421P0OFRCfDATIC7iqFH1n+8yH0UrpA9CfzXSg7OgHjgkJwLG9P5BMWNw+CJzqnDoG9+acEaK/nls6Y+xlfmacUwobhITqr+aUTBtBz3OjXFtZgmfQf1HD6aemJ/duPFs2LG882zu5MjUzLBUy+dLSQZ1RXzoo5QuYILGD01JnAT3GCsjZVMLwWHPH0CguYyVPWnw6H5c5OtHSOT6ZUpC1LpemriTg+wbgunZ0F+SeRcllG0h8TltHc0d3byI+/fSR4nrdg4s1FRU8rPxBfX35/YsmfMKZdPeBEO02p/z9YniTZBRGTN4AdmAJZUiFTqJLGy72K39br3RTZZ+qUxSLTexQ5M8h8BpWUUn9+nqvALgGZHJ0//r+ocmhyvVKgFCxWMb3re/rt/Tb96f0T5OMT47bo/7EYvNWC9FEw8Q5y7nHJRzQNsnLd1EVBjQKpUMjKjAYhFGHVKqB92I0ozMIuPR0LC4jE1vgD4xQAOx0eHF1ael1cTG16Wm1xyLjymh/fXExvWnpauD3nJ6IRCUeEPJyIbCSCeNEtE3K9xZBWkAVhyLqmtLEv8nNdVUWtA7n0SwkfS+kbdgZqgv1+/zBt7JBLjZVH5JpVRxrqfwy2kugbklstiCpMXI8h29welHbKKYaGu+rUX7c+feUFVLMJS6UYr51Byaf3ODu3HzK5cRlG5J6HZfJt3plArX+SrAJ1YKCW/T8v0EfcmhfyMnVy4FHNMmLIZ47eP6K0PPZQI+0zgiDPfzz71DJowNRxmaSDm1xtXeFKdpt/qQJ/W+TM6kTmSk2dxMPc3gJVA4jQjzrRo2DgsaMPdZCPAMb3omYCDuW2vlpTrYZetddNnx70s/esJT/kU0kpHFe2CEsysGhLdTFqS3srUN7GJu4Z0qKj99oiqfvaGRAQEIk8PcJsqyoLh+9UFBZdbFAO1Im0Q2LwulhojbW1Jv5Jd1JfOmAjCVpp4eJw/XDz1ZJRglfoBXSqOUiIV8v8j1b2KJUqhuUhbzG4jJlUzGYnSlf1NfXL+nL4Xjxt4q8QohqT7mperpcBcnjKL7FiU4ExP+WkfH/xHhoRkbGV5iIVCIkLx8PSU3FQ6B5BAjgqZ6lNYKJZ40AFDw9GzURBfLRnMNLpywB6Je7pk9RiN0wrIAPxj2NOkE9hhi7DpnfaZGk7OPJD1+7tgRSqdQK/ON7cnyx3/Cml2GV34x38dAfuax//lOoVPcElE+LOvvvQXNzauATcE/4OBzAVG7YyOgpZ3MlZefZA5OUuwZj4Z2xyQ22pOvj3tZ30yIA+6YHQhJsQJxaFAW9sA43X/+UrhzgcDovu/fHtOPdZxuwkgVdRW0L9aHkUPWfTyI7e581V7/p3GP4/I5vE2MoF+4pE83BoC9HsdKLTajEvUibq7k0xJ4WiZBVq4CvGor9fU+1UOTDey+BHRYl120Olg/lJQjG7d3NPue+9J1jHuBztwX+8gjsr18+0n9Ef/zc+nwu3MF+HA/hSOQS/Zf9X359HQaF60+u1uG6grFeAVOXTYGYKrlSLfyg/4Pl3sQgLrCfkXPKJ2SHdGn9JPyTcJUbsJ2tB7ZmtS6Em3crgpw4T44AYdB6coBw/b2rddjSn4//1OPqQKyJ7av2jzAZT89+M/ENkFSPhGGffldKiumprImg3P4a9VFk8au7PtOV19j1p3Z2EBzNA/WVLQMnLV3jG70CYRIIeDPpaCf1dD3SlN693hDGBh2Q6x9Ub8aGq378LuqY8lY6D5LVBU85mlCsnBQxFlQ8zHA7S8iSBJNBJvNIKAK3eGBHWKBDWSDW+vxRjZpzfE0+oLTiKofsVad2FjayJUZjh6q0raWGwYwEP0hrAxIHP2oRuC9F4N3iGwY6a1QD+8fxLan0ks2YKXhBAgSXR83NIxJxGWYQDof037UNGDMjyM6S8W076kPOyvpsKHpHptvQZFYhSyHRAxTVt/i7tHWapSzy6mFXt9+Nu9YADybw13HruM81ccbAG2cdJH9fBHlPZy0n7NaROBt9aIjrlX2ltr9mwVmBZvXSzFKlXYlpy77N2o8C/gTp1Z/EGvUy2OtJCERotznZ7xfCW2UWTCpiW9ViyIDh9gPrjszx4EFaIkpUhqCO5uNapob7i4jjcGnzhX7Zb2uVbiqIUphKWsMJQf0QDDcXiicG8qsmf8xdrt5/iVdPxbiU2QwlQehqd4nqwEVRAwXtCv00PAEXkrZ85QXWQqib+VFxZPwBQVGHFymbMaF9BUSseJaayLesad1Tc4Rl2XicOjtbmOpOb6vRlLXVbP7sK6K9aEA3nU1hRyFF+KZHUagtCAFw1SgsXCt8/XKx/ODTg0cp4cokSjgxJQPFkpHlHJSOeOTF3GJ6laskcChqT1hrGrqiRIbLaiDK9aug5kTx0ihRhVnF6hKazNALnJLApbC9NmEgouCNZiu1B43ZjUEuSolrhlk1x03Gx38c//Yoz247gMJU0I9HWMB5BSHXPFz7mUoFc5iHhDxhvXCFRis6faGhVjdk/lyAcebByADPxdEGwemvkGBlbfBqt9Fn9/hZ7fBFblpksCbfZ+MQCKZZtemD9EWHt7qEtwAO/o+vn7haAsxt1H6SdN/GyvvXG242aFQKTkdROMF2HdgBELFuY/H2PPkUHFuyLE2sT4DA4FdtYOLBFqR/RLQ4GGmnGJssYRKKkBPAw/XRF8IPSeMvF8ffmBMGyYdncycOAqqtRK+K3RVsW399cYA338ltQICEwme4+veX+KG6U1rTfBj1IbjKK9q6oRcW0+/DN4dMf5SPG649QtXzp7S1w68s1X+slfqokSvtKjGnSchqT6rXRmuS6tgdzUKOuNVULipv91GhVlrVIm6z0EyRWFcf3ZBYz25vapE2PHRQYnt4ad9Ert556D1PRxyFyQe2DMdXz8yMpo++e9+W68wcvloCtp5WNZInvfO7jcax3tl+L7h9KRjl/MU5F4qkgRS3/xs/1G0AO7CRJakgSz+du/LMDbAS76sfrEPW7/B7bn/cQfqVEHCzBNkBrgwyctu1QHt5TSLIPDSRmrTJqPZr7Ren+MLWBBtIyxjl15SkN/Q6sg0CoFgafnyTbj/zKDKS5qiKtUEu1y1s7sytm7VdjTBcuWXVcO3F9JdLDHiJKi5P2jnYYbtqWFe4uRO0/fYfqxmmJagBCjXXI+Ep7WtMAt4HT6LFY+G31yMfhaKjczwzWJAPRtfL21umyur93axoPPkAkF9lL64nCs0BevWfy6vr07k1Se/d6Iy6V4aao3DfHBLdn/X8XpzwDb52kKR7Z6eYpmOauq96b3d0N+uSI40QSHBZlEPeX3lef5fSF3IHAtMxs9iE2Zhp7NQ0E7k7uS8FYKvK8cxQ2K7Pi5H2jJFeqU8DnKuVZu50Pw2GBjkC/L20SuY9G/mBZ/x6Uo8+G78/1lQ/1NPQ99HbRFne0EpsNFzf6+ejBOLr+dGZ0YC4Wq7ubbg81kxM0cGT6nuHpV6ukMi5PPDu69En99+vA0lQlN7usJ1S7eH4bRRNEhx2oEkdVwGu1Ur+fp/kyhGht+/lPrVg/UrAzLkJ/3OzTWkj45XanMPP4fh35LDLT6AxsGbYT/xP3O3llVp3txh5k4R5TMIATlCgP9Ma+EObmOoycZms6Yo/ulmYhdzPLBo8M8D+sKqn5LPbYaN1x6WahZTH7xA636+fvDc5/6uoxsXG8JKVNW2UcIr26ELouDaitUGIb+q9DD66uPDpV3RfuMrWBh81ln86vGD+4pF7w+hHNXV/Xjz6PhW6/WARfMTn37A+Z5W/HYLPR+1rFHNrhhU+iLFr+64PV+47A5zinWfPcwqn7KTHOvP5jQtq6il5edGZdU3b0EY951krshnyddTKL6UNLgCBFpePGxiN9LPw/r7hIo1pFDyq2t0ZIrYv/Z4VmtrQMlxBRNc3E7i9ew5bUh5P/FymdN2Vg6Iik9HRf2fTyeRsKIYDcnMS9zv3/SyUU545tn/XyNX+7P/wIllSeedKduCjFPis80MKIIkpS4FNvjUhUC0WV9U7eODvpe9lZCbw0J78XzcpQrS5h4Wyd/DEbGMGNrjb8yVS9HH3XxvqADDbosqQbeletgEe2mOm6rfXsROTbwZ9pZkb01W/v46xWN4M+IprlR4qxOlOtay0Q+3TVR5K5OkOTcRoQkC05xnS8Nvz2PHO24YcKbT4mkEDxjpqil721dzfXIKabxWLNaN5vtg6h3Wdkfb7ujxJjvimvn3ixaDhd9IbmGJwyaVptzcurbacgKX2e6jyV5vVstIWNX4eVHko80+3amQlLZq80yBFFpe5OLsdxTRd7y/gVcvYPChre0KDZKyTf1Lng2095jFd2YT54hLXgG1d/WNjx4LjTRC70nUdF7TdC/a3QdRa7ODGcbx49ttDwP/YzW2a8zyzSWwINzk98YynbDvAeFsiga1urJFpFquXytLaa1Gk1NR9O0sWW3qbZrq7IEk72K/5NbGFkUt9ah4TmSAAW6tpqFNr12f2Wq9PUfesXp/du3b9wLdUXqGJz2GDR9V3V8PjsWtom13Lj8SOmIvv8XHF3w5Qdbgydghu3Fx8V4xV/bi25MFLmLVjrV7EU7SHEgUzZuIM7bgcTu1AADsKd5sVB2yuTvEkVGW/AWznS7ZVpsOnMKVdZ+PrmrPSqCoRmhj5duRqmqi4QZ1zGsAatrH3vq4uf6+jnb/++9pjrxPIeHyOLN8TpmOFmTTZK+83eqJQR46gUI2eK+9rssNMOtaeMLIctDw+R5JPQQh1ofUhB4RM/DfIJ2TBdw3bv7/fUERu90d7O4x96I2pXnt3z0P/V/aaIfxF6aTlebf+xwn3Ps0Hj/wPTchahPmTPPeS/CPNslJ5a03+4wCEOE9SRwB2uAdEOqajjcoXtlIxHXQiFd3RShUI2qPK3TNEFKmMRiGq0UTM26BS4MyswE0G2d05bNlJohVSaShFdW1UrH8vCb2ESixDk3g1bVI1GAx2DSqOzCZkQTMzIdCE+GPLmlmwRYMMgXV0hLHhiKMimg8iqpIft4uxlmSApaWpQiI5BslYQGE5kWXcRltKbpoSfa4EgZKXpdaBLcHz45dj6IMDW9eJ7kieaqQuOuB4aPvYWFppe3DZWEmPasMXRLVXMkB5o9FiJFqIhZZCogXkP2dbVLMLs82W5umFaeiFCcQEIFmcAHYhDcB2tw/Y7jYAu5Bwx+GX/n4pvEMyARdsVS8B2/mGLZyRXFHbpf5ST8ezR87pBnUx30QVughMZG5JY1nOKvBP2QBFbDUFJXnQDwm0BBFSXlYpL+wSAlm9Tbl6/zrTcPHRXQIXO65r+UvC3XC5/T+mbkAdCHv+ReyfNFZHMi/L0RxEJVaaC58uoCdIUWUGvbqwUzox4MYcWmMbrz7rqeZh92hb1+khZuBkCTqZi7U/TL19LgDZpwsm3Kc0jAIbj04YYS19cjYY2GGSTDyut6wuDpZUsRZsOYO1IGpidzxsFkob8e7wgGsoaMwODBiwRDirBWTXyD4xmO/STeihKoHDL6DBaJuA0A9EBUPBkbCkIhPDDw3W5U5vNkfC6okc10yQ5zqZbX3rfWj0QtAXFX2/VABu0O0JJXl4iNZHcRtdrm80N0CRPmlqTHrYVni749DkpiL3VBwcqarv/C/9vigHgidng62JASyzicfjXlah2eA3MEjYsVB0Ssq+cHxC9KhBA2fE2Tjr+dfWd8+1ivlolISPx0q4KHQxl44JSQwJASE8NubYTgKJYgGRwUhlptL1dNijqDaWpP80y9R8hie2CNYRxkqNQSrNjjQp40rcbwqdG2rp//zU+YHrJSX7uRubC8iFhtAsXRUbBMIp4697qt7NCM42/fw43ATGOsxFL+TOc0XPtUjEZWO/cgasMbe/e2E9dMSlcbcXNq1ORwTI1qZj9hd/iNZjxqWFc6Y1G2VpzZ4U8uCMiZuXR7eg2yOGIh5ZaGdrBUW9zAh4IqpLOm9/c2kd8cFYvXH6wNjMcC0bkcmYgPeEj0Y+tiibqisSdbMjEAmYzge556ieuQRXejEyH8rcg+2MvPvci0RyLihFIbJYk0gAtzghD1vFXg2b83S1gHyuPkXY/zWNYRX5XyR8Dvw/IQgyhl5jN/yykQKizdy4go15wcj1JpByego943jyeYf8xXZzNmJfHn/4TA/7dXV36Ue3gkcrj4sM+7OuW7L35EZYfnLoo34vvYl8qpGHa+w9O8TOnKwQcsUzBn8aiJ/Euc44Tl0WFh2ykz0eQHGbDqnJJ2TlRStWRVvfBbPogZnRnv9t3Kl3JWQf4AYnxRpTp7xE32ektlLugSCJAPeWHU4ebw4MBHIa6yxaw/RUR9+hxaGMR6sbd/5j0hj5+XhqTh4aj0wmxPiBE957w+3iZnv60VBM9QvyFCZSOc37CMqqcQzNGNCaBwr7+++0CLH58R4ZV2ekL/wky4aHlpvP9Z9jlfIbVYU8Npqc2JkYgcLEDQ65p19feFv5u9Z//+Ufn0z/yAFq7ie+BmYE5/s+QNsz499jj/eHgwI6/JJLbxr5FfSulZgIvwzNe82+apb7z52mr47k8d0LaW2fKO0vulf0ZMBrAgLCuMz6k5ORujT4A7d1nQiUH1o2SVkp4mvL6422NDtPtgHggQr7Qb41qyFNOwGXnv+PCNpTLa1DfX0q8G9lXLt+XatdvaNqv/7z6MBT9ZmqZJG/WhPbBu+sPv9Q2lr/WFh3umndMNrV2Djc1tm50NgHNG8qhvoshorGEe1uq6v6fOOxoZ//+cpV3kxWpKR2F0QcS+BtPHqQRanJAUXIMa+66lIyXVWkldZxiBsC+cAatdr60cIBLL9XElEVzB/lqLWWS2ST7hLWOKxZJzdJ1eX1Eq5sgFcD7F8aGDhsTmLsX6jb+KSYmdK5yuqW/TpNBpIL9RyJGtAcq24p6ExkyqgzceQcOBqbm5TPSMUDx9x3uf4ryVjur723a2pbeSkw39Te6OiBhFpbjbmTl0WOJyakRWdBQdT7U82fHFn9ZMKX5oHjK3Dp0LCx2OCfw+muGL4GF4cIg4VGBzmD3NXknu7u1J6ubq5X+UBff1+5F9GTOnqLd2uEChCiFst62xtntljUGa7OUrVM1AwPHGpZN6vuvvdh6sHXU+VN+7ZoTW3zAA4seFPrN2fwUBjXAReO11YYKi1dpnVdxfp9bWv7GY5gQihWnhSzywkgh2CxSFqOTOvk1NYcilYpba2ulmyUli5elfauP1kb0wxfUWgw7mDJr5GlDtiNyE1hByX+k12ALsiaVc1O9rVP1JdRZE1s8rEhEF3lA/D1xliY0mcKrtl79eyLjfVz4kwlLzJZ18EMRLtuQACWa6h/X/3cyhb0yYuDaiZvQsY7CMAkfswC9uNHLVnQf91ug+2TcusjYbhfKUD9Ec5SgEFJBTiclIPClHJY2ODA0GCHkDCb4NAgEHDyeXGi/SdXxOOn9g/BSXpUPqWOhynLy81F55GRbHxnw5NSMgivud6TGJKu7UkE26rrntKLYgVMPz++K/TdUZ5jjDIVGTwv94byHT4AQi747x/RV0fL4ow9L4Ej7c4t7ijHgng5Ev6Dtr+fMH+ziB8CTyoydcp1eHwoBZEGBbAXpEwHH4IscAX6DUT6H/k9EMz5Di5w+EnfRPvDJ32CI+6KSqyXa+DprM+eR9VFKpD5IXQ/O1aULuLtVsHIjp9e9rQzHkTuPtEqt6/yNmbVDNzbFxpBbQ80DgmSPGUlYPdpMzqu71OWvLTBwJYrKDbv23ny3IC7W5QsFtKgQciBD+djqifc9S7SR7/2tZPcJFdOLjOkBZY0eBah/3N1cCrTzCQmZBEYZIY0q7ckYiFCnF1VSOXgssUOI8K5n7XjSiOREnwk3I3nQ3J+Xmz2DpddlHnNR8OCoL5YaFoljEnv72eyUIaQs8ltSoZbFKaYC9xoP5ym9MVA47hUI4wUHxme3gh5332Hu+HHTi51Cgrnpkf5iP/V3d6xl+7KLQa2Jof5v0UBSNTS5UD39bnf/9sXC3Q7saUJsfPyxJ3JPZdi1cufn5qb96c8+0eGGjSbXxntmVuU9zLbgv8KYzhVVZl3uuA96SsSQFU13hRefPzBB9IMaD4Pnj236SJDu8pjtdkbxDNAZt+l3kSt6oRuBIrmMjD3LiwYfX+5AfhZAGEc+BuY99lkNzT6AjrjbDdjG/Mht2I235cXcVlfTTi5qti7YFVjT5RU5X91E7eEzD7nw9KyBcoCncp7C4Y07+rwCE4pKGfSc830At+JY0txTnC38QJ19vlOYwUQvSeHYjMonRhwAor6YXCF5RLDTiWwA5f1xyXSwyrwquyJIa1jNehGHR/X91sN//NY3+/nqast1BkAviZhNj5uKf8Z9HO3E0XiRQ14pXmiR1ohuo237mv7AMwTBl6xb/syVZDTX+mSvrXGppqxm/kGzes4ZnDc/GPhT6YPso6ZS652D4/uXDOA4VI7yCXaZavismTVDBuZ+juhoFcvJbCKK0p2jZGTQg4AlxqBVQDSHK2zxy9F0IhORoLxsK42dN1s/if3RX61+e5fmiwtvXuy/nKVxgFjQK1NXOyRVda2OAjPPdBFT3Wi+smT8jBsTabeJ8auIlrnx0z2cyqnOlIC+48nwjFYoy8igmTHBFgTY86uiM0bm61lP7TbP946cGjl8srpq6+uC0j5M65UfzijnFOJzpk7Rk9OZ1eHaRJ5YQGZmVjno3uQm5R2ss2w5S08233PynfeFj0gUy47yMq6WXlMQlatG1qdMJgeioBjAWNVouhsUd86pzsttjxcWTp2d6nVaL51/0Y8XFQsyuGxZd0EiJhZppGQQTLhCLaxBjL7RYzTPfo9PKlTeFk6PnaUVVtXQCnqFfD2xt3UkRSyvOwXrE4VwbFUX00cTpoLTpxzwBOm/yN0U3l+IDv5wGhlf0Or6s3NoK5Uvc945gQpgtPQf7IxgQtZ7C4eNWgnroXWgM15Q0WHjz61mrfvLkFgdUAi8jajdVMgxo8elZrs9QOKRotVdXpy9FUj4UdQWyqoLIRAhMEIuPhMb/jjJ0QI6BMoY/F3z/AfOCJsA1MYEQBSjszagqn4+LTx7RSCPkkq6ft3106CdNukaBqaLb1cUfiyzp9ywC3E29OOZR8VbAgL2oHgcZ0SEByMmuL1K2yrMDoBh5AVJL3/ZOckd9h1XpgbX7ATbMqLwJbKsC9VpeuSMZElkZFMYtjf4JGB3ZJnXWDxf9jgYBfoBE5msAclhhnr70wTAqzqEh5GTAj0YMSyYoDtqVL5NIjY21i2eYb9+BEmhHunvbZmxmg0zWzXltpj8wU4XJ7QHgOCaC9OZlAjzP/UXlF4LRkgSerSk4jaf8xXVN7JDAVoYng4MjQ0OgxWP39GRm4W357JVHyLDySCHIuYkM2o4Ib826nGrgj19pOYMTv7+o8hvjpNZ5SF8wUxpmqGlkxHBqhyYu3JNJDz7BOEKT3B35yREIzkb9dvPwLb8xr8g68/KarcF70XUYQFWDU26AINmXabjVv6FYsRSalwNwUkdhuLemS3LQxWnfzQqx6Mf5M51rdUqI2WO5RmP6eVrcfefOJeN0MnM2Zy9rnOHco4UQkzZuAP5NcXtLp8TLs67tf/+D/538+B/8bgfpuK79H81ZLpQZFYxIIXwgH7HYVevr9PYZjP55JzakO6HUwhxoq+sTE0jCHwDBXanVvLIQPv6qSiWV+C22my+5IPT7zky3A/sGscnTJ5yhPrPX/WeWK302ij/eatHWo7STuALa/D+MqRGqxxmhFLkX8s28b09Ozw6HCCNRQfZ0LlsDDG5ZqxTyMdQKCO43Kkw9jKcg0GkFUIhnpGrPyDD9Z4pGb8U/B+6caF1mVUzADTXF9A7947jHHffAOC3LQCv4o4C8Uv2xA2n4WuQ8bgLyx2xS4ni3ZXbxZEzLCK8FA8I7A8GieAgLgu8bac0C/gbQrg0INMMikjk0jKzCCSMzNJBJ+rIS6QIRIiPWqJBFDaUQ8JuqbZlA02WI8cGCNlDRdWXSPBEmA5fSBo4rNBZBTpo185FcW9eBjORZ97AaCbphrB+G325S2N0a1NnFQGMdNtz+6CozFOROf5vE7ewUP0Vz5AWEmed3H8BiEUScWeVk/dICNeQCvaRPtyAc/3ExX+ZCdtjdoiAAO51v3FaAMH5jGyC380xpHsMomuhp0dU4L4x/MuDt+QXmlxs3poW8mR2DTScZxIZBU1qHWViVuY4ET9LPX13//Guao8oVMe21NEuDTWoFIMyTmnIl+7RmYnJa0lCBzfEKGjh+kSdG4BMUgdhxTHy70b/+1npQeXzCkS0tXxJtX0++6bdxmtle/wlNvWKnZcsjwuhs6a3xqghTlgC5yl4qjALvNPvBIQ2azKMgJcCyT7bI8YbEry7jvum2CBLQm7JLXju8TAz3xuM9/ltD9tH5N+pfa/brgKhmwrInVbOCGWoFITCGo1p0DYfCyFu1NL9BzgZ07CcXvXyCN+trlQe6GDxoK04G6NEzqT6MmIjEjW8w5catpsy4Gn2w6/Rgjb2ncXO0AYnpiYYUaNGU+V9Eq5izFPncaSrTrh2cCuggYjgxyFirbazXHn2JXdXjmFV74R4Th+T4SOHqJL0Hl4YqAqHimJU+nfRhbaCw2bmuRRiC5SXladWFUHRaAboBJlVkM+GdWeg9azQbCptSi8ZecMK8Gb4HOZ5fDOKBYr3vg/XvHQMjOZcfFpRTTyXEGAsh8TDWEys4CsRtftBS0UEn5eDxHh4lij6rxyqtUgXA9qL7f+KhDm/p7s9RuMksSCjOUZEtjmWwvDW3fO1u3373oge6290VwAhdV9WyQ1ddkq40pn+XH8y5fthUgZnF83XLNQicv6IwgVGhWL+fkB50njv0yFs+0HLCXLErD+/yBod4p4ivD3Hg/0mHnkQ9+lqlHft59nkeSmxlUknna9BMN/qStj5Mcm8z3xuS59nM6TKUfbosN0Lp1qYsTXd+OP1dfIjC0P0Y4+oN0p6QnCHQurPkPbDtDHZ4zP2ZWaaE009kE85OnpMSCxrXcPX0Z/+SkCT3+4zrUwsvT1plyszuoH5fliK8+BA7k/QFNk9VQS/6Vehfb0twExzA6m8B6TrOAEQtv9+BLfmPizprjWduvImIDoB56Y6cHHSR0RTK/p+8L1kNPwNM9IYtx6hJj0T3io424PEWhRKrwa+OTBiu5Mzh8vJu1tFgRVibQHQIj4+X0W3MT9AJxQ0wsvtrVqZOS0YuTisf0UUcxSQCJppPRYkfPAyVcra6gpt57A/3TAN6Jl8s8vnJZtizTVc0VJWv1GTXm2Cm5GCfGtVx/LS4yCkBVsF1vOxbNURSCt4o/mvl9z923+xcx1YkuLPtiZ/mwzpnV4tnCa/23QjF0FiK/UcTJNXXDSOj0mx5/h9CXRiTSEYNTV2exdtHWWPMYa9UOIH5zQO1v1Fgf+83P7+wf7BvuGPu40cKt5KDsmq3/8nQvYK8O5prCGa7RhLN4/AFgCFevHW7IH8NgeiZv/mpwauxx2JqnTxW7F2+G6YGStrdsb+U6jMDO9kEpgYr86kCHM4SCzI+PkJJEOr/yuUv5aOT71QxQ8FiYgMBBnfEJpSW1+kw4DCCCvGbYOg/Sk+jO7KeGFmCY+IxyaAmWlhtp1Rw4M7msdG8301sl5oY6ugthislinIanKErxEmpLgahu5B4GUUJS0I91fusO/wN81PiRP7rMLOw+cEcVkbTkZ8kG4pKDsjJWg7hLfzTxVyDgn6VITrVZ1QZBz9GjJmXf7HkKZ9YwnuqTnskl4kTLpLMOv2l7EnR8K9w1UUwK4MzP+3BhZAGUnIOAJCfAHg0giEEJRFigAgAPhDKbLNhVoVcTIeEaNMGz/fmFI7Dc+kqBVbMbLtuA1CkIUlMnVD2o4RMlRRNml2zIXi7JCdKOJFiTYty9YgHOB7zPN5h07dmw3Gu222m0Nddt37LixW+222+1K2zOZenP5p2zi67n5+bvPC4iP0JjnBMJDSKa5r8leRPM/9uD7jHsP+XFWnotnPIJMQ6YElV6nx6ZPPi5+9TohIn3PJNgKy/tifW19eTnn3rh1n/W0zgHtJ5dad3w0598cUL+/VXLW237uUcDv67tx8yG4AfyCHSF29OtKDND5g0ZqayPRaCx4N+131ELNPrizzx4XIOVFI06GzTAiQ1GxWrc8dKvnvPtyR0Jn5RcEfIHrXntXjZH+e66ZDPLTAHoQQf6shG2d01eIyzNxGdNpjEiww1wiket51efr2h+GmpzNBT8nsKcZeJnEJsA6lzrQertZmRJ6n9vlUNuPfleogx79LPvsEqWD10UH1CEHCuBleLIMGGLL2PyS9d747IsNxeDru0DyNr13cWCxDdGIKd2Kz+WkBtfGi51Lax1LE8X3grNS2YT5k4J9i4sfTpPBG4LV//RCpUp80WqqxxmjMtJnWNSITEQZGqrOyh0t3HCwDfoHeQsdvi12/3t6eIvy7ZQCZe3ibpAnarWWg05nxg3lf5zevpbavrZP/A+6lvzozAD/fNMuJXoDf0OAH9zeMZz8riVN853lsoeX+30lbRt+TdztwId8Wuc+qyruuSIro2y8IY5GEcb1in/1ohC8RtsAr5MQ/DvMS/W4dBra14l2kSjh9HSh9F1lbar3fULpeFJry/2Dernb8mRAqgN28dV8rBxysVLEgOQP//hdBTGpTGWTl5fAX30lk8pUfHDiaAJ9TkRge71pPYMknnWwYSCSLYdktamhoduTd6EyjravoXeZDaXmB/9OZjzGtGJGMkbCR9JHZhnzlx1dbwRMwL/+oxdOm2uiB9HLS04NvKsUEPEc5D1IhtXU17Qlt71uw7c9GR5eHs/OhqfxMO1rTBFtHe1Lu3xxyUqazjR0gqA1lh750Fgzu46K7KAS6YiOOiqreWRc0ZOGoGHQ6DIMEYUpw2BgrNK3C88vi7t/OSbvds7eu3k2RCX1UZ+AyJwesZ+autVZMbk4ElXJ+nNhyYSXdgmmbT+nXH4j4P2mFKDFF4QrATXPVjq1dm5mr/XclHTP6rnZvWvn9iGBLWEwzFWj2fhRKVWn+wtjxiss53PwKvGk3EIdj8fWfTXeL+8HFOq/6PFF1WEMrZ6FHc8uhPxTcNrmPDqjUDvWo2XQ6SoAS7R3mP1xT9i7bBgbhB8fYchs98L99gcCofZf0ePaM78BSoV8NjwqFUuLp1TBol7qkXYEoivRkLTL/MFaIdZrJitzxqULNTmi4LT92NsQHFxf+nrG/jO/xTGxu2BRo+jsSnIVPJJMwRAD0AvPCaPeGe2eOKhjfj7U0QvXngHcal7KpCYmrxV1pvTApcYPvBVw9IRrDXoR+6yCQtNii1NU+Kn1tmHsVjOhNNOJFojf5ErftENsG6W2rRFDoybUqXz02ngU/Qjb3GHzTcVaUeoyLy2VUiolgFsUu+ItoM4pOT5kT1iiSpBBtflsuM5qdZ/f2XY4Fx0/P1tRs68KIP1i9x2laLFct4Qp1xq/bEk3Lb/fKnVRYkV9XqVUK2nqQV7p3OSzLMdjjQ9VjmTqg8xqU/UztG4yTLXhrHDEhFFAv45k+4b98y30rwXxrf/Xg6WQo+Kw8Zdw+ZPH0wuridWpjRUVKh+welO7h5kjqNGT1yLBiccm/CcM3Df5XBgtwhqCxnr9603/+iV4NycoU7OuO7WPhOxs0v5QP9fIz0UyEZnyLmOKhJCXHWgN0HaIiF0XaBFYD8aze/mL/Bw+Iq0/Pv4LkexUWGapaJYAAR/luzt6mKv38m56P7EpcU+DW5Etc6Ukkta8A6eH3VhufTvHbg1pbx8CSTW2zqrwN883OnWShoGTAwLcSsPIQTbXhV5xlJ35Mwg9huoHUA4z3/MMXPw0ozeHURV3z8+V0cWhjhZi8nAgNQ76x+7UwdBFlXdw3DNvW9c3Cp0GYY6kdcHwGKt5Zn1FHIw25iEgTuH61JMBlymAX1GqlXnRUP3+jotR/VH1ayUKBLXqRFSc1VNx6XZJ/cDVuYrIMsuzPpNcReNY74PlKhKLOEY5icIi9VEec5kjsfnNYY4k5zd3ORKe35zlTP6Rc+sYlfn0l/k0I8ykZVgCI5dbE2Tx+viq+NbIZUuAlhlmmmZ+WZzxSeZ6X/qEyviAkuSR5FuJqVhs6guLmSLltIejh7uThwegHhAk8UhqViZgiO5N/2SQzEBTLXMyIGK5VULcJGJ5MlDL4GcYQ1exI8kjt6fQBFNvAR0Fl5/4Obl7OAKKm38WMwuQA/9d6I+li4DfzRWMiUcOdHlUT7bnMgYuT3bu+etjcpp2bwCrZAeby2InEaHZuyrYnYc72Y4V8GxcghJar0Ucht0Zfn1FQCyDRGBDsXKIfPHXgGzP+csE0ySEPVXjIIjZtkJqLwHCNXd14zDZJYYDawOBdSOm+QaM9tCqiwSIoM1Un/ryZcjG+XvVI07nklQkRFXjItZfFkBe9jrD4lQdPfl3GgVXlkHiFJyeEJeOfLVCJGxTyIj1fpcBylXFvBchX99JPw8gTjQtbvp/Xpj+knIVpWVliX28MwBNzY/6tH90cvqVQV3jfJyx6yJgalSq635ZJX8Cck+XWLJYdFxS+ASMGkmT8s6AHDOHSJ30IWA2B3xlSOhcvyE2gFFDbqdZzqPImawXMJtDv7Kpz5vvjQuAcv3999p3Dgpr3YBtoUHk2DkIp3xDdoJynTO6KKwbDdoWGkShi0C10bCffobUNQY0NfLnUsXVqA3cveL6LLTXRE5nWkmwWy4fK3PsO2uSupMO4o8TjqeSNx09u/F4lt6AeCX8NLFvAVDUYo4eNARD/W1oU/EDGdbse/12Lj3XVfqeZwvWy29J4ICdtzvt3YnYKeynbnEqpAEeHRNtjSZLwjAFOBT7Be0AWrvTZ1XvXSoDjpr80NHdzc6/fFFzLhQys+Vh47RHtPQiFC7carY572dYPv+RGP0gdAuRPO/i8DHp5QZ/q6+ih+BFiMKpyZI9DReNAt87cahgzqWWFIqLxw2ROvhWYWOFsN57C5pcwX0XQeeWcbZRuE5WnC/W/Klx7Ix7knPODZa9BeNwGh9IrcIdPD+rb8NcSh01bkfKyR0ZeVC+g8hwcaeG5TRZgc51YlfHdX/6QzsOk0UaxFZHgVW+XlGlLtGO6j/vsvsbODxO9MOet3v9B/w8mPJNKYNMJp5KYGHGteVv8Jf6W/0aDhVoEQ2FmoXrjkkkUB4BN9eJtH69p+QBqJpeNdWtkm+O1aTqh3ebcJJBdlbppo3/oZauzTRYhKTxhofFnWarRdzOWnLgDtuK/Hb2oducslxqgsr9opiw3riDniTiQc/eODYsyg+ultWXG76gp1xn7cyx5pSselqxMsxezoV1Re/zuZfsM74cv/B5hv8DDt3KLsXo+/v4+BFjRbPgyWWh+d04TyilpbmQAADnYVtzPgXnubAb+NfczDtAU2mPrpYo9q6a4aNTPBW/T1eEh+sK8nY5b5k3t/5eUIB9VGYF4asUh0dVTomwQqaeQznVbU2Ztk4pHiUVZ8HClhOOuaFnrXuD9Ztqtr/Ol6kF7bklDZiNeCRufhfOE0ptaare35RPHXPXDpq/TSl166FhOOHW0LoOii+ZLfot//ZmmuSujn7dJStP8aQ3frEer24xIVVYABziRH40vWB1/rbztfrG+kihrOtiOw2M+9t1fiDyWDlNb/K3+hYWBC/67/IDLjWManpH6fnD5x6tPL3yHOyoKT18TMPqNwRa/ctbiOE4AFcvDeawrAwGCx5oAKiAhh3MYj3cx+qTW5lSFlAHk+z3CXMdtwjtLn+SVTo+enrvDw9HfBs+R1e8yOKyodgqUlmsNQLBI2BM6E62qZbA1x5Scle0Bw+dup6cTIXDFJYLv1EloaNj8tJW4FJDBnONY5qYcdInz1ie6K/dzNELfn0uYpEM6m31gZpSOdNmrDS//r/z9W1gaZ9qJ+ZEr5fQF1ZyyR6G9iUGWC1a9E4EucQue6lSm2WJ7GIZ5C2FXZautQ+tcZVJr5BZFXtZOtX4IdhKTKNDH16Z34lwNUzWLjd98zObQ5ORkNlrLEzQ7EaFct2hmxOUDQ73PQ3Xk2G6NbdcPZRjyS3A/Lx5zsBPH49bzM0rn99jbomJuiwO/KpRqdUt3Pt7MJynNUNYaMA5gMdUsBDz/W8Pn5y3+/lq6I40gBr++7OB5yLvuj7UGtE+0Biop5uRVS9QvZSXJJ6hq04hN13T/bT5i+5G9wGDm9FtwOBqdKX56vzSjNf0QeF/av+qRMGfur/SdlUNv4as5FEK1RS6IL42MYqV2/RB2DmJDkuk0wN9U9CxBDnJjCkX15tKZY0m8Rs1CHwq3qNyJI4Eg65FlqPwRBB6n2W5uYIJQSUl6iikPOlv3aVJFPytvbwAiYhPrT9cL8uHhv2huzCJgj+0F8KjE1LZujvXLD7Wpetu3nl3DOKucx8od9O5DZS76lwBbEPLGMDhvI3FjnzHiPzx81c7tx/9EtgIdS5T/2f+BUmJfgRvSNQA3RKvbIykpORDj4/7mB71apT0l/h+hcM5lAL+v6v3MGIDKwNWvIPaRcJj+TuNj0pAfgKhklBEdyh+o38hh6UPlgMUGnLkdD7Kq3yJaFgWucvtOpo8uSS0i0QKpST/ue6Acoqgt3Cgs1Cts7D1cqHNfCE0ueBW+2jygeVK3YuVXy+X8OsvcXaSB/nac5ODzBeyZqEpSI8vBpSOHO11fO3l7O02nO12nO2VJCY3xpmGGWUfEDH20PYhUgA6T24nfD98zpTWnnP6IvEiccaO04QWUMCj0cf8lCv83Te5liW1fBs4End10gmQ6MhBVGRNCDLjdaDnEgbyFc3emvBLakreSgVKPsi3w3PiSRJJU/bD8DoNmzwgUaH7wXmxbpHmA40Wjed3AefuS5UrlQ5+50lPCllVIC+Kx+t95FZneJgiFcSdywpUqh4u7r1jGPLARo54OHntLe450gy/j8QOv3d0qd+8eRY5EBYcNXB28yR6JvjjxxlwL/4Jpj0YtRmCT9wJCUO1YzpCibZDEvFbISFEdSvC43Wzybj62XHh8cZ5HL5mHshVZn5Brvxtbf71F/kFufanuW31T/3Qmta244eDBWsFnsWOmyB9JPJzVm5wSE7u58jSrLyQkOy8dLUC8zt8OBzNL57viAzL0wI0BAFAJlHqDzXxIPFvmjJBRS9FS8jUjMwx1py+h25Jk5l3RRE+H2gOdLBzfJBwL9zQTllw8CXij79hdAQdukIEXVxCVzx8V05PKPcN5c8Pn5WzFkZzlJOpQKg0Vvw4C1pQa4onodaa+MCt1hQOYdpGxuvgaCOpgriNDLdQnVo4FPKDxPpzajOLdD/0rJH71BMvLYyTLUYZrZShlaxRfEzMmSC9n0skO+drBkl3X76ZqV7/MamR4knrTcvIW6kjHDdrp0EjSqx9prJdrQPS/zAtCmb2DhLu+RuaQxytlHSsj0JrMKOdBR37XdEeKHRwqON4KTpCNmSEY8Q6Cyzwa0AXX9HFSnTF23flxJdW31B+5/BZeSBJwhzlJAo10yU8AVV1+DeVAOfr+P2WeAmZyDXU43UJHsTPoMgR7iXbKCnmd6JkpL33WFqFvjFpE2jII6Nw3A6nhAA0HedzatOo/JxEYaqJeCeRqItd8W0wj23M/rgLBfuoRHhmBMc4RvhHWM4gqFMn47/LrinYOq63jcpHSS3hw5uE8FuJ8sdnlV+n/CJz1DLy3hEiemqbM27kE1KWAyXSZnl+Em6f2zwizM6zhS5RaIhXi/77wEIo6/EnR0jhA5D5LipGSTFd7YJl38yS0X4vBsqqT44younUKSDLU5otjxGdhoytgMaof7BS/lKXUG3Fc5rpkBq0BgatrIuU69py0lFV9Qqy2wf8ShKaoxa+hrxk+wuojZ5zPdupanclbmO7suSDEWgOOjSzEe28QDuz0BFM6GAbuuIZungZSsMuwiMxKmcrVAUUQoidVXxHuf93zumfoxaehKIw/UFtu16kAa7bDVJesBys/DtI0ntu4nJuFsGs5NGw+/WKVW8PWJXAcmNlDTdzT9hG8ZE515Kl54CW7SyuOGm/tz3oSnw7QytESr3nXXvZhYpLuqooHmwV5USzs+2jNm2wZ58yNVZqn5EOQ7cIzVSgmfloDu7GziHWmj9HxODgfWRfUI+OEGhcwc/4k7NF6ApTLA11LGUDS8NzWk57KA8S688K31jcvwgj4rsK9YTVH8sH9afydf05D+yLphb2lfwgaf3ptTcWz38Mvc1guC3uNoaM1YxJDKOM9uhCe8ijSwKrrsguOW9FRXhIGxe8JIKd+YOEu+OGDg52HC8MLr5E6NJWJtRYwzQ44T4LubGynCPnHraFjHCImTJWmBQnC0CNmQLWqi9KAvoHmIJr5Akxqc/+csWF8hdsu0g5Di2y1sRHSN9G4nY/xyVqeS5/YGJJQWziAcQ2PlTm7KL9jkDpeCspp0xjPtX5i54bM7O5lXtZOmV/opjLc3sOGSGHAqBDQpCsa5l8JDLj4qBwe6gTc6mhhKPeUGeNfFUj+YAeXxM+PJEYVCUKFhY6Y/FWvgRbc/+n/jsfIJSYQueGVRZBBfVZWcKtNkt+saRYW9yt6nzQ9jkT5YcPQDZIuDelZH8ECm4lhwDDrDmmu8ZQbfUg6CBAvdNq1OU233fWtW8m8Nwgx+j0FRdd79ug7GkvxhHgVvlwIt3ruZ/kx86E93k26KaSGpNEZmxqcZ6n2uunY/Zv/CP5eZ75KOS1oqBrmndJc7Er8VlG3D7VyNq+RJsqsl2/vEE2ShqjpuO4+NeJb0JiFyns8wDWP/5c5gAXT6n/50Z91piZx+yeLZKD/J7QxZmmlN8cJNbzPnMbkKh6MAgVmfu6QmNRSxmDEXPrBairZS8Lj0ztyQJANyBGfnoU/2pNd4UIo7Nedq5FA9GncVB6BQ7CMkPdVb+EzhUIh3KFR7SNbZnoD/1hknD2nG0Jz+skjSqdkuDtiup46rlNX5zwZCNDYBHa44YTDmWyemfRLiefeK4l066uC7Wv8/W77lBzQji2KqMa2idOe1zcjr/Hf4GuM7xYoiNPOrKWGFQUBy6fqRbzWDKKFpWmeGASb660eIaPDg7BF+P/DqBmZyfX7bPGzBy24J4skoO8ntDFkaaUJR7ziydug0pTtEUXTePiF70hI8oyy5SlTzAmYeIYizAe8nE8PMLyWIw77ONHz76/tOIjDjCnSjAlnYzXAEg6Z517d+Z+HFxh8ZTp7dLbnPqNh1OF5RDiZCilmX8J7VLZUEzCx0Fl4ZBaE96Z+uZC7MwqNiT9fziyGn8dXZFeSqIyLfCjs5a9HQDu7wcjuO6ZAJosFd+4hJe7LP/hsxGa5rDazDTmSRCVnx+aFO6dHJPChhpm75mi5xvuLf/VYa4kZL17FeILv4hHqbLLhWScYbTRkwMlPpdwqitUayd66aPqf6D8ZB+Nzb0GtVgpQRJK1uj6iBu1YlLA5uYDZ6chbG0+WglFJ7bJxIkdme5UVbzrpLbH/sj+AtK6Y/2MoIpHjSjOJVD5R+bLjsEc7SEKHaBXvB1Fet4ksmbpDO8IMEcnCERnaBYuwwgS1yqrjoZZ84KmlvDZC0rzkTSl1+vBx2LwGGvmvO/AyEK06tINO/4zVyWKTK8hPJaE3NP6z4lLEJGuzYnpGa+Cmb517szJWVA4SyO6bM3DFgG/iGGImN69Z+4Pf6Xqvmx1aLaKL9dv9uWpG8CJq2T/yv8GKU5oga9XI7wIdkOhIpJJvybyoETfRhbe0yKEj4RQ+MzIxczXe+/R9/Z3WsXMISqxFijvVKNs+CvW//eU0HopWOUtIkc0h9CQ/QEiPlTvuAPvQdIAtpg5UXD6obL3+yoycYSo3LNCZ7OEb9TNxzi/iSN4MO4Ud40ldxMGwSaPYNHBNvWSoD3oNmKnuhTzYI7vKMpm59zDzd8dcZUxyvdcoa09+K9AMEjmyblV9fgfCIlHd3VdVp+55IcHzNQ1HeqobXcsP0rLYsytih9QaSaTa+xSf9CH0FWN82iy1KfYEn5di9U9vKHf5pa4WctrXjbHmtOBmrMWOZPi7WVY5p/553qW2OqQHegpxZ9mfHNY/pl7vtBg8EQvJdeP+tTjQlV9oHPpdA2Sqoe+Q09nir/MhoFm+Qr3KsxO2r2s8NvCYZ9tFuReSO+IQvFut813tsWTyNV5hBLnIzpGovAgtfzbnablVpxNpLU4j7W0cAW0rGnnhf913k3itGidFe+RuV/suOiZ4cUp4rm9MEPoMZvyNcZwcDrPnyKUbZ6n6XZul2SkwzzkdbzH9bwPavDddc6GFIge9Aiwq+/HrVEYe/Q9vXfram89G/FeY8AHtIcsdIBZ8XYYLYtNz0b/6AmQjU4wIZyHoSzjoF2OfmASUfuezUbdpCoG5tyut0m3GD3KwIUYWhD6j/yLJx06OcNsamdgs/zbZZjBO36qYtmOUMmu3IjaxXtQYrm1j+bcb+bPe1Wvns9/0dcjElv06jUcUc8yHqGSXcnlM0rbOewZU/bRvP0cmbEdKmLhqrFMMJAU5p6Z+ZM0OJ5ZDahJQteV/vHKsyYZHXUzYJo1K7BZZ6OGvGZUeIeYn8I+jVDFlszaRK+ZWZZ0w4W6DRIxO5OPMc//v8WgU0LG/4b7ogP/h3H/G/F0wvKYW8XucH2098UTVpORwXQ0pj6hNq8bcDgX8HpcpySa5QM04n6t+uY60W0XVoMvdSPwOhQxdm6dDWutxTMZNxoWNtedOTP/kmv2Cl9FUxHWIIHJ4kcqGEa9n5glfv5OCA0usYA2Q41UwwCU0g8A0OaB2ou7XgrLODzBdroVEvTZhwVy60DVxzMmH1RjjEVzCSWmH8O/hUOmhfA+llro5WZm2qN6qicKXGSzeXZaAXr8r9PnWuzMTBX38T9g/bEBdxdDmgi5zwLI413xeLyLy5sOmJx0ZH8IbDM8DCnwb2TRxgojYoKBSwsJfoR9tMNnpnV3cxiJ7OKQ+SDS66YCi077zGZbHu8KzfUuLpJ6DScD0SnEzz8Y6BtxRzjNPvvVxhhxf0In8xtpnhNpE0SZ65CZ541sEOriDgwiLYLpFHJLDiWuuTIHEslpoyoN5E7N5ZcUfBeGxtvI1p3m5ybzzzUTkvZj2faurf80IPaCNXRqVSTuZ16Gpqi89XMFIRGywhbchdNxT4JfptjR0rIMpiiiTa/GGaOR9jbfpKqJlZH23l/ez3dQo8X7+R5+ZZhlE/4m5k28V1GVVYq3lyzIPaM9HbbZhrWc8Ij71rqDv0r+PaosU7MvQ1n9dNrxW5B84JHxihhIIzZ86FyqJhqr3i/APhbvE4DlAHNbwTelije8X4CSLN4jwJTMEJFEX0E49eaTVWcRu0uJ6vYO2Z6EJlJmape4RhxLX/WlyzzTV27VE65e2neSXMaMq+kbt9g4efMycpCnzJHrcPN9tK+vkPT/MyRdSncnzF0a+kHlAqsXrakaGO8XKB4IA1/bfMsXUkOw7Nl75t9sMa2oJvrbCwWzHgnN8rZOf21RMT1WlBilRfZEqmG5utKoSW+YuryR0nLbMb+pEM+QtgLpb3ZnPf7lNYPx4o2Vye6USnQou8/WKP2Kvfh+urVasaL4ASnvfKkpo1+0rYphUfy4LOX8CXdy5wt3VDe9hDgvtVLCKndRntlV9VjZR8Ej5sotj2K0FLY8Eil7a8sWI5lFi1iEZ/GiNrCFq15+XkQtQ3bwxFZZlZpJx9iShT0bteJGQWjyLL/C6RecqXT6Zr2KGa9itrNzm52AbB3UPz0UZzpwDB7mScWCZEiBVEiDCTBxYpJzh0vwXeGjvC/CNJ4v9wmjjoj/vmAQbGVZM3i2iSeQyrkStTyO8+C5UWIEePn24Kp3RQTLdVJU3NxFIvZrfKl1PAK2V5PNCbAcrMA4610W/RmB6qw4L4RE7f7D9iP2P4Dc6+cFPUdfXWf/ULXz+vrd1/H/49eD/334s2Zm3c8vf2e/vfg3tqZgDEDvr+9mUOecKyIm2wdvPns87rgDDie7BmwiROgfV9zX7sq/1ub5VxWfYfYKnd8h9e/btXv6N/81/6eLKm/Qb1lT8lvF/QScNa2b/97yjTTlfcoO3QOnYyfm68FTRR//TTwfrj/6Z/jmSyfcbwDy8KWGChBvG6AGEMYlgzfgE5qFyXcnF0tX8lDU+nQThEpr+4pbWxEmbo0bYGD8fsybwO/HfGH5JbW5swWXwHnqlcThOC+uiuPkSGJqTInZZtdLLPcgYs2Sc7oMM78I3p384spXeunwEsCPLlWypQZjzjeECyv5uy61GNj6ydD0u9VsyxQehlqfcrIe1dpm3hSTFhyKW+N4dTi4n5vAidre5wYYCn5f8Sbwq8sXll9ShzusDc24O/mxXh4XFCbuHkTapyzlfLPw5x3vTv78blZ6r4hQNHj5CHXbtElfmEC+2l0dlo1eOpDJ5WlT4QpEY8ximL7Gmj6dLbWbvNOD6qKpxtiFcm+auo3XKAFkxoJjFo1W/5wl8tuUafISMxpqTO79KTm4Hh7gxn4ZH0xAVD0wLAs7tWrMWMKTMP+wJkHL2UnwkiJsDkIx6uTqGuGJHwofRopZErTEmWawbANtCfa+lw+el4lcH+SKaHbFZH6RYi2Bw2BrQDUAb05SyZGSV/6hJHeVLe0rzsQxa0NaViNUfgAfAXmXIg6VcnU4kiuPIf3uNIkcxdh7EP1mgccTIpn1qlZyl7JWq7dinbmUK0MDjblmXv7Nu7l6oqYK/MSSYQ7gIR1mTpoye4ZOMHO88JDKA+5OXNZtOt8DL04xcbIMM78E3p38EstXOqzO529pfw0Aqyws4YAvXlJkNDPVp2vifLOkZMnwozekaolgFJg9FLXiw5iNSyVu66sS7tGmBLVkpU/ANLM+pAW3xp1UWfD7tE1sqNETWnEZ3CadU+LUn/FiaAukl0uG5kC8aZac8WjCdy9p9C8tHlTTl+W9doWGkQxjunew+8RJe5hr+mIP/onD3fFWg6OcZ3D5utG+2+PTEEktg19SWz2GbnB4DBd7B8PjdxvwvuYXIUwVYmKTLdjQHB2LXOuZsa6J617Yfup+wirTdcxIC6c7cQJRDk0E/F2QljJl/JKmrMf8CWGrbUHbbtlPTctoYVV0cJN2XzAVRdw9nfvOwyS8muyq1t61CS4sBsCbmoBlmXnUgMt4Jr8WnUAOYPeWKs5qTBE9w7KLAI30/xlrDPXUjJAwUMOSzu6cTp6MOwXR+yAfwmodPsCl83f7hg0obW2st6a6OyzJeQbsqhe5BMwHNGIlryoUzxTNSNc2FEPXDjK0AXUXN9CQsoeDKkSNQlS7dwURZPgafpFXox7TU3FKdB1j9nCYKvvq/DsY3J1INUA5z/DyuvVrHGwZ7wGsRmEZfE+7ymn0B+J4RYaA5gmTbo9Ilu5vB5uIqbExtCk6hWkN0YuG4sgZGzhot0Lz6/FsJV5UJkRopZsaMO9rfhFCp0hHPis04mqABvtHeJQvrYVXgctwrDUshWXkPe0r5zFUWH32VwosJeZKfjFEx6im0E570nrnhmTKjLuB89zVpAFR4cZjRObncW/gBrhXZZGFr/u3GGkg5TyjT9O9KqTCvaSVjSpBhpTciI2wDGVkEgN5GNr800t6e/Z7GIQKW/Lw2udih4deyRG+H1WyCTTYT6JVVeWkUq1qoW4VT2cftgJmNouNaO9amxgzTFyABh4SMj+kPHkW2gfRdda/M8WqTYuRWZvooo5togyan3EUWmw0emuCrKfnr4ywjM/Po7HCT5dXU1XxRKEvrUqzoot7DTC3b6Sw86kNIWsXErbzdQpYkqBTcRXaFNtuRcSUZyxB9SeNnALOhpnzZEhFObWH8mPUIdY1G9fFtYOhbIL95uSU6VUhYDv/qKgqkDq8yRNAZB0dmHbFuuQMjWJtDqGZFeO9ON2s9WkP5I62UCba8SzweV/csuhfJYVSDbSFbKEFC8AXDZzVIDm9OWjR5q161BGxAUfoXWE1XcGYYdLoZTC5IKX2JiAnpb7YZsZlerT4MjP+DNdP8c88qS066mV6EBxGoyyNwy7BL1VjbT3A8zQTadOGypoouGs1EYzprLq4ALDevs1LAB9uWWyAP8QbfH1Gs1CxtLieh0ijrxkoiK61LN47G0OHJPFqlmLGBOtSbDIj92AxMwiEEmnZW/MXGaV9PRIQ3woKn6qRSaIdFt6JsDcpuPgLzGy8xj3nlrntwbpRGp0pfr/3ZXuydHJmtLHPvslz9NArsftSwHzvqAEY3CX2Euzp/FpdlqguQ/XCnsfsrIp3+J6SrBHuAFgr/vXW6483RedKE0Ya7s+IH7Zn4+W/xC3BAeB5QxHWJG+sqaMkoaZ9BSREOvcIvg0HrGOF2kl4OwKSNGxpw/NPkjzWiB56RGbYToyV1n7huURUxp52fH3i9ypSqlYL8xXW7pwrUw9FOrzXZCzvSWHc47EiWNpJqnWjdfZGobN3jeMMCno0UmdS69ce8toaYuNRriRBN4+16cprHDk7Va9pWH2kYfVVhgW3G5+GGFwcF8fFcXF63NlcZUDh/yfOFFjS3ZpReH8hkss/3/q1A4/OgfBmm/sTASsgW33bM41WwE7L3kFW1wMPednZ6LQMa0m+yAbmXmT1oJ6tSFqEAYCPq9Dz7lEW8xYawFjIHuMx8yxa9hq2QtDXUkI4WkZaq1negiQAAIGqr2Q/5yPDDlp82Bto1HNy7B7wobdRao7ETEAlUSE3VxrgOrljV38pEOomeC9iUmdGpEy3RqSBM1VE+mnNO8+YbCGH6/HRC4gFcIZo5Xtm5AeWGs41KVafHYn6rWlblvWdA3Z/dtSspWbnCAHAWbP3XzADXrmEqQXYLq9kfn/mTRBMoKHkaOudXaaRtyeYYd54MiN4VwWm/pxmUVMEbIszUW8EDb4SukPMHTqWZn3MpiCi9gg3eIevIfIZyPbz3+5Alm5p+X1UwHbSRzas5EjfA02SzzXY/ZH6SPQ9TBULJl716UvsldPQgKvhgj3MvHf4PcC3LL+WhqrAGUqJGrM2xz+kj05vZBMtuN10mJfaa6fR3vZ01/Y7jzDvGX5TzIYeLTBnxeFR9bE0mYDvhsM2mDSzkAYxD2o72MNheod9eFdvfLD8Gjb4oUlparLolrtVdtgwQYmOs0aqijQs4mwBflhBGsqgIcitSaNZUfRnl4WwxMxgeem4G84a96mPTta8AfiQ7smKARefpEDTzIG20uifHPnq3cAwMAwMC8NIHtEknMaju5Bmu8WKbB3EdGNGb6EYVXOJjazfGa+rPydfZgzlUTHR++PRXOZKHNllLmLkuYAO3Hy39TVkmZw5GuWM8HVROHOzk4gG/nUW30xtyiBPhyf/tzZJTv80OQadvXU1HgzxZlzzj9zzUxGLfgxabVyNN96pLqWq5ye/jpmqw3wrNK/1MYbQsX1nVgF0WgsxY147GxN21Ks7DJlaw3ZjLImrvlf0FEBIjJQt0dVCCWPe4dF2YE2Kw5zUbfkL2QVWWrea6MAkNlXG8TnX84/r66zNdnal9dY5CuyiLKsWLBBSimHWm1OPLF50q5h56+SRtSZfrVaStbIfOh+YeAyrpWZoNb+EVmQwc5tb7Kxs5Aust0Rbm8yr3vPBBi/NgoUxisuJFbbmDzb8LTOVpiyEM5+2xFhD7Iw9wjrrAesAmum0Qk8LFm3eFT0XWJUnakemaIuEg3Y8XXxKSIxRI7MamQEAAehqJUkMAQho29pYtwAI9JB8FjFtCj6/cNQGDZDuHQSA+F/XETgineiDDnfnZIRaNlOtrz8gtfNUWGW4DtNs525lQwDU4vDX/PJPWgeFf6JgCgDg/Bv++QUAuPPjnY+XvP+PeDM9uABIoAAAAvwfcw3NkYY/PoeT7dsg0TKjiHu5Jq2oUaF425nJj+ccjhyqtzb5Qk0yRq3mGuWS4jwlu6WYEm8sdQmg3A6iMkf+MuqMqFdxvjmP4LLGu6Iqr3/9ko4jPTXpSIqzCmeZFBlrmqL8iPUa6rH/oMGBLmTkM3GHkpwg+qHWTL1Zu900jLWKaF5BQmyrTfCTbHzXBUAb1Wj42Qka02dLj6lUdlYJs6TJUEoqfhBqvRwXTChbWuYIgjStEShpLjZFh+wE4KNd7RpUnD4tUbOVccdSNkJ1okT6Dj9Q/lUuWmBWgWzpc0T0FGgUo4xjXzMzXgukXOWGygGkp4mxTzYJk2c4zxMT+xF/fo97xsQc41aeToaSGJJtKNU/Mns7p8Ucfutq5WnY6LymwxjD8Nj9bsSLlwYEmK+BFb4gskVxxocfbeeVcrtiYm356FKcnhpz9iBaDLRtWpofn+EMR3S9ILSGoeSN0B9vfSd5GU6676BHymOEAskElS9MiWlHG26+NUqNcKKUn/cvlpnGOp8ukHFCuM8JPUN8AbpmxDTTfHUlfkWHdmKanQlaIjWVfXH6Pg3iBIJqCFijt1gpml/FkvijdsCpiuyIYn4kHU1uwngi1SWuMSXBnZRIkD8rgRqCw1z/yZz7jHYyc7uGhAQRG1u6JpZhzYDay7y6IsivGZconPEjNS6f7uuIaFB56/jHpyhhxnx+TNA+2ilkRtBYGM6J1mPhVWJUcP6ybU3CmVc+nTn5TU9+KvhF617Cxp91QqR6Uaxjr+lJb0X2vyO4ILpmLtQ+BrFjXND8ngQbPmlGMFfDrEJaninpGkGpQ82R9LS1M5c2ZY+hfPnlF6152B5ztRMlD6LA909FhFneON1JxDemy4rkkSNjTU5CITQFqHyCLjF24xtVUonyYyCBXw31j6TQjAmNoIZ4p79LFabyIIdN5O71k9D8Zea02Jpmwd1bigI5fEpXltQRnwYnJIpkfUzDdTXMp1DRnYNpW4WMiiTN6y2/1iXZ2TvnQyFM/NRZcGS7lLma5i1L7AlnSeBwxo4cusLRpWbZTaN4AO0zfsRpH6008EfQDE0C2pjRJG1KxvXu7uKeWEY/Nno0sEiAcGYTJMzlx2pPkRU0BdrHK0//vnkYPFL07+/oUJpxzHdebYUzmlEsxD99Cw01MQMSepLEqWYTjcPUDRY8JXSeOFZEC2fuYumYZ2N6rHt54P43gqVnqR0uTc4FpRQiFYujfn3NAk9dPxKqJQe96UI5SByfs4NGi1H6wk+q4Z+XGyVhJ/YRl8VG0Pqws4F+VdCg/OirfeRLmJ5BE5PS/XCMLSNFZuSNdZNAQSgxkQb68YsfYvB9jbSEWGYZ4aGU01UZqOjfc6JuiHkRC3N9WF7hwT3p9w4pj2zdM1jMbdL0sOzGC3z/mPe/tyGwj6orkGlbkRp19Eu2Iau5jn+F/ek+NGg6j19ASPcWSePkIYgUmRvAI6vr31zkBlwXbAuRDfYQ2SuuR/QoQlHqBgsNKfm2X+fbHmJpUXvoqnayIW5Do2yCjxOOko+BEYF1r5b0+BV8v5YEyfJdWgFMfUZD6K9LlayxWRFzLYwxaXBkNLaoZ3J+XcpcN7gBm4Rbth6jbupJzG6qb3Nysw+u2Dz/anqnJsfezmfEDkC+463OadfObJlvdpzkhn6fvIW81kXx6FqVIjT7cyYi9JAFw+JNe9D2OnBNOA7QCxDtKBAJ1Bp1RN661zLyYwIi7qvdC3+94b18JfWkN1onnqAOwWHdJOnPUyYMm1ozJqSNlUUXJRriJYAlNteQ0BB8pRDIjRW5jUmjSNUyoKUADV7A8BBCMveItindRUvf5mD1x2o877yJ7s2OKuHt8h0g3u1g5h9cY0QtzKCEsW9TtjIFvNHKWFCAakCoXT2LVsY1Lqoj26pvdDxKZt0Y7XfGtLk4QjIMEdwUNxY4H18PawJxZi70EhR5fqr5EkHCJww2FLqMyJZ3NwgZLd8Ghh6LV+T4tv0okK3e1YKtt+PMv5QYYjSzg/Ic/LaN96Wst+ZoccVY6MF0tGnpdXgsKh0h7U8KzcR9xLVLAfdLLaLahvEwCJ4TMifhKnx4Pt8C7jZrRfzw/MQypaTZhKzWDG97DUs81mxTu8lOrLWps1njBq/jVEXdGy0mnUWf281xBI4aZj3IDZjbgG3EOELWBBHNKPhop+qI0JlCTsoixxfEVKTJjgHOnlS1TIsoiC5g1NX5E/YuIg5DI5ZM+JzXMQiQO8xvwDuOAvMWRG5A2tIrBbYeGpWto9ub0I/4JOBIbc0Cil3BY+Djydlx6PB8MUBpAHi6g6dqnowO8V83asYU8wRtOM/ETHvq/8vI9mBNAyx2cNnE9jysxUmjcqWW72Fu7XxjS6nvDbw8jPVLjuIXB9meYSAfYqhFLOOji362ogPsjdzRt+bryB19W7CubF1rMNuqciffO8eMEi9OkZKP/RQvlwmPf8Hb69UHwh2jwUehcZww2+Ivvz2xdcaSmcz8JMSL4s98uhI1o+v/2DvSvWnzs6mxvXXvU08YJKPZ028UVEWCFqBDboXgunODOO+qn+Qs7hH9rMLDIbh8tUBGTNQKHDEQL4EKpRQWjGh48OyYcXbVvdEeEyzHDt4Ce7Wh/DC0GFKGKEvcYN2gKfPNleyjz8UCzuKsmX/ej/yo4nSWgSn4YQq19C5iKQ45lV9uOWeto3Ucc0lkEIY6FI1N7B0ljVWdUUyl/FHLll2dh7M3Rnl8o2qztETNasZdCLTNbPMkB8D4GAFAiWDUS4rRrArxCtFqex7hbVjzHP6YsmFESeLB/kP/C2LYJjAnTqt9njbAlKCxtcBpmSDV4O4twBczUt1Jhb4yHYphIFwFYB34tZTAwLqlFHrsX8oQzZmlHLUDtVQgKPiJVHF3iAJn3Vy1VE0vRMRSHaldBifrYbLvESCAv6vpxFMG1znrlXIFSfHs0ZO3N2CQ6EBpaor6b1O9BoW0EG+LcYeOxh0xYPiJFfiNCKeXg4SbdBv95n21cmUoTFLMvZhlGw96lEiVKulGEkh/G/s4r9hVBhrA2qABOshL+u89Ln3xQyn2c45xp2zh8hWalrJKPLDNyXM0CinrhpHZyiprptkJ0USK47yd4TIT/ksZXKC5sXamUPpdmJzkakMj+KHsLYXScPK7kcO0poYt8N97gQO3Y2e08ajLPiIFLyk97eySuiXxRpNWRMEebhPXQPMrhDSth3K4COFXUD35DQug9Y5KgTSFlklIe6fjJXbWmZ6R/pB7p6iOdQfsF2VZoARyWuVh5eq+HQtiJsQWpbRk1EIZqrN4AX80bbUanQd5MTS7JbSxLgRhD5KSD9RDLr0eDGPA+tiXaj3uGn3NTIeUEGcks4CuuvRFnbIkdfCLbh33lz4/YE2jcE9RIpmAvOT9sJWx7qg/BQN1xyJDrVolEv6izD2uCsLCOmcpSTUawucQBdq1KUPzL4qe2CecynGmkgQKwra6ay/6uAwIYKYF+J9Lkr5XZwmx11RHEk7FIHq/EyTv7heYxukQXKeV4K7qpaekcMHzjTpVEnV9C791LMeo6wgtyHOCDubgOGMBi0jIcNRDD6w49GEtgUgiU6g0OoOZjcXmcHmt40P1sEKQoEoVuVUWJ5ZIC5XJFUrKrVSpvqpa49Q1NLW4dm7vBSzBbXJJbDuzKVFOpgIGzgxE0frwj4NX0KaHiEjdoh2/J6id+9AxMLGwE/AKBxcPP0GGhIoaZEJM0hCzhpn3198ISzJyCkoq6oQ40NAmzJGOniERripUqlLNpIaZNMho5TYTVVtimgmBwuAIJLFyJ4OlDvoIkKVhUuJwESiNSqLRG5OSlT1NSGNzuDx+mYLihCJx5ZIkFCSpMClFCqVKrdEmrVxvaE1l/xCFju5qS0adw+lye7SrOVkt3k1q065Dp66mdGdN2rNl09pxxChsD53R4PluW0gOuOcD96IlPy1bSd5qCtbatu6X3zX6sGkrRdt27PbLnn0HIbPxNlVYn6nL8kUo4yKlP7L3V7oFyX5F5vMHHqQKio5Y0KEOKXShPbGMYSzt6MBNNgijK1UsB8APguEOwVyDGQ/KqUC2kNhDN/6gVESEYBq5bEemCm6JGFe5R5pIqAYTmSQyTKC6yKmeelBPUbFa1Gxmk2iEES3BouMZcOrH//QQvRjEqJvsFxP+YhaLWMUmdnGwHD9xikvc4hEvu/mElvh0iy/ilwBeE069WOwSFSvRrMUDROekJU8IoBva5iFjKdxUqSi1TvE+JVm3R2V6jAQUpi0yyAfdYaxwKQPToVRBaN2qj1f2kJpw4Gko0GDAggMv3+YhQIQEWQMZq5qdZ0xRZVbrpJ++0aDDkCtB0A9XHP3i1KF0GbKzUR26TqTI4KFQ6cDF024JUr0QLAdCl58atdnpjE5XOriRIctkJGPmcFsmMmWo3vCYS5nJXBbMxEigLGUla9nIVnYEwAcdMgYYncAMOVPAMLnIlQro9B6ClteHr9Z85Jg5ecoLJz7ylo985cdbXvGL/PmN3/lVAQpUENvZGEw0IaCUCEucJ1DTzEOmUGl0BvOPBwQi5fL4UsN79CFfPq8+vbwJRTMsxwsi8Msqx2WL0EMNTbO8AIzoblrEiK/O07ys235AhAllXHhSaWMdbsTMgklMZgpTMTXTQEdQPV8LpUI6AcSW2ek+X7phWrZDDEMhEkAiaKKrlxelcqVaqzeaLfgWrUedcqXD0XgynYEJhYumobVcS9OyHRdhzw9CWon3eb5YrtZYMToTyXh0FeWhqpuWd3+9kMNxPJ3/9e6ixpCAw48AEIIRFMMJkqJZRWbieEGUZF6Rh0fTDdOyHdfzgzCKEav1XKSGtBTrRU4e8P14vlCrS+VEHLo9H7f6a1qSZnlRVnXTdv0wTvOybvuBxAzWz1ZZPXuagOfwAPgIECKCgIQCQYMRwyTpk83yory5qm7ajpfi0TPNy7rtx3nd9VauVGv1RrPVBm7ZV68/GI7Gkyl4izVR0Vvimo5n81S1bMdF2PODMCLT2XyxXK03292esjhJs5y54tiq6qbl3V8v5HAcT3o21Zhr6+obGgEQghEUwwmSohmW4wWKl6GyomrIl3dv2Q6kBYnQE5GC/qpu2F6sfqB7seaF7+Vw9uO87sfz9SakLxbDsr5Ygkj7Yikq74tlmMQvMzmu5wch9ouVpOAvVlGiv1hNC/9iDSP+i7Ws7CrWgdiYE0s0T4kvxvqvT11JyEIRKqEWGqEVOqHnOdtt3zC9GZCZ3ByK8/kWNdNKRjCSm+nIWoRRjOaFRdnJohazOOaW4Ikl8bKUpS1jWd9u1Rv+QyUaP38BscsSAJ7JaMA/L/K3Fs3OiWQsjoBIjY8AsBLvEbEWqQP4fg+O5Tn+/cOIP54AdekWJGM8Vn/x3SgeHiPIC3WpRPksm18bWWkuUphESM34UU80F3QevyBwNkS5cO/HKag70uBwZvGgoZMjE+/skFRw48r1QTmmAEKoYSLvXMU/r9QAValeUWOaSLoJwxj2tIlyE5l19w5bKn+xNCwQ4uTukqkJCOT6eL9IKSEit66qSRQVUL0GVKRFHNCAijj7kTASRsAwTPXtRm7kz+yiswulkhtX5l1NMWEAQ9CE99ew7SXT9EtoNCYMwUhowpsSysHP2DmLZeqDEi60x0AX4fZRF2hXV2+U3hr95KQ50e4homKYdG6Wt4JLte3cwC8wg1FRPjs3DZewvGdeW5mWeLJsbvKnFGqAYfb2JuKsrTTJz6wJ2pajmkaY6tCLZlCEpUHaq9hNgZigrHWtiURZn3D7ntYNbMGF7Ei7AQdTHQTWsmE502+K3T/VRAcve/l3o1lFvQ8cqTzWT6TzHHOS3NSLUTt0TCSqQwMupkUVKBYgsmUgJVI0Zean+AdL3kWUPVMWWO45To/s0ic0CgOpo12PjSgSaWrMCrto4TORhy8JDLO7WLt8bOJIHMa2z9GmZzkucrlu3LJv157KbUp0a8eYDqomZ+JUR5djT+3FykiIsNfdgxa4plh42PeDgOoiaJISJqKuhILIoIEQ2I0R2uDuEqEw5cn54UEt58qIChc/hL140YhFa8V0pDlkNohQLzIa6UjqrFoSTA3oEFZJFBVklg2iiJvFN8mMh4gb1QHcBd8gFSfaECbRZEKSW0VAQiQgpOoiZZIkwoHxQyDXn0JhqFPnahYQAdc+vGkDM0y1m7PuTK0u0aoy/gIxk8UcvEUfF52YC5dQxqsWrMtWzUW5xGTPXHaWxtLTy807YlkBVXmuar3s8+QETYn1Z2fj+Pl4vz79/pDQIPBaKX3v50mVezkz6dZfmGM5txRaekl3cZPi73z3xejtR8Jbjaz4DG0vW9LBgOLc03vqrKOS/JnXw1hiC/A6dsm1kht15fK4TwaDNSRXFE8i3SupVHk7/5IKUmHYRYrndCqqXJ/+8TDrYw0PdO1tQv1SQTPMGTOyVYtUJNfWadsHlYORzqojSLH27yefaAourbNdx7myY4B4nfSxnDwIVAd1Dsjggd8z/CTAUQDAAJO4yxCEnQtDVceFwpr4JgAIAALuABXPd3CVs5H3Te7lSh9hOr9iBaOCRZU/sILniyzO8zBdslZ93Qq5bbzqmg8qpYJS5I9W5UGU0rKeErJV2mn30K9Z2UjOKkX/E9sueqhRelqq6XzIKUNLvR91L6XICerZ7Ju62XVWJ/m1pyykdOHG0aZUFT7rBgfKUkHbZsqXQUeK36jCR1H5qOR5iKJlb0alhrZmsx2qdoyrCAMCFAAQJlbFHwamAr4gKs53niFeCz5vGsnrQ1+crdIBOgu6zHvIj5sfQZfW2GjzyVr0XbhcCtAnF/00hPpkK5vn/TB2KYJQuTi+GaKAb89IPrAzZlmH+CHcRgigA7mx6qE3pSifPfRlEwOcQgAg4MuVkBshY0m7+BGTW7cnc/0+nNE6h4QAcUSskm/9Ldkf5kpjcFPKMdcFx7EBAAJqGFabN4QHf8g3n91F3lDMteCSSV4Yne17NT5eqJ86L73PVY6koMsDW6UqyuzAe5hCU0JMvnWR1YoUt1CtRIY99/Ln+B7vBZhwoWMSLsCECxl1IbtUz/79fOlbuju1S0ofdRhIVGwiQIQJZVxIpY3XLLoAiDChjAuZc25XSrv68R/+7/9ffv7Y1/0HhF/AF+gLPturG3zz13at923F5j49zYuvAIgwoYwLmfX9A/8mzWqz3ndzzI5dckn4PprbR9d99faqcJJN/n4ses2EToPLqO/1nnEiMtSEmAKwICqEC5MitCgrxouLEjOt0ibfaW9vu7Gz+VbntWXLXu+yKwCL7DPqatU0R+L94itjk1GmVdM0G0uOnPIWKTIVnnFuZZ8/rwCSzillyeEUQ4tOZ6Z9zl31+A0OvOY9MvK2bZojoECBApNF9JiVLFlTlSpVSpcuXdrEflIyGLRqmgOfVA45ZZbUp0mJmn847MX3/83t7HR95nnic3vy6isg8XTXrTZ2DuP6SdOQY7PZynivzMce5lRC6Z7g0rP3FaWj3/xVfQy7H67Y3Cf59MFxVzv37QtYqRn0Piz6+fOcLephtmvpXW2ZO+0DzU5Hmt2eWYOCcMo5jclsTLzLi+/3nuOefi3EFIAFUSH8F3+8WMo3f9Qtj3MqTk5HMVv2cYecGv5hK8aLi6v42hRv9KpqtdH0JjPYuMkpb6H39BHeZYiOmZgFF10ARJR5scmIKItOYSKjUhHpmDTXxotN94gMDMq8oJGrHCGVjsl2IbPOuDobarYxXmxOKm282HwXQIQJZVxIpY0Xm3sBJpTxp9g+xFQLgAgTynjG9+3GQkdnmqgLyDuUShsv9mJ8ycoCIXXO2a/E/0W4QgKlnkOOD/Jfn+mJ/VXWmI9bcg2gLP3HOOqcAxUrXfjzih/mXLVGjRJLFcaFVDpmWhZjbLkjpNLGi824ACJMvM/3zDziDTXNcCGVNl7ur/4iW0fSqkvCr3tZsbOLrCGDCWVcSKW92HyIeERum3w/2oNOgYqVmtfdH/ZctW7d630desTm4nN//+wCiDBlXEiljRebfgFEmFDGhVTaeLEZN+FHL9oODDobVqw4STChaedWoXvLjznFzEBmnVOO2aZ0z6YQj3mzACJMKONCKm282KwLIMKEMi6k0saLzb4AIkwo40IqbbzYnAsgwoQyLqTSxovNdwFMOsODhsWFpxjKuJCqfbQ8z/OsfdwbST960zsFKla68OfFP8y5auXKladAGRdSaaS3+QbB1PBp3yhr4v3jpkp6/8SlltyfOhrudi1PGofMXdjTeMQ1isfDpZHkkWWHPM85tefj20z1ecekx8HMD47AZQpwDMO9uB2vZ3y5sAA=";
var FONT_BOLD = "data:font/woff2;base64,d09GMgABAAAAAMdMAA8AAAAB44gAAMbsACEAxQAAAAAAAAAAAAAAAAAAAAAAAAAAGoMqG4GpEhy4TgZgAI92EQgKhJpUg8odATYCJAOpVAuUbAAEIAWMVgfoKgwHW9mvkQNVx3YPUF/TpHqY5C86xqw8j/BINMfuGWZYZZds8KZCmbvwmrHNoN7tYGS9alvM/v////93JBMZs0sKl6QtBQSRoU6dbv86zTyyIUQQLHUIDxFDzlm0DEdpaIGAoQmnMIosstIMLgkbw4MhwoJTiCiBEiLM51OGY8jCihklR7FgTVsSeN76dtn9a8si5wmbS1dJlVQPJl/P4ziKub/joK7DTZrwzu7sroosv6toEYhHOtOfXThe3ax7b1r8iBnrkuWMubvo7j7k8n4jbnHgqzra/CmxnWH5Z9Qsa9/m2sNKSTwZZj4D9AnNOMZVfRFN2Q3xK6YS2scM5QmK6VNhNe30rg859e7ovsnlIn73MOtmngRJkmJXKCgOmiCFm0JQJSgpZqyBgdpVXfOa9Jdw6OxuU+18rbXijmd/hoQFWXmd/i3SQVPsgqdivfqffuufq6Vqi/fX+/YSEMdNL7CUko6xc8TVjvKM78/T2nrv/f9nhmWLWpYUCxSxEQQjGuMOT5DDtbFWD6NqzcTCWKPBDMRIQsXCOCWXHeMbi9/syN59TViDRNIQeYSsoYsltdctJQuRSCUl3dtZkO9t9bySbvfsfiBgE3FEmDFFLqcuR5wBvek5A7BNQQljzgCjsFARFatnL41Ct7a3vr0onFlYS+d0uhTrM2smBkZOESzARN1QGB7m1r8BA4mROaq3sQ02Bots2IhcET2iFNpExcAKUMy70zvUq7LiPE8vvPS8/t6/IVjnqXjV4+nJXol6L1/VexUv43k8nsl+0Y/Rw4YZXo2xtVfbLGxtTbi4hwUE3SAJnKJooL3eY1JWUzW22UumWAXxTTcjHq8ntLqHJwttoETV2PP23e3sBVABG0EkU1Fh4xPhvtMRNlYDvh3YTmevKB/qUunTyQ4DSLpnDDlJ7b916jISGB6Wlv9nziy4IyR5jodJ3/SMrHA7TUgp4YfAqPj/cpmGePVwybHmuvN+8CkJLJDaTbGs++U5LcZXFUYTUpk0A+6870BuDiA8Pdv8NwvJKiHxlmlzjdhhOkG44bdXkXISEGFOoSa3A6XpERw5AiEvP3DNxEcPpJfRW6M+OCcCNdHvy5Z5EAghAZ4fYwtZ4yt0hRxTVtVVuW6janz1z4m8rHOve0Gp4RRwCm0BpU6V6aSUcgIkS9mDlSaX8O88i5PDLBSsDvuoBTCAwmQWIPtKIRNUoj9BnGncW/uxXO8hbxMgw0DEiOiKfde2h1tbAMEjeQwc6qz/kWwHpBk7eR8Aiw6wBRIE9jaLye7lgDeOGvteF991iBR4UP0gCAH4Nze0gjt8KI80tOSzRqgJvRsy2UIpzAt/X6rWtT8akBskNUNIDpQ2ibOjXXqjtfFKOU1I6bgpfbz+H92/PxpoAKQEoEkRIhQIUoEQLZmkNB40Ag2CsIoi5V1FT8yarJnaZbBUIuVASk6yJ8qTgseTQzjNccPhsqfjHkNIt+sejnu9pnS9LQ+Py2kBYdXxQj7sjjVcXXEkHduYE1aXIJo2u+OyFqGy7uM+3lHa0oNRnAOJl6UaLeH5/53aOdFs177o3PaiwqKB4ZAJJ5wNSLNATnDify0UPwR/7jsZE+kvyS0E1gS+eUsqXAkEKmtqWok0Av99y/jZ6a4P7M4S6hK7DkahZFb600PsR+wmzQxpd8mOg/sWsnAhCY1wKI1DGIvV73U2CXShcBqHx4mfm0aXpr7du7QuES4SYRVGA//A8ir/3f5GrHeimG6QxmxkXYhcMlbsojPVshU5OwCPpACOdQZFZ/GDPlQuSjnS3Zau3VTSavYk3Go+KFwQ/aBDzNXefSNn+auHK1dVrhtb3/SV2pGVF0BKRa0AvncoEJ5nZ7/kf5LbSWmlSkayUSMkZgG0U24eqmWvNM2TrkrXkpwYv3aAXLU77XUa54GfWYTvHHOCfzcKct7Prtmrh4iEVoIEa6fH6bfh9317qtjOfnpm3ntNCBeRIEGkEJHCLURCEPf3h/+upFTncFnW6kOUGGusMXKIKO37njKHzZwgYG7kf08X4r9SyiKyBAlBwrAEf2mL5/VlTakJQWqxw6YUPbaA3nfN10H/2+SJ+IuhWGQw+kL/x4WyYUyzN9GkI9fe35i9oYKAghMUBARi7ID/riLtLvsvCblEDrHGKG20Vkr52lyuDx5+qfo+ZCppT62ILTRszYV31+HoB/U/kAJC6AEAAPwGiMYgNsg66xEbpEAOOYRITQc0WlOYDTwH2sU60OE2go60E3SiXTAnuRV0nQ2Qm20G3W4X6H7HQE86DvOU86CXbYWZ5hToC6chX0oGzXUZ8r1M0MJ4AXOlCLD62YK1SgTWLTFU99Rgf2UGG1glrISsYIPaBra+WlgbqgfbVDOsbbWB7awLal87YBmtwvrUGtjnNnTKk74efkCmZVpgTMd6grBeB8uDxZxwEDb+4EDY9BPJk82oMyC8bZ3lwdtVOAi3VgQPPr4egvAJ9YQHn1hPQfikiuXB5+YkoDAIEw/hHW0QUSf6IIDAAMAIACYAMAECiBNBQGD0+rVat99+DQIAGuiPXwHaUnCPT4otPZ/ZDp+C3fuEObvv/Sp2sYIXAIDKwQDAQAKX0x0XEAhQLhnOncmgGfiz0wbK3/jX0QRovxI5mugPpVKgEg0VdW/VN4rtopuPCXCAiEij04ZB9OJy0IIO9GAAAAHktRAw4OQyIoRzH9yDJhQZYxT8b1+OU78+86t19iY09/nMy3knn2RiNu78lClhzbDgbzUmHC/wH3OpiBAtTjy4VBmy5SqAgIKGVQKPoBwZDENi8CQqg8XmCz29/UQSuVKt1RvNVjsQDIUj0Vg8iUJjcXgCkVRhMNuc7p7eQDAUgcLgCCQKjcHi8AQiiUyp0RnMVodbDFSgyFFBV9Sjm3DFlVRaWeVUUEllVVVTXU211FFPe9sdtslOD9yLl5rHTpI6ax115660cqESLcmgosUDFCDQuFYCwQO8AGDZDJN6Np9Z3/kr9tDTo5TkMC5+gMn7/By/n7Q+yT5vLt6G5xRkCighxN0TsAb86oye8+ubRF6/HfohiPn92UMV2YXftR/O2cAY4ej5ObBbl95gBD6JreOKr/Br/c6fgLTUCt2hMiVs8EUqpRI4axTB+DP6P30izg+6hs3fSQ4Ui/UfKbnd9psgnslBHnaN6YKmj97SBoy444EXJsz44EcAQZSnIpUIJsTsLNJZlLMG3lOjjf0lFEeMzNY4sznb6Gyzj7zVGWddcNElLpNGurGrxq4bu2XsjngGsWd6RXnBJ76Rz3d+8JNflu0u/1uX1Npjr326zRRjltkWetNqZ52X5Irr0mW45Y67HsmWwwVJRIJkUsiUZKqphU49jTTTSjud9NLPIsucEyWvI3fYcsqrMHzFlVe1LWfL1WZ3PF9v99fnTzAUjsQSqUw2ly8U641ma3Ru175Dx07bh4CkTIUqdP+AmocRqWEGMUxQ83QzB40n2LRwXsrASGRksapMQ6mt1jcYm81sLL3hftZoLPoPAUvG/A1Pfi40mPkYMmLMjC07ZzhzgS3veRsffvwFjDvDkyA6FM+98BJOpFeiRHfSnWTpylSoVIUdnK0AAHHhBgYBxUNsyI5YkTQqGqO19lB7d856z30P/CdIsBCh/fS+X/A2Ds9ix5OjM9+E3Cl0hj3h8Vyl2tYUo21W12GXv28mvb+tTz7swVMTzYgpM+YsWERGqZVZ35oNdJu27RZzVncQf589PKrYK8X2SkOmZGf1RVKmQjXQH0A8m61IzC+TvN6mPAw9GugYeTDxEaC8SkI0mr8NiZ9vRHyWIzm0SA+y5Epp5qJMlVqo7xQ3pOJzTdU6y2u/7Lybtrdtnzjcw4X8WePXG5GYjUjNdhCjkEOJClSg9zDybQj8fCO8Q4/SEKM8qFIL9Z3ihtDy3GzdGfraa2+I24/Dkxx27NjGxMTAwLhiqPIGOoiwWeOZlkYWHY0lChRzhJoBAuHB7yThgOdaUGP1JBkDAwMDQ/4hQHjwO0n4EAwMjL8Z1PIyHl7FXe95HR/48RcgSKjnXngJJ9IrUaIlS1emQqWq9TrGuNXVQoYUniGjVfdWEzR1GjRpseyn536BhHUuxlU6qxtENGLOgsWgrKio97yLDz/+AgQJ9dwLL+FEeiVKtGTpylSojKosNwikp15EQq7UIKIRcxYsXlGa8YbieCqJu9KQJVdKmFSmSi3UF6sVz9U+OnFfe7n3icMV/jYRJMnkzB5c/mcBCpRo0KHHUzqTXl169F1l2/g6yl6sh6D1HT+70cbjwe0pcfTmK4wrXq7PTlUHNWjqNGjSYhm5i7XN7jowHcTffGUhKVOhGuhfwLoMFMG3meTnyOICP61pD53OoYWTBQDiAgbFQyxSclNmguwVO4XZb85zdb5Waqhg2a0ZYbPKoIzblGlFoN3wJ57Z3EiMRzG2IggxH+qAHqYNQ72o41NwQxm/4yBMaqYuNZkeVOHzscpTXZt59Kq+G94Z3M24uORL4mytQHqkRQa28TdwhQ0dvRUoIyqrjEjMQJWnvdg5f/jCXRreSl7pTol1ELEnY9WHgGGdfAFhMxDzaY39HMZ9NnsycmN2XrReT938zPR5fuHTUkh4stiqHZJDJjsFw9lLSEZQlB761xSoDR103RUOaL7iVlspTxA/TXTnBlWyy4TccsVsdeNrMUWS9G39NdcjNvRa5okx0fb2AED97Qfd9OVp1bWXaLttvB3W2836l1BPcwXkb7u8rbIkHx1tP62Nmhfy0vdaN31E7dkzqqettOxLt347po2gSlpl6JckOffUYnZDRe7EgjTZs4XD4MjOsBVcN1LupbamuuialCF7m7/iZIK/5SvcLPmbew41ZaG/7JNmwbTeZr7Z5VK7BB0R7gBus6umm4fmfkAtqDtJfeeyWXP3PlpumrXWAGDEOGUm25GKQKxMNsy2KtLtNpewQSGtMmsjqYwSldZlDYJoqNJScwUAADUk3bv6BV3FqcTpGtXTpNDq0bWOr6TqGzisi5uunxG53G2u6KLsXV97Pl0ATR4ad7vxwqoxXdrTmXsPTMgjrj09ltfVGxbMdv52ks/Y/PLuGsOj3Y5Pz+pHl3wPeXG6xdLgo/elu0LICKmdDeftw7nb4HuiSsi+56Ew2FeSLskFV4D0xfTFijH+Dp+P1Z0Ycdnq6ZvSaG3UqlRR7pjM3F9dz6l3X/G/r1b3qtwvqCd+Oqa6DMVu9odQdSFq/V2dSgL1Wtys7qobT1pSZvViK+h51WLHuq7MfcljXe50/aryvbGBhhpprJm20mQqVKRchSbNVmrRat1KiBdsgBxfEfFkyUdxPmaLWHbRWJfxbGa5lp+/Hbl9dazO1b0eYkPORlwf3fjk1n1+Yz3Oer17/7bu6CKtjNajrtW1UWDj8WpKo+zqu8auuWMgnkM/r3wXjAEXhIYBLULXDQgjA+4IDwa8ECYGzAgfBvwQAQwEIcozUBFRiYFgRAgDVQVQjQc1eFCLB3V4EM6DCEgkPfUhUfREQxrQ0xDRiIHGBM0IWhK0IWhP0ImgK0EPghiCvwgGQOLoWUTDEhqWcWUFf1ZyZRV/VjOzRhBrmbEJYgMzGwWxiZnNgtjCzFZBnIGcpecC5CI9lyCX6UmDpNNzBXKVnmuQ6/TchNyi5zbkDj2PIRn0POHNJ8g3OvKV4zsdP5TjJx2/lKOAhmIaHDSo910xE0dOQYUrutKjnpvCPIVPbwo/JQtfpQNZZckpNxUYs3e8aeNNG2/aeNPGP63Ve+GmViYddeip9zTQGMkGmmkhTRuZuijSS/mM4SD3+cbkrJj+6gj0uUMoLlSWZAvnMgrFCwX3UsH9WHA/H3z6f8N9bU2/3OXw6OmMC1iCBJkUpsSmtxVyAUVgqoVPqCxqacKEubXSGkPi4LVtvHxZbrlmFzvk/oNHT2EKB12zwZsDai6k5kG0CNhisJbCKzx0rYXPKkbA+gx57QFuR79ifkP+QJbRWoFZhfk/5i/UGpprceupbyJugbfS3Ybf3pWO8Dqhs5vyHvLf6L3gPvR+8AD2IHSohJjPcCEjxU2COgWcRp0BkoFU+Cp8zwmZjr9fctAhh12e9xWDowAEWfmp+KpBUmWhdAb5XQ2mnHY4EidkIwBCAOTYJiRNiVCEIhShCEUowhkdLk2jT3ppWixHRJumg+jS9BB9mgFiDlmIAnFTbuOO3MU9uY8Hkmy9Wr+olwY0oVla0CptaJcOdEoXut+lx4eiet3LGjIMYxRjMgFt6EggC/VFslhfIkv1ZbJcXymr9DVEq2Ugxpvc8mZjlZyTVXUeVuHtEAFETcga9kJIDH4RKBgC44IuDITRopbhMAY0MCjGXRGGxuWlKH9APr31lxTlTPLe5zdCBOVYnrzfiiriK/NdSSQmnCtYlXX4TBVRDKIrVDT/VEomk8nkYwjjY1Av0DENQoV8fqKLLcLfatDDus7tqLce6TT+XDFeGIZh4TEKMFHAkxoQLY5j8QlJg2558eHFZ9enSeboa6xG/75trok/h+ZENEGFf48LKrlQmlhgk65sk+vZptR7UzJXjBS5+WowFN5yCtGKwlhWo/fMNV6rlAb1YhgWWucojKux0dO91PXcm4FEJk3Z7US0E8VChKPw9apfEmi9Bq43oPUWuN6BVhZwZYNWDvjKBa33B2LeRw7heZ+AWF8Wkenbovu+Nv1c2/5fu1UgZ+GqrBD4I79z++xSuwzCOcBWYecv5UhwAH9MLiMIgaUSYPjvk0guMN68IwBDiyf+jlD/9OH4Cf6b15z/qbP6QIK/2f+y1u2O7Hhz4Z+KBHL8jP2/a90fSuyz4i7lEv/gvkX8Hl2RmbEGETSmtc5MMf2bDvs/l3n85kTP73H8vv3fJ3pt/nvOAMx9Q6g/l/jrM5ON8Vz93YLoI/D3ry5M0DdccNgfClIf1X8Wo9T8eYgWf8j+7jgvNNqnf4mSSdS7Bxm0s96AajQmThQJRoiVZDyLZMskWcFm7l9cNtgSqc7Z4oL/U+KPxmQRtVB5uDnNmsQyx2neJIUFJSKCosaaU8w0l1ifBdUeaDv0htOWaOBWqzX2xFOhiSshzabFjg6+Y7/OftxHwvqZU3p63zlv+NWzrK9fu6LfoCsxoMSbJd5yemcgbhwalBQcVbgFDR9lQR8/EEt8MorPwnXKF8lTOjSsZnC0uNqcOfObLV3t66e2PVJCJbTBwjcKGyIqRnWfFKHBbJi+TvBtGwQAwQA6DlYHAOoDUnYrfNOVAsDzneuo/5V/9Op94awbQbrzYM7jUBWmTrmVIHDANVHTYQkfraSgy1Je0cDcU7KyiSOZTPIPdnu7QYI68Y/u3GdHNpWrRohbVi0ik8w4K0zD1lKGO6dRSmkFo/egLj1aPVOgDL2J9mgQHv83iIK0GuWdqPgBomlHRXL+oCiuehfuovmRCkqG450Sd7AjsT1USpzlAqON18MwT13qttuUZtnmVkuscrnRBvElnecOuGOP5sB1A3zKyhXY7PWaO9zrZx4wwenxT6c3uph+uFKT7Wa3L3Sl6xzwltYEYZ4RAlrJNR6sXlW5N4vocWR3td71WvwupZerNGTUs15KTwa9asbxCuU9lwA80Ca1lQCN+3FV50amb2QZ5X2mEj0AwFnhJ8kjlnkLPLXhHZDy6WesQOPzV5xzYqJDI4Gk9eeN5hJdtP9RqFFrbLx0ZtDwkOSA4M5wb5hYtAILIXmkxbBQYCFAlvLQysiEK9uCohvRYDpAC+UcrRrA4J7j1KSJBhxxJwGXUpjyOMH0Yg6aTlzlEpqeGz65Qn1qG45f+uexRStXYXNy4vS2Wox5JdOZ5saQWP2obH2mTPaUB2NSIaNnWcBY1W6jUVuMrKR3PhAykug7PHIZ8pGhVeSs5lKC/rgtvsUHXLagdTa+bUd766nWVRxlndA1rtYcMMKkv42yNkMYAX+sg95s7fkOgoZFq9WovvJz1Nz2uBrUX+AJeQFhKe3gU/XeaeE7AEGtgqIrwPn2Zj8gtxBmfvJx+FjH277bPuKAvytXOlGAfdoy2gELNCitDYIgdoLJq7CebRkE6r7ekG6SJFo9eW9IUkMN4fxpkCG/ylwrQ+f9yh28P5QEhvJqmaELO922+1KN9lxrMrjdieofy3jAz7XVoDP5rbd6O1PQgdJWC53olMqRqlDWD0yDNaUxkB7dxB6qdqjVps7caWbugxbrZLMtWMF55EXyivW/wl+wQHoxsL0S7W2hARdqsHUO3550PHA9Q9EFzf0RS/JIDcZwGpl5lxOrHrepGX41KnHb2z681G0d9vZzVErmW0Laes2LObC21sXCCH2Q5Q734Bmo4Vkk9wXFJCuuYt3YdatQ/bmgIz9i24xVNKoccjfMgYoVbFgrrixYclvPk2lpNZqe3DJDMz2YqdGJ6qp/Nh8XwICPdSs+Kg+c0RZQAP4a0WbGDkd1yOoowSKeCBSsn98Dr5KWimppEdpYkNbDLPavtoJDgIZCQ6F60qov94J3VfdlalNpg90hlHuhGJReEOmANVHb4nRRLY4DrXVoYAFrQzZbb3Ydbxgti6khdeyDQDRODhqMlyPVqqVQLEBFpNIQTvAzx8uqq1hvjK8Za3oU0IL2U3BH4t8S8z6ANAF14F9v933ML/lC8DfN9Bp0mADAf6igShn0GnNUNhPUkCBAC+6IRiLSokrm7ZJ5u2TWlsxTsqqPCgU4zAcEvLBtTO+SEsx0D2kGso0esyXOxuQrUu41xgqChTdsIxLQ+bPqsgwrrSxae1xHo/H8hBmOovPp+VM9Ecaya+3oBCua9iAghDmtupyKOOfOfVapozM0wzM+EzM5U7Myg0NMkNuw4nDyDxp5ivraWVMttbmKhILmfYNGjFu344s/coiglSuDHqjn/u7dt2f6pn9GZ2xWpz94iRVGjWlOl253dZk2bwlVo4sIbXGbBTX7hdiBllyTxjs2PqiuIG4tTceMzK1Zm4EZmuEUyqq7HlgnDBtzIQoNblvaMLaqUatV2xrybqnSkekVGVYbCK22Yi4kW0NSHHKTn9tAR/lEYRRW3Qz6uaV2XmADb2uArLxvhwuaYYvdErSO1AiB44nZRU6P3jqdNCIbXY8MI3taKwEepOfsjkt2XMnMKxMzwgppE0QCl2aj0GE7C5RxeCzYKWBFvmCtCtC6QEVEBbQhIGHc6lU0kLNSl7G8AavWMVBqOAIRalzfXKXKFu9biX9KqMNiITQkjY3R3ukTM8wMztAQZzhBQ6FZeiHsHoka02BoYCr0fsWkzwFEzcsEAQUadMgwqBeeXo8jGDlNEfoqM7FSSyvdG+YO0l9Xz0KpgRjZhIz6fjlhkyMMSbJrRdOt4syEnIW6Gu7OjTwyq35mUthQvYImqX2xBLlgeikBiLwMoyGrlFf3XUxenVgc02LqIAVuJeuo0ewheHuDB1p3Moc2U2VHszWYO3r8yZ7qaU1MIozwPmnC7ABcaytSB/0Gmc0EqWsHnZiZoc7KqU2fZucwUvqofszy4uYH1FkwbgFA9AriDj9mq62eU6j03GefGiKcFF8iP5V25jy0itD6sw70aAOBvAB+MA61hAH0ogryXDaYCo2XrxXkzugZZvgdZ+mk8uROBRnh0zqDMzuboMUvsVLlG9s49xoVPN9m08MaaWdHu3vBB60u6xd3ybnc+GVe/pUefA3FWzTT6K71sOsdQeyGb/LmB8QiYM1XDUCph7bcBC7X0G35cxtL9z31CKvdX2Zgd14ZMkmozVCLkM0kNGNn6nEvwxG+ARGJFDE0RyFq0XmqFCdcoprEAGcs5yoIXMH+zL+TOMcz/glNVBKSau9w+VzVLp2pCRI0/P4uQC90fk9/RjOdxWqnZjfHu5X7LW8zeIo2L//hlm3+DAXwCAV0sMCVO0743vGrMxoZ81FCAz1MsMIe1y3hTSDhHcVECaSrECOX4hajshbCcs85OAeqMThqe9SfXeFfTjHIOLMss8k+p3wlj0dpJTEBQaJWRBSAdq0iiVizV7fmta97gxvfbDWPkO1LJYNs8iikhHKqqKWBZtroqLu+BgsZZ7KZ5lsqbIOtIiNb2euwk8676rnbHmpntz5boKPkyCU3ejXh9SxZBMa1mFRHTJUc5asI+EyBSrXq1GiyRcHBnetZ/4Y2qglNfSqz+782VI5qKjuLFEWdqL/zaKe72PXuWiTU+/Y3cWJ3fANHEuUBo+iVdGMZV7LAxKY0GR+fxvRmMqvZz3XeC1z4YkbgTk1f7opXqVUSSgP9Nvg5H4KsGrjH0Vl6cdgVFRUU6+iR79tHNHwyQB9xJEUfj1N+5dAJQ44JS4TKfsuC7G+75ZWHv/D+vFd6egSdfX5hL7Jv9Lj/uFzW5RGSPl7+Ni86q1dhFSmXUI+/pJR17NxXajX0YdYlZl1y/gCzz1+od2Pcj5yVL106hOUOR/qla+fCp32a69o2whnyr8qxhg2bPab68LSNOa/cnBNDZ5IsOc4l0Yez11p6eQxjLilIzq/2KZecKPcI9ZuHRKnF0BSLRqBoOkyj/w6BRxYOP2jeoJh9mPmmA3kt/VDmppBtUVGVyQbk+4MC6DL87vEsensD4Tn//6/w7EyfTbiuQ2PV1Crq9kGPdZ+1mvP+UuKwFr0H+vBKPXdNHcH+byL/OulrMfnKWAeS895ujTrG2qml+ppj/TmCYtV5yDefiWHagHzwETvW5tYqVo/9wyir8vSMxh5inBowbw51mZ1bDt7zKhkMDDz8dRw8PG63ARjOEeL68bA9yjDUlOVdxzBqM6LUmNOtblpx3USE50aRqCOKgNGn6kiptWYeMnJne14CoO/FfA8ebChhCByUQq/5OT/lmsyQYZA5j0Y0uF89oEsZ8D7avcnREV07NNTiWvritnYDbH04vpR1+ngzyI1tyfuJcy3nYvgfWn6ekYf2+66Rp0nsTd6fqnGVJ9186dK6o8yax3MeL89FqdVNLM/9hm94p0l+e4Bh5nBrYNEvjvp/reVK2NZ1d5UjzYuiK4d4Ti/La3hGt62/3xhAqPaNfuXRAelWso9O6tRyEaWf362TzxWoLEo9RUk7f3hx7d+uhhLfi51nHUMNVsHxuNtu5Sn+O3TDH3Un282Ztwxbl8Kmw6StQ+fj9ZUP560xlLbVMpvKc+pTS0+hLU10UBzbSvGmhSyINROXetK+84C3ufaizhtXZ6vnzY2OkXXjL45cOlja3cItSW962q6ZQZGwMTkr0BL91Zh0EPI/zuPfAfq7xuE9axq5V1HQlNcGnusE04J5Ra5MfJL+/jrrHQpw97Fan5mNuNNBQ4RnXomXCu+1Ap99V6FGkw69iMbNWrKKYS/+NVD2Cu4akz/fsIgr3XVsHHCufvXq1UMMOl9IOTWE1gd6Hw6hZ4BOh0qbc0DH07m3OFunqSPgmYaJKLRzdiew6vlA4NHC/7Turc7smi0VeZMkBVjs8WVTVYWFFt+ewlLj1D7FJMsXhIT25jicBD614dVZ9pNXxODLXuuBSLcYcpqBcHd/4fJVetTxxPVB7t5NnDhxfpC9dzX0qZxWzma/CNcn9v1xrbYo0bbZa7+jvvAp/NeASut/y7O4TV2P8evB7ZAkVYYsu1hwtlrrbqC8ikx9hD5Zbay25jrqa/jT10SzLdYbsfFmW2o1RnutbJUEIpngz08ylZCEKgwPelDYwhMhpCIRuahEKwYxi00c4x7fBAdKXJKTmfyUBg68xTSkNZizGc7kEAP1JiYdzHxDq+PbzmHOc5vnFMQBWcI/3jxCTXJZekQSvpJiB4LGTZgQxzmVDxGkUEANHYywAMQZT/wJJYoEUsmmkHJqalODOoKAgtb9QXTSzyjTLLLOLsdccg9OEU45MnJ1XC/O3xoF5imFdLLIpQBITJCRqvIcqKSGeppoxWpl2o9TV70NNNwYCaaba7GV1rG9ZtvtdtBxZz8VMBO0v+enXvvoV0sKlVxwlZKUqgxlK0+FKlG5B6nMqFWDmtWmjsgd+YaDC009l/jORU1uZvNbWrgNbS3W3g53svNd7XYPe97bPregjhERJaqNbDRjGsf4JjKpKUxtOjOaxUBzEnPYD+4j3AQzwUtsbLEvpiVEA9kt5KIUQh+QB4NqpsHY+PT6I4eR6mP4WAxAWhn6G2HjekyP4oPDUfgKd6tGGZt/0UAMdmFuwC2I3fyrotbNv3aEzfWZA/lara5Hm/sXQcgfiNuCyIWxugDnhpw8r0+kJx+ceNEOROd8ygWfrx43GnJ880d3Qz+Vnso1CPS7XB3u6xIIIjKCkHes5WYjCecH3ThrtiPYh9x9ijsHh95bYJ9zxymAHnBTGA9lh93rZZVuf1lAkOa5egUHb/IuHHWRNsi1mLAw5kUjEt0C9tb9Nk5efCXM3zomt7V/2ARK/VzP7wWwW2sv9ETA8erwvNr1/mVM7l06V+4Frt8Vv3GPhf9euvDjE7Rv+BaB0T75n4bKqXrt+nqCaPwFkHZrd837luhkPe8C4Db29L1Ubk6uxZVd+rWWLiEFOeWjLD286CFLV/f+RZ+3qv2or/r60CeoD/imyL/TCYpz0//b2dBoi/37ml8jbNheTeDKi7gGhfrfAukdk/cO6+vsSrs7UlYN6aoyu4q0b4TXb2Cpt9xY9nN7K1ShxFEIETulBs7Lp+Ryali6VzPzlLxdzS3DOrsAAon3rAzHI+/uhTdWbhIrta5g2WafWdeTy47+TSq9dCO0fIlu8fxj4Tnmqm6vQmX1bPNYa3/Ka3e8NpqSYhd7Pf7p1pz99ZJB/J7ktDvyBGecAgit7oZPV97twpqxq3Bpf3f3fRXbxvr5+JXcdLsPUFob98rCo7EXB7tdXarSWVWMJdeMjWC3jsVh4q01xgCUDex13bHeRyWi2m55TdOxfj54z/5tErRrvDOuRat0Z09BNO9neq8hnfsQLTjdvJeJm4d9bpOR2P3I7ElW1oQHeFh2CMyGS4d02go6A1Ryo9cfKPrI1ED619T5H8zBkL0NR+dH+NV12DMNY9vEyNavvBBtgELQULD4qxer3caNLT0IQmrUJMoqEOs7Vk6LaA/2OdDwXq80PEZox9B1cp/bfFmffdZv+Fl3OqDzjPCKJ7sqXfWIVbyVnIDc1ikCApHKxhHGEufcwN5NdOy6z+NGprDN+UJtffS9SQ/iMPQObAKQmJnvWIk6Bgrf/KFkeb2RcD+NVFZWImZO328/lRhrrJAxnU7UYT119S19v17t7/ngnt6ODW9NsQv148s61OWs1YOoOAftGmLUOCyI1r9auwq31dF7fxB9xUHfOPfdR7EL33v+bv9dLLv7QgPM1CztUbSta/ndYOMHHy0OjhtHxbI0r16JHLDllT97xgLwR8IBnfEnJJmd/JwlUSt1/5/GyEsY9Bez9y33HSW1TkpUlO1U+H3CnEsriSuzcB49O8UrUMN8u6h1z8dzd8O8XtPbjHZsJAzS2+eW8Y8Kp/83nv2+o+X6s/PRHkz92ei28/sTsUgRH3z88rfnffETL//fp+j4C8z/3SohXdzzhXuPvnv7G1buhL2//ddxMv8wg5UonTye+9Pef2C0pOnpf+Dc85/OZm6wCChwLJnJ9xYr9VY3Ek9lC+Vas9MbitbYEArow/14xdztZgWevS3Sj3dqNpNNadkqJwejXzcfN08kr5V7ASpUJuLeQi+1dNO9POBJt/DQPC/wOYMBr2c5ejmJ8BzSLEq0uPZbqyuoZqStX75aDcPPzKDsge8K81u97k3BZGJkZB5+O4o0/ddu/P9FjSunWkHveIG7svPyehqp2FVcJC7a5wCq+sa86Q4QHiEWHD70zsUTk/KV+VCv+9IAihuYbybgCnHjYnlYq86+SlLqIOEkk4jsQCNIw4DOnisDEA3vz1lucp9VuHS6HCuCOs/eFen3y6mC8LwfOJGletJDUmTK2YOL/pSyeHxYSoclH1y5ekCcQrsj02lniP3qFT+OqJYN9jfiheGvoIo05h6qqksy/hiS3rz4T8oEeffjlgN8/mJ6/AhiwfBOVf1L8R52aCEBJzFUjBYTedpvFRKQnF/U+BHEURrAvn9lUAhztkcTyllqI6zzO0UywSdzh1XfKlUxzI9FPU5A4AvUEcU7Cw9vxBpvPK7PhKHirUBMN0cU3pmMRLHE/RsRRRKdOBGbYl1MYluMLgVq00dyFGcja+Yc6NS2vAfu3fs/M7DvaslUzLo5Nbvn16UxdFxTC16b6zDdxzcs74v9vyLCHrWRX+3Ut9YfyO9MOOrVqGvsbHxAoo6spdbIxkw9o/3/VbQsBAVIqtCdYdyUGXMWLFmxZsOWXQeOnbl0496TVx/+ARjFtSm1/5zGt9/Z3WSxOUAQGAKFwRHJVDqbyxeKZUqjxe7y8PIBQWBINBZPJFPpTDaXLxRL5Sqt3mixOSWLZQIwFOiCWjSgu6JKKKWMCOVVFKmKKNFqiFFbXfU9bYdjttoj2YP4qVW8pGmrrrOe+vnK/5vYJrWr7brzflMBc2lhJoULQIO49p5Oh3J8avCNDEq4vMz2n0L6+dDVIQWQnEG7QZCZM0hMcy0Gz0R6hlkk3DZs1lP3pNqOxd60xHKrv3MNO4JGXXPO740ef9trn/0OOOiwI446JslxJ51yxlnnxs6A0s8x0VkyPROdZuJHzi4ZySTTzDLvVNgUKXVW62uosaaas+XIWVe9DVRWxS6wS+8yE2pvrdwuvyvMGjmWFoz3bdmG44q+2/w1b3wpRwUqU4WmWmitnY666K6XPv6xy14pjrE7rYhSnHKjhBrUoVGYYiyyR5GJ78yMu/v2+E/jFHSvWSaAqO5b0Ou5MGpQLUPsie8nVTXCrvwFyDbkSUbZ3B7wDvUARhzPrtUoJyD6LqOvUepCOhnC4Fnrq23dRlphJjODaX6BQU94MTrCve6wo2scAoC+xFTAfVgB83EFtDIPAkIIoytAT1aAXq4AG1gBtt4JTucAYD0AC4LyO9x+iHok2e4Au0vcwiEEjdoos8p2F9wLQDclzzBZxWkkYncrZDYIt0ScZBmqydGONppsKVoL/R9j6KKQwFQGCZbFHOcWCpQwwZcIYAcSejzxJYhgwnCBjF6/ISfiBXlyrUFeJhhqYCOQ8ANzZMhok69dZU/q+tu4BntaWGnGAD206TUcj8WWR/sYSIbELO2YBaxvrs7uVkoRP5pvzNpcmVcqlWdXT2b7VlQ9i3/LSeYjMsYD3Ceh1CJiWYeVtuNCqSZ3XJPDEx4zcX78e7dmo5a9HukgW0uN/vjh7NSHA0N5Mnu5SXVfTek0OTTUG7oX7k+UGrZQLKr10msLHz3DOjv8wAe2Jk2cpWdmb30zFWqlZ501lHTBaJW1Z3P5njvcWTP/oBsBa6heSxXJYpejIA1txO762ziOvReC1LOzn41dRtjQUp8XDDKkrfkqXo2HODXa/70yAeQAPyeaeX5NyHP0ThWklsH/GrZ/WiTC0ZSD6qkTuz9pNXNQ+ALykozmMK/CaadDfW7aRceNDy6a6e5pxdn0xrvM/VmBbLDLj5xfbwPJlcKadzl1jd2Tg11M7zn8yP31HkbPHqnn9M0Fjt8RNCZREqtlVvfd/2fc4D5PeE4W3ygQ2tnVjSip+Y2b91duu8i38klnXZbkZE+MsoPMAdhG2pmErT77LwHIV+9ZA2ugVlQGQnw0ZZVcpYQ3z20/AvhLbExnMr1x6zW1NOV78SX0rodpc9l3kNfz1f3FDa5HvtWeMV2wtpVDYWgxEYQ9WmezSeaW1Ku2bh+AYcNHmQi7RWJZgzr3NBCtC8RKsM+fCVCbBLHTV7ujQbQlz72a4iEbt6+9cDOam1LAuJBAQn4+8wHsBIoo51xvwLpcQPAcC3ckwadXt6vzbbPXfi86Qa3jp6tmLxJR1xBNPjtCvq+pOTbb5beEs42TqbodAaIRn0q6y6Yzd1ydTL1rXAG8YiUqVGnSolO/IaMH5GF04Pccd3T6bcAwkilz04SMYg3dth9+LxCBQdxgbl6QnPxCJBdZLAxccGWlll6m0nIqCAWJWEmESNSoMTDjJ8XHwk6VjpGembUKlWqrqiZXbcRkuWus9SC9BxjW7ZyuIYZbOzCDQxxlgGPyfc7tcYZtzMiMBuLm4RYYbDgrEcWUUGJJJZdSWhlllV1+yDDDDrjhRqgtO16SZMvpV6ZNnyFjpsxVZsladc5axiDyWxrd9oeFbV7dwfAvj4NGjFvQrc+QURNmLEwHshUbNu356a+A9eOGcvODtAqTWXTxissLEVoRcvjKo9Cix4qbSCYhbhrNNdXZ7gh10Vg4nA5DMZkHL3pNc4LwaYP/Qrkh3HwgTKFSiioOttwKK4JCCldZZBq0mHESSCHASa2u2trbVdtBIjs0PcbkZgglC+XSfqAWS9W1NNnBh0ci4OgxU4EwFxGmS7bsWRz6cN5ddILYNteZWH6yeTaQxdwNxZWGCiWc1i7yhU/O5sRZ//wikkjv0hY+aeNeOvkb8Y9IgUJxytrNZEY+xsbHmfgEB5/cxqeL9ZkFLYuTaFpT7mgpmQnnzOSTTX96q4FnV6Yn58Q15qijLhlyNXFa0KBNu269ywA+CUA8uzyLOSWqtqba65QiU51mW9VpRdClZ2nAfAAJF2Q8qcUQtOX9c+Ln4CzA30LGEuofkW07vvq7jkVyNNa5d9UbgjE8oLEmmYNYcUzNrrP0vYNl9ExHMuqf9jq9l0l4WMVIyGjoBOaUyTvLBgwaNmLMuLvadenWq8+gISNGgVdn3GmBkZ2tuLZhvCx12oWf/gQh30nRVEog6vp4FffaWVUOSb/ySFFixPIptdnVTlxJy3BEZFR0LGqvxQ033uQBr/45J1as2UC36a/fy7ahG76R9faJ5u7GbJJIYeaAKTIKvMk3cYvWmnVmyoSWiO5ocEL65ZsLhp5RJavjg7vPd7ygeJ/1aKjxRkwx7aS7S/fVDKJADAiBAojEdHhiLUU0kwbKlAKl9+5ybdPdvezS5WjksE390oMFTpaNFt2p+593vriTH3YFTVg3d5PboDk4CctO0nL+MC1r6y3YOIzrlxDyBGVi/08xnvmJU0jz18WP3K82XWi4te/k2ZPZs9nz2ctZZBflAK+LQYsSFh+4bq0HBOFKb1ZFkF0xOZX8xAe3mLfHY3vBaTh7ZdEWKyW4mr+X5/h3f5iwd+LWtq1c1w630h3XHd1YFy8G08LWki5WDqjKxatsVeSBv8xd+aukCtetXHcfEgULt7CL4RouXCWrjNWYhvWXDBdIXqP9EKOtdtprv8P+dRT7otjHwjqYorfZdrsxO+hvrI5zaJXNOfEn8SSf9JN2Mg/+5J3c8/q8BQETX6ocPTVpOekU8OK7dwMogKibfAAD390ye6qKk+HPPw1w4WwKC/pxRLAbQD1+KvzfVQDFFjjlzZ5SpvDoDnQFwQsRYsxzckwuLzk72QlueMMUBXVwU9nTQtrKXB8XYW2hSn7baF/aDbt7/95ze5chY8yFGdjw8Qqp1NKzd/KisxRqg9nqgCIIJCqdKRBrdBanp98Rzt+pFK7CUV1emi4yYsWaHXuOnAnjJUV8p5w6GgMcFVUYw1jGTy4ZpqVNu868623AoHdAwhsLVNptXVr31/OVvT6s4lW2ylfLml0Li7zWFqfsy/1rmcM5thl9W3L3nA6nqh6jAgDQQRB2a3cVrLL9SsiMutDkPrDfCcmIFEyrdhgqSwmTYzpezEYFji+8YbAM9bFZBtiS498F+F35V+A/RtLhORyAguNcO6CfL7UW2iBqL/UFxZfFhMGBpV2X5wpcT1b8ev/svGQRVvMaXfNraa2uo7LGp8GSGtHMvutyMyHzQQ4ya60S1MvwfHgCrASQ7J87dgZQhwD1M6B6d8Kk7+IVX8olXexF3avDXQLg+C7A8SOXc3iCPgHA1fSLWgDsu837/c7d2A+q+eev+N54Us7/hwCo/B/I58NkfW1qsmpztmf3+WH97hx1jionNEeQ1+Jz3x4MK8C7u7yJAADIvvpz57epZ/+BLPxIg1d3e9MNQPlbQPnT67pr4nXXddt1q93nVdfY6+xrzHUaID/xFH1KPq2TZADpVgDSXU8Su8yfdHWVVMEam1bAp3MAyKsWPg/Cl2WBPuCDF2XwfaXwXfw7iJ4gXAs/5Ll+rIG2v9xiI41T/t8LbOxvI+bhOP7LXf3rgzUg/jH7w1HcnxaY/5vO+6uR5PUkQa92U9Ie+6h47StMMindS/aOV5LNeS+Ml/5N7UGbMo/isF+9HdlHZjqRpB7QIkFP2PIXbQ1PeApgroBtX1GpTnEuz6qxVMBN34r80Q3LhyQZmhL+27WXVKlR4gtzDUhi857l9Ui22liodR72KIyrhpfSnUzi3EgihIGFBLM+tgTpn6xWEQFfMEAwQgEHFOpACjI44GMIneiFGyacw9u4hDVcx1XSL437gqAYFShW5rfVGorVWKylOkvQ3yHT7BcjyR577RPvn8CockmmuHB84QXVUFPNe3oX90zM2qE1Ej/PUEMfwg2ooy5q6Ud9Q4k2jJgmaFkfXRvkr2Zok5uhnWZwp0qpl+GtMrY3Gd1lFvSAOW0wqfeY1zYzSmFCH7GkXVa25wRre8ymnrGhp2zpOds6ZV8fON4XUvvsFn2b5nY8cCkA3AwK50YFL9Phbfq8To+cTPncKT5mzvvMwoXhZ158z9PwXUZ+GoOj+4bs0vLQaAOFr7K7vKq7impq7Rrq7Rh1dk3J3AiCMo2ioi7INuJhot6yQr2dYQNRnGv+Une2aF5sKfJfzHPjW23tjm0LYDJibJYztUw3x8FEDd8USjNFW2bnjM8GmO8ebhsNl7C5JImessMu31skfqOjceWmGSaN1EKHMliHxm0dLnTJ9Swnk7PZzeQz3hW13oKJXyD1d39mW1xKefidC9baYL211j3oX/Kj0qz5PSzx1tb1/OC5b6bZdNHyv25Twqk5r/tpnVUBAgUJJvhT1kRV/cs+XCDqlYNmSEe2AWjwAwD9Qgr5WfJ5gf7ko1+vDhUQlVVkABnCHiDhFNCXJg6tj3IaH64ZcoTM1KA0znOKG1sGPWArRSXZlQ7C+LLSO5BFR0igSWlJdyAmroTV72dseZ3V8+gldVyiMN4bWCZMIQ7VtyDReYpMAFF29JlVbIInFInUsl4AEYJWCeSFmaNyi7SXveYyjfTKPU3wCpJywOBUz6gTa8b+6NmUxaJsm6Ec+sJWBrwGf98AgYiJWj8nhOnYpS/+Fo2aZlXGENJtH4DMHJZGbZEqFG2Z5E/bjC7CikGY5sXPGVccGVoj9REd6+oAaJBn5j52A47Jtkk/GDjsPOo9AZYb4/jZQj05hmE9kmjTrNYUxxXQAu+7W4bv//xrOX7qq9yf9sh65vzMMXU1QfJzjNG6VSjjKIy7Aqw/jupe9LN8Gfr8RYTx2fCsw1zRvE188zPNBDrQuxF8R35l4nWujzF6JyWlKvTUVjWlWmpPnKMAJkCfQvvJk8fYf4sLgsY16xVHYDNZD9URI+THWN+QYgeW4WFF5FSWDUMa6LBVapm3RCnAH8pjo3fs+8zGrJVKw0OkEDPIJde82TgpPzJCylky8v52OtRSCGskyzTOu9M6kFoTSanUHAJnEbKdtBpZ+hA6h9cZD2rzRqkFxlEIBniSdiuJlFJp2mCxtUoRsZY0F3R1nuWlaMZRE5WKgO4kgFqOBmVSvsfZFb+P2+rmEPciJ4Nj4is2t0AQgAG/m9PGArCtpiRxpBE+H+Ph6NuDD1ojp6wBPMeNrmaNaOgcx4uIUxcH+9E6xezCMDU6SVvLGFsRxeDOBqZQq6K4KzVRu1qpUIVh6EcyTZ2k3aDTOfiSoBtOz+0Lwn8HXQ694zu15+OxQK6Fq+uqShsARpXD4Awed2ylpZb6FjgW/L2klO7QrfNeRxQ23QE7QgnVrm2JXEUcBFDj1cHaOkkqbuRIoRo2UbGmNaEC6ktipCOgBr00JfXmePO2v22zbkpuND/sRTSjot0Z73cB0SRnDKzneYI8b4xeGEpY2m/zZE2tH6yawZUSBmvA7JRRDFZVwb4gElc2AnBIRThSEQaK+3WEu6WNzLTR41iNRKXZwK56YQyowG0ztrgyAwpdALWCj7EqqopjGv4XCwtyWjpGvp/2TfaPnp5ppBP1lPIO73nY8XbdbHrKtrowQhps1cw0mje6rqAtpsh48AfBNyw/IgJQUd9HNGoNbAM9AJ5HWVGpCQTRaMn7Ha4WVtBR3KXxskH1sldXUa18QXwHqUcmTSNlkqUk9YBgyr/lDA3iJzgGyzK2JlgaDsaDUKphBV0ZwioBVlfReAy4ILLpjstkTTqKRb83+VCy66Y+9NHddK9hqIWVBo2LnDEbVHWqRaGjLEQSYAOS5H9W8A4Mzz5pKUnIKeMKLB4nAPLAy04Yqa/rUi9coCzVGhDmOCwv2mCABL+qP8iIl9B52bL3gqlYrpEnisk3IRdgqnhZacwoIHD4uO8WAsFkAGuC4AlhAbpYjTrhYdkf/3CMHJS6JsAjdjtUXAEIkC9lsRP/f9mgNED6whe6/zCyPR6aRSwlEynOU5x00HM0by8nZnrWzaErvLtnF/tYpPnAQZvmhZVmzvMjIzk0R3VrdEE/ateAKVoYYz7ikeieuiIwCUaAgFird132AyWG+FKP1JM4QujvJe68nIaNOf/WwIHYke+rjHjIHD8F/OrpQSXfWJ9Myw4wwabtYUiZapPZExmtfAzYl2UY4hWuAeRO6EcBxRiw0Mlx8qiA3nEYBxEjkCAK6VqxAbH5iIUlO/EcjJaPwrPEdrJ4VAti8eo85RK2OLGqfIAY08DpixVHR75t0ZrYKxF+hWzTHGsWXUXiwbl5XglQwbiKlEsEitlgRz0o/mayRzxA8XNl9Bod0V3E8fvkAjIB5vaA5TJctxC5j9tymJ/eJkt0L80YYzeHJOWdR4Ss37w2mJ3LXIKy5GKDcXkm9akjFmkQmJQq7Ujvcou7pTeBr1axsnbz7XzE2UjSYDi0p7KbXUEUHYel9vQ1h/JhlkKeoIsEBPrI+yOccC7W8q1e4hrkcTXPXMhfuap1EXe7bfceNv4Es+9B8MTKCumuEJVKJk2p82UmhwB0miSYBGSdKSBBDnGKeLrhEIGWuFBUwpILC1ZeWqaaCO3d0qUsFedag8LZ5LBstH2wTaL3bV+jjy7KJChPKk23jiqCKzJ5h7zyJ0DwtmBaTT3qBw3yi73UF0SUvZFknjMPXdK1VbUKIc0xC1d4DJti+FA6hyMh6BCZYRhDSsLStqzimYDIU7UcQm700ByFpqosITKG8N7RQMACFpFZVw7zJghf7Q3gIfsKIHfEkSqIBYKjY3a+XCT4FJMf4jyc8GaeckeVpprP/KIwDcg/9fUVkx+1ID9aa2AkYFj24BMAoreGsa9uypLafY704JBf+BYMmzjvF5Cvxirewe7q+wjFPwq98qsblF+c42ParBLqjIvnsL3YVeuvJbWKMd+uxn0Mup+EOXpJe/iEuZB9BTqrrSSU50dnKu6ZFBfMsmg5uBLPrdNMl824R5aIFUGcWln4aJ4pBML5MXKiXxEmRKrq6xskQNQbCUfPTmiTw3IYkMhrQafgx6wqwwyHezqI85iavTjGV9HdBLfsW5equTvrCKbmT99BZpb0/477AKH27zqO4H/7Y8Xa796+CwG7b6n55bWTG/2aW0ekauW8Zpd09pmHlkfG0fPmhnYA/V50/EKsB3aWmohpZQyjuj756vmoT6Ydf5c5WKhVRFvOO81xIXGHIsGAytNu4xzYV5+ykzVZmdYTVdWpuh5yhLsQjChvORvr8y0fDzVav6Te/xz7rMr6xj2NsiFccI128be8MZRX+9jCUL9SrwOEyrRr8zPoPzzJshUSc5KfnxTOTLc5Fm6pGtXQWpzZILi4GHQfxPLDIo4OM0rzAkidsIPIlKEXddZRxBLQkY40mAxCTsqKEJWHGPoYlOry1OCFEIEM9S67CUB9+yKkE+nRTlsJM6LJ3qEfPpYF3CgBnyi2mIFgw683EpiEozEL3S1KsFajShLnv3o1QurNWbNYK4pcmofrKI6lfKFPAVGNVLMkdNDIzwYgY8JmAYgb3QYskHJq9Yea0oYVEMo8GrKGxa1b2wBbr5oKGIiSUgVE7VAkiUYnP3Rfa2hXVhN1G2pCAGDOeBdij0qtI4/sOuY5b/BWIL+PDnYhtbKyI0O7ngoMsEIULvCRpbNSXy1ptxxmZViRTmccOiSW75CQfiNXSpINqDWG2FJqfvoVDMO8pYKkqLD9bnQfl1XsSqOalAQbPVkiwOd7XjNGNK4ere4Q7ohECp68uCewTYfP6UwRT8Kj8Cx4BJfgvkde7DLnPmFfcT14QGj+aA6L1qGfSLl+N4bNW3gKDr8m25S6zi2xss8hp+mXE4+VFC3x90jutqZLHnkfpNfypjyH09pqmuzB4ojXytg30jgCy5D+zPGGqCMqbS/vRLpIdTIms12OyufUFU3Hf5lSvPSGc6dFBgCRhoHMEhBLM0ZndCo/6d6SZa0ufQWNywtYbJ2V2qZRhrBysivpMK8jaCD80ZhxmcJNxwhTiX2tRMs1IkB1tCUocrX9c12mTjjz1slyt1sILLYhiNzABzdLKZZa8yOJe/t5wtELjaNcSMFvfy0HZDMskB9K75er2wmGpiU54pJvuo5xqmD+lqVC+aFt2/9zKLunECCeNOGdobBtBdJiQOAYFTfNZJMaKNOBPSD/CiK1ubm6h5phGe059jKQiiEAPIoXOBJnRj/eSlQ0PSpnblU0u9yuvnyZF0OnMSJ2hBhKbFqVyjWW7oE3PFS0RtgR3X3Z7gRdpSqarGXrNTkLM86fUrN9nGaaU6HpU7xF1VnXFYYubuuu7dpS95qwLisuZFFDJS4NFLDYmNk8404ZfPy2dDl+1LewHRrFp2mBeXojbNc3WoDYXNEevnRr0CJfWCqr41SAcRPXu7ouRzljZt7jYuErSlhINy9ZyrvsAQG0aswBfu/gKKuR/oTJq0x/LJg0t4Q0lcgQeoro9teM63ubdeq5XglKkaPPQ+Jpgd5seHUPkAsvZIT0Dg/EZSHOJQg/cRvR4iUtKMiPlOErjNgT87Xl/JwYr9ZrDpSPLvpS14NJXzIW4D1WM7n5xUQIrXWi55YJqIDmVsu8FDi2m3a2pWdmVXPG4KEE5LGlNTUqDaxgYLN/VIHeJChJIyYzahW1aWvLE9aTUYkDFJeES0okYhzQAy1u0tVYNGQVYl5HL5R9Q8aGbnnimQ37iBNk92MQxIUyGokXcjaoEwGGDpWxgpFFFlntEg+nXA9GfZGX+mFrlXPhBeR6Xb6dJCvSCSKGFVG3rLGR3yCvcCu1VdIma/CR84AuoIYEwYduRHrEfkA7XQox703zP+uKn12MsTjBlrsC5h++U04Eik3f4MKeklMLHsUEl52CYNtUp8qau7vZQO0O6ozQQz0BkEt9BGRvjrWvDDLW5vjcZdo8Brhzm59Hf7TEDVUiEJsBqJ0oea6GqwBBrbiPjVwqDUB24axBEgRLFRdNzIQ6Yy/ppeWNMQemWNA6t3xJ1/RxhpoCOqD7kuYUqzU1H1SKVbml5wYgefAdiNbcegjFt7VMuiq6B96Yr4XvH75BLj1SDhMAT8SjImuLRoULz9xFssEBvmmchxJTbyxkxQg2rBT9eveM36AiHCtukahhqKLhcJOwdwibN4GwrPFLfZMnL2Pg0Bk+GqEiguiOt9wL9FCK1Gz9NCkHfe9kwElIcEu9kUkd5OVNgwGRxjpzFT+g/7uCapJ8jKrHjpOOGHdQWjKCi7xvKPT9+cIt3gRix1Ku3ikguJLayDAkfqcHZ+EbaWliIl14F9420aekgaUUA4EYUj4UgTaip1IWUdV0at5a0wHAdp8WiBKmqeEAV1abOy9EnCTEBDcvY18zW8QV6r+WsaUIHXQhe6iYE20MShji/I/LHRoQJBYLHZ8EBEt01xMdvKmPErKd9JNlYIPlTgy7cKMWDdZOmi2cCYtw4G+HX5kBaQNzas/eqHV1Rj2ttb8291kEpewSq9uqmZ93MFeGT9jCOvYVCJ0uhgkoLHSHNMS8LB1Jq5S7iP7DQIoZi0eGBC8tjVFaNNhu+ba8M3UlGlKxxPsWLSwzozUBQB4U0gYXEZF4KJdok7bg6nInr36PYV8fMfD5t2atVBq90HgX39GriBoXgazWpb8OBBeeYCG8vlujemxMZpUdlUXFqu/lyyFEH20eQZAdwGfzjZcDAdRrSa0jzenZfnKYuiyMXAUldovi3o7OjK3PVKsG4VF4Fp6GergVTVopatR+p709slMDXRF0O+uwzLjVu6u/PAzT76I3vA9G7cYJE/7udjmfyT/C9sO6PHE2XVrW1A2anwyJo825FqjWXSLZtGVr8YJci2vwm+YbPKgeqdCcWmy0Sc62m+3ztSY2/KrTbut+05N8VHIdsulSVZDqO85/zGiBjmVPlpDog8eFqQHhuOR7gGKxBJfUdq0D6AczN3llqEeyvTBws2u+3/5P/9s6Cg+bI9TsWv23sdkR+1z1fzYQlFvqVD/0+cWrZTtInxAM5Y75Z/M3cu6HHpsNYZxASF8oNfa9lXuaKafEyPooUuPwZ9FSz72yWAK85MqnR5jZbasvQAo1eyb2Jr3DczHhPB+dqyDjFZLoZw8VJ81vHdt53C1K3/kgWiP08mKorvw64PuP0w/einU+/fmg3dAQsvnQ20XOiIdOx9XlZa5KPbwQtO3CVVIH1SK934IeYBqhD/ONpeOndfp+8259tHRDvISc5hRly1GjMa001CVCIjXWnU3vbZXB2h87nIJB1WqkUmcuv8N0POZE/sHM6MKjEx0s1U+hgQMEIenxoVV777FLwc9Exl2RbkXuvASyaZjhoOvzM9gt8YuZeXkIlj0NEOn0+zBtmzfr6sjW5c7lEam9+HM9aHCL83xRPA28MVk/77OOPB3dbnyT7Fil3xBEwOscw+cam1Spty0USWWjTL9vQ0C4Hvp6Tq05qSoXe7836GOmY93hzXnAefbqYMq17dwy1dDbVnxl2rtwyHA1Qp4MVxuxilWcMnOsLqeNayLBPv1rVxj8NrcbhxVGJk3zU7SNdnfV1t2rNa8WebbTNWBHAX+H4paInuqBGmnufCwxPfL0uPRVnb+8iv4lmyZ8PQBih6l4rREe8yv/oz9IonAc9jrGUNkXZj6mOB/touE/3+7k584AE76886aqIMvMAN8/GVzUjiIugTPjgaEo3ZIbdccMQb72yl6XIcQq25eDj4y16qSqNlWt+ZXvHUvsl6c2CdhwVAlByfuAjrRMkGFZeIIWIR1HIyI/fFJWBn5fHy7B+GhD1kezmekIcQ/PwJbDQbjk4rMfWekZUUdAT3J3g58b7UP6BY5tbHcfZLlWTxh3rmZDcdpKbb/sOOcqoBNK87ubtLFjddcLdJXqzrevHBVybQDfCmFLC5Tv7BaQgd0X4Ou/H57opw0+g57oiviGhl7yJItdaHWWeA2vRTyVmLc/gPnWygoEdzIfWROP8PPz3ph/spovqSJegz3SWTwbRN0VL4o421CtfwPv/9BZ2RsCXp0/knkrtcMS1ep5oWjEukAqeWVSHEGVDzkT7700m2nTzrHAPVpHzA47rbaOiGmuged3EgafEJobNPeHaEkrwaOr1mJt5LIS0oTm4xpzNzOTqk/PORaElBjRUEcDs2NeIi62zwIFXXqFq29rpIHOPl2zRoc5Ek5GSq2tUsOvUTJmKYhhtzFSZP1/fhRv8qyNs1Ni1TH1QNf3sHnLAsAq7iKOusJNxuA79g3M33Uz+twXYn3O237a3m3Stlvr2M3Ytv3QY+dFoul4v/sd4jfbhze54SF2mhwfGPEhce271qrmmzU4Yx6u4fZmcf/lq69B7RMKvDW6QTtq9GhfoT3cPdJqQVXYuVkhhQODdO8JEViKXrPlUWuW+OwMx5kumZVMdKzgfJZaXhON1LZBpR23nVUoQuD96zDISLIZ1K41q7iGErOe0VxBxIxnm51/BcZq5f+jq62prxqCyJBNBERvK5oWBq12aMRd+o2gQ43B9X9UZ2IPq2TNq+2BYrOsj6ya4gDdnfOvLPqvHVSedS3adJyATQA2AsyT+SneRTeIYM/by6abxGEe7WDkpVQr/g9XfMyhj3l3VovCTkkgtuuSrHFX+z+SQCdI0mkBAm39nn1CiBab8k4tWrpAEtqyEgMulejrbB4c+XW1/SA1Z1vIEMCtxj2CGvJ72MdgiBJAM/LEgREMmCcOgQABGRV6cFHRBO/aoMhUtsdkex5au/PPZevpi9zxDbvwtJBlJg8ioLNBy9IsO8XE66cU9nsvaeu+Ek9jAkIGlhorl7xliEaR+Sjneh+95qhVzvCkgZX/SPqWmLN8oq+Blqy0zF59WmK3r14n5WrHmkrXu3rfjxdat6dxabm+BYfmZtCfWQf0+ZHCkrzJ53PrTUToUUYmdZR1dHgszUqZrc7J7EOkw4qH49KY21noFYnXC+oxm01vJyzYadds4YoZU+GZrR9Mcx5hFgaMyzQmU75CG1gWOca1fEAItjr10jNuKk1ZY7ivn6lJRBZBhJ0FU6fxKy397DkTp3VvQWeAoDlOVtvKJqHmbaN1o18R1NYIAYGl4CKWhpXdsmE/nqX7CGJQLFAgEYDAoallrDghoTsszTIv5cPslfnHAREPi3pt/B6jebzFOFy4bHs7u3GVeUxl/vSwLM1+imQp2LlkHQ5Lg27klIHHovVu4Sc7LDpgaaaK63B7Kkj3RfsUVHiBdJopeg+uq3A8++iuANE9Poi4tGO3cDrQJ4NGg2jgxKwG5Xgn4li4zr/nyjwZ/b5d1AxYzDYG0k/4Wc+8Jbq0GrN0cbrUMYsU33evwnV1Ih7WGcF25NowfszdWwBArMarqeo1kMlmw3FyelZ8XDhWR1lBZXOCi67p2x6pqZrZfs3M0dnZrVl/nr3AKk5n2vJz+7SIRVXlmlXkJN7cT7lf/XJZpBmgXXuyEDRQsXiESm8JHmFxt++iCA++RUmpuTZdlIWuHEYFSF6lMXr7TbB0UyVf6j21Nky4R5qX0QebVxEYoT9yC8TqNYRyLGRlwDoP5vX5bGtHD2fr58Hb9OxZvLUFlVAvVL9Pfd3dqAD2VJWZVbndfAHhTEzNCT0ZRs53gPXs8i53PZ41Ync2yZGZOm9V7Cw+PwZNwJpiPdi9r+D1Vu08keuCxxqSNl/7NudOc77Lc1gdlyXxinKkf6H07pxgqqdb4c2jJ+BNS4fy0lpOB+syQ/Sw0mOuKNAbXP4s6pxjtPqjgovGs3C3adXv+j3/Or30uRsLsudnUOGaig7zbi4afT903U5hAWeOp8QCCxANsqgfoak0FtYJsJY6LDnu7rsuJYef11ONBi7E51k91K4ZfTdFOoM27vZczchu7fgYO6HXwIW9jgFVWdn5r6fV6/GvdvOFY3PxA2VyxXI35HRSusZEs66bvnHcFKIjMwa2OujKi2UsAHzhx0k7FIy4mEKjTxwGWyE8AhGDYF1eEHuSb1gX3PFgWgTdRFYB14iCU30hjE2LCZBZwKHemOPGFalHeu95u0wHPQlyUzxW+TNVb98xCR0Xd8Zlen4xxDEmD3rli+UnCSze8ukOJmARk/AbDpnO16b8QUPULWr8gYn7rcmvMTE+JsbGqqzTbWVFglCTx3CcbOtLqs1LK5ZCbEZbIutvoAC6dk5RNFvmWbZZ0Wzb3WQusIhcTPfEnASE3CRAxr4t1XHEhMbYd7P3RIktICvDmt8yKwt7q4H/Fpq1/dOgdVfSu/ufdWeU3ysFUSh/C4qYfJPIKwZd1lRNtJ9XBuPuR3dtvxIXuornEPoNTycqVDUC6nVf4dEF563Y/cCeq3k7sgdmv8f2uEuKcwqj4nNGC3ZoE8+3/IqcOehpCeBxX2U/sG87puEt0nz3frzaz8/c1wRcNk+PU2Gii102tohnxK/HdoGNvx69Yav0dyuJKgdm5S9eatB/4173ja7ERvzKSwj9F8sHc4ws4c/esz0BPqztBQdYjkBSHH9D4hL/beHqIishgmEo0I+Ac7BR5ix/C2rlEu26B9UhSwvIr78qKaQvLzMMDldW6uIVCW7etf2qrlb/zFumCaCEP//k7qyhLAfCLveLoM+F7LDuc3xd2kr49HNdQIzK1xllqrA5AzdRxDY2AfF7/Pwx2PnJ2na9l2hTjG6rdd+7FtaRvnGaEWK6qbzcziFy2ep7jOteEh4gkI/k6OeKD//hKqaZu29q7/ndKtdhOTI+9isr8RRSLscwmI6vkF8LeIJ701yYlw30KCZFGS+wHZ7+FFXyxa9k/n+e0Nj6IqzzEmMi3FNS5ej+3qX0ZER3+iNAngNgwt0Fuf4urS3jT7s05Y4zq1+rfFo2NPnhmekXk2/AH5kpRT1URWW/CdqE0t+UeMaFvnBS1AKms0OVgOkEN+awFcMVichHotnRGv5Tl/ymNlBZBMQkMMs64s+IBpHPy7mywoGHlGtST2AjXnzHYaZtIXI3sFd+frYNoISttwT/60+vzwKz+YMD50kXsg75kHzICH7k2r/cX6u8XLLcriR4lAi0ASG47OAoVZjoVEcQNrXVMW1pytV4h3PnZQbLA78NPpYH6ALGlV2Js3gEWCe6LC8xv7srD6DExfWtMWlj71rY03zd5CPQnLS/P36mxOStO6ukESlDbzXs0ZpmyhFp0skpFA81MlMF6/rfSTBuIa6okYwopbinLF6hcP57TemSLhuzoc1NVc+gk+Jv+jNZDfdTxG/+QD3cXd6dzn8s7mUcrH9HE39YLyZ4p/hZqjG0cH1rIVOjZblVumCjFc3RTiyY3tJzDcqJeJBWHUS8Sb8hNFHbVmpdSqi9dJt2Z/e6NWiZ65mXNqBUX60JllfuC7NuXEKJHwCW4pTnRqo8ACWMvc3PAkYcxw/fr0HxN8ii/0Fk8PeNqEmvl4a7ZgQJDTov3R5X6XDsH5/9ktR3h7VAnK2pewRX1Xp+7PFs4EN3SBiqzSP0FqDfjXr6EXduUTWv/VtW/J9R69HcPx+j3/Tu+TetMsVGBsgtmgbHeEe/oWM0X5GYf+JwGbyOtPtE0QCeRebImCIbpU6yPHDQbSSWRxXa6r7hfwMgFQPFj5K0jV+xVQp0tmQlBx4YRITwW+Ag9oRoayHOBVCCXCynpQaDAgmjSfImGYqHrm2q4YH0Q+IHi5/kPiQdSeLLj0Xbj6DDcdhwLliAOPVJ3CZOBOc67GqX1BoQtVuHwEEPNjs2QTz3MkEg9vCUzMbjRfFgcPaT3KcS3PbTiPVFz7x63q5RSKjUqxTWdqDC0on6uNGjt71irp5PLYu2lmWB1jju9k4CM7shX5c9GnUc6TUoqpYHbiSojrmk7BXLCR9Yw+V+4S+UIEngbHoqDj4J/eA7zBdQu5euPxvYNJ+ddcEMfg/gMg4O1PHQfmA3P8VycqSan1Xy5dTvXGmOfQamB0OTGsQB3wNVvoAWXpjsmdENeJSXc3lR+doYenLjpTY+ggGJ8bLXGuWAt91kCkdqQmhRQu+k2J9LLmHXHS9zLtgnKF6Jgvxb25G7CoXCb1K4VwSYtptZf+TVN3A7UK1eYPwuZur+ySnnqlwvIT4zDL1YJBTp6fUmEZcJ3DQ+VTDlpK0teIoubW+Psl540XG1cuGt7ZSVMuHo98j+ZsZ8wBLx0G/9g8+rPEty7Z1Z2YCn6stvCTRNVxkDi1laBuAP+88e0Yj06BAim5Mdto3LnUAionT6tl06yFJDZL9a2CODEAS6KZ6Lyw/KYFPZbCqHWe/EA08sOlz1fb6MzTAm3k5aWy2ombPr43dvTf7uxqAbFJX+SEZVyiboQDTqxcd/WwC3w1/2D+uvcR+dGOPrbbj23PiRV8l7dGyCZyTFFObX7Z+r89o+n5o+a/+2jPkbOHPoiVjBUXzJL2j+lp9IMaQ8jAN7SYD5CTERyJNVO3NGE5L7RztVO7ImkuOHJ4D6w0XLeSYDn7bvCf43nt6YbT9LoHjPMluuslVWMxOVh6qYWDfTZ2VP9E6VqqO8n/3e9/fGzHVPTACLXXy59Ljj2o9L0bus2qU16zxiZTGU0JmrBrr32d0gaFiZowG31l/GD+uu8RwdH+PrbayLrWEX8w69xRpuMGY29k5H+F5cRqYge03xVsMmVeURUIfQ+lT18N2Bv3aUp9159CYX5Y6ePqr6Eq5R5/YcHn/tw3c/tp1Tav/+fvli5mxUZN+lKdcfIX/Zp7wA3sdznsYtt3Gi2RnkT4lfej/n48hZYriYfU/628f7r1FZhlP1SlmxPXnY2J4spXrfYZTMt0CK7HKg8vgJWcaI6Wn8RzdtdfhK2+/yOBFnY9pxMeuFg84QgJ8571WMvPLnXHnjIDw3EhnMrZLBr38yRpmHYtvtaRZix8Gie0Zs/mdZHbSLXelwUfN+/KIhh/uJytZQID+3C3bDrZOG+K2iWhnNbvdfcRmgxhoIk49Inlu0+r4k9+/n70B/gEb+XabMqFSz2TEP3LI3sVD8eeVegON0TPe/jQOpTZNPfPUyElNfCyQPftl/gFWOU/0619CmfuGMO8fb6bQR2MuKi4TPo++K+IhkXSsfqWRci8nZ/TU/oW9teVqTKCGEkDshRUoYaSbABH4SpPNv9ER+ibzcbyhciEfjZYHpXte+tHyLaOmsrGnpAJFPK8YqRfGv9v+ffs9PqEbK+txghhYdu6dx31UtZrN1IlCcmaqRy+uktqYNyT6PHupJTVw/+tlvZ8t59NAKRtartbOz1WnlsOd98XLvTP94MjIL3T0P/Vy7O8bvVLLCaHNEZkyEGfyopatnuYWfqm3WN/hFb1tx6C/ad+zYg4aWV+h0WqkwD20itSbeU3rU19L8e3DI47RciZvjnL+o0SV1mtgCcBm+ztNRpLrVPEkVITwzGFKWuyjXrvQ+ZFhqVjjkiUp/vcq90mWCIv9R4p+SwjWWigKoC3HupgPgPSS+nV+SW5p8C6hck+TkY2J90WRAMNw/PP5F7svT4afQybeEt/NQsA67LAp5PHAe3fleFiZp5Tz6xIGYKDxs7WD+ABuV5+DsGAf+eGgnpnLP13E8cvDfHhnzgl4cOmCC8fXQMch6M8D7Lcvd7So6/hW21PYnZuq466783VIcNjFpFFsKdLgmRb+vMz9+9oT18fp3+e9BtXqTuUpfC3z5t1na3Hcfxm8E2L6eHZerHryZHWYyci3AHsn5RB5ACSRffg6dvSXcqCG32SLjlc6IMhrjKggFJ18ZvYcqByA6zCCTLiiKvylhmTyfGIaC/JKDyQWenvQ9N0oT7ybk/aJsmBt/zUa5R+nhLPv79BePFil/sonQWOYqR3DtQ1glnSHqigwTwQWt4K8cCmM34vUEXJNKbEt2bQC+RGSO/pOV6s+/gpx/Mtv/eZkrfVmJ5foMy8KMEhdmGcAQkwz2Qf7UoP8z+cJ8qbCI4Bt46NBe/54o21M8EK8gsv+eD+J0YHvouWsM9PdQ3ennXdsgImZyLeXjFL6VPGDh+Ch7L9sqklNFBuHtRKUqpSrTSy8bRZRDEz0XASxm8vzbFtO47mu1Qkf5KWB/PDtzPKaQzb//1uSgglESIHk/PiBVSKpFyb9cKpFYEAJPpPpbsCbI6gP23rOePb8n/mbawnlaGVvCKofrbQsbHhOpi/a2g2mbLhF2Vkj4mkU1VX05MbrGzCnhsoC3x4cLajqhRSAn++mP7fwDrrS34CS6es1lemFjvLbxT99em6mNWM2X63jYpNAK55Ydx6ndqIYrrToocPMj5LCxnj6kdzI7MEu5ETautWPj59nv69vP7N8brxXbkZTTmhEI0tstgcG6UpyEAXxA+J92O5d2NaDYVitZZlPD78puiZ5Hyqzk1j2izcHIhQ7fdWXwBKZcCt0u3Q1yXEjILOuOtifK2dvs+/Y3b6Hb3V23uPk37kBc0VNAzphwhtnXbPNTY93dv4bq/HyEftBS5c5lWGEhXUSk0VX6l06NTk29qSxDVlaZrAPhHB+fE/P8Ioa8r3hRaQK3s6XE3WiFPrjUlmOLGoIpnXu4q4Zw/BHHOK1r+N59nfVqGw5pe0oB2brQpimcelZDqx7DKpaTeAZO7JdHXxt/g/KhpCJrIYLA3XXhsTYaMmLbUOQjLOw+nrYNy5it3YBCxmrfEELqcn7uR0pxyC7K81NyaNLEqcw4fj4OIYSQNxgoPXpFTgVAtQhl60IxEyo6DBuAQ7ztbe1PoVd+jAP2bN0paI6M5tXWzddFGwDfFd8FzH09+NS8wXFs/0dhwE3lL1ZVYc6A4EeDG8SNY9m9nct7oPwL/w7oRlwo9/cR9xCZ1G0WctmlzCrBTYqZ8SelNtkGBqSLZpezSjm1oGfkCdsVdelJreRQ3RqXL7ITf8rA5Tpjfdi4+JgAaLSL8rQWXQ3c3eoVJe/mJdErpwklTd84Vjh6ML/v5cVFD9yYUrnmTUtgaRLIpuqSFcowv4fJzLDTT9dl17v8GZ6yhdD70MpVqeeS5cbyn8p5+NquT9YwSq37CON6QqE/uUiDejBYcG07ynfIsMBSysRIqcq+F5rjci8B6gMZ7j1uF1PJeA+cKSvM6Qm8AXDpPzItHKamCt1/iIxyO6fMOTtLONqy4XGsuz5XopQlz4FrKel/KMhkeOeDiHYigDT18TgArl+rPk+qPv/6WBDJS2I3vifDpg+DfBzvKE9Sa7srlHwgjISS73VXnJvkS76ksDAMLgX1R9ygxGyTn2qvt4LARvVDHOIUN5s4yToy39Nbaje85ym1G3E8LqAYe60IQCyn9qsAlF4FAF311Uuker/4+vvVNFA2/o2EmWprap5uw5DUr4uFfJIYREsuf6f8ziZ1iVLAA4xOSKHcaSG23l5LRmVvT1OjOxUUkGysGsBlBfb45RVUz8HnJWE/qmVrwn48K+nArvjZXwc4QSDytKtkSk3SHOKSPGnWyQWEd4Cs9LKb3xkVos4p8vmCPtq7PYmeXGXdSkY/bZPK9YyCbCqc6wXEhMdW4bpYH4wKeb74Bss1VOV8hLuEcz7GlxzL/XLxoF5g7hE4KAhEHnZ1BWcorRJocgc8qy+pLSGzyoSCAaZplYnFspiYTCvHOBYjNETGSiOTZTU+tA3AvQNaIhu/cGBtspSgUqeDN4EYwjKI31zHwyUzW2UKsM5ONBZodexJOaxINsMadAPlo6Yw1iurwFZWBlXuroYH7Wqau7YG7BAOXlgrD9y2iHU7aul+6NnZecPTYqdihXAo7Xo4b3o8GR9+5alpGKmvbZ7e64vtm95rrr1V11Dj4y5VmyunIuJslVM+LloJQGddGZ4ZBqFeNbgLapYzZXmFxaVmWiv6yMpTV8yLZ8rz8eVVqrCScwHIohVFiw34fHx2roX+BcOAqvMGFoQBbF5hXr6SBebULd+UpnemY6OdF2NRTcHyt6dijNdi4LEQUFgj9iMvZhJz7TOu0GWlAG8AVMCZNG7qOjJdhPwhMsTtkjnr4sBj6Ms2jVW469N5GkXWPLBG4b/1kcAlum/dW+GtgAa+JCN3iza7kl3bOdaa3FoRFmgn+4L84/8zzrgirm64bon4mHhAp2Dm3V1sDqedzezmcpkd7SzXuovF7pi20FTt0Gg6o7iEzrKgnwYSVWIETDyBz8Sg2SDgXfi5qoaMlJYKIkPAsAPyGSBevKVcqSwvV3C4TKGC9koFe+vT8aehEMVUBaRCys+ocoDMTHMwVNpz+pUX0Y2HMD1PHo6wP6x/1M9HOl8WSbR0SbWSaj5PaW5H9KssRDcexAw+3hjhuFd/L9zvbVTXO81QH1KDNa/YaLAYiM+7wsfjPSyP6p/1cm1PlScnd3O9t5+VXE8O973i2LEn6euTu0+AES/iUmlCLh4v5NCoIg74a13XmcfmKHl4nJLPYav4IDYGj0/GAzPnoU+FuPclMoSk34f4htNviucJpyFh43loqxF9yIYqVfPPEwPC+j19+wJrNvEAlWcHoJYU49KnXnhO4l969k/hElNXg1V0hfX7grPjbm15DOcytkZ2cBjzUK5DlH/nv8qn0tZJxZpqrVrTIJWqG+LTLc1OndbmtFiabQZ9gw2UtdyIbNm0ZjGYuW7RtinSp27SVVqQqemTNTTOzVkkv/6+sxXh7LaS0mTWTuo36xiTaGQGEY9jMKg0KiP+hIE7jcPW0CgkLYfD0XDAqanoE+gcLBEdTWEYXtPRV+Ca9qFT3W3ocBxewXnf2PCQB65W8lMfyMkf4xTLvaukeFhO5pKS0iVw1XYnohmMInYDgIPPTtgODJAjMz1fopGgdV/NJDnoBNQK5D+sUDwsYKuazU431Pa5lXNQTKHxlD4/5cZLIzcz792MOsS16eJOR4ujbHM0BFnXY5coaN/f5kgcFe03EqrarycAMnibIkBa9NoVZOMbTsU1NmvRLtX7FTVTTsjxg8LsL/VagIXcoGulv6jLPhgEm7iRyy2UWDSuDwI77TV33qkMYXpCYc0bnBM7R2FrsOUcpjcVlZWHmNRneeR3bHsmPZlpMRLZMGouEda8gLyXq02d2lDv2B4YYb9SGsjguxKiKrbbtwI+5Y4oCHXhXFuDaTWy1J/BquI9Y1sMIN7wwjUnGYetkhGJKjmbo5SHnQmkTH15zm9HwIJY+B5Si/fkwztjMuZ+mR53zNBL1d6PSI9S334FIj+5mD5wXIQiYrKeRfQmqD8YV9kn7YfDm2rE8A91xfAoZ1Z6+c39XT0iwwSriQ+A7ooBKGqfDXWmoUomkt4lPS5Mf+Iux5nN2AGNXmu3p6nkjuhJqGz+nD5w2AVFxGQ/i+hhIJi3NlX+mqjEZyfTDhNwVJ5o2n2p+sY4lfJmbAb7+huKV5ig549zulJf+k7cpsQK0+kba1RN+sW4WMdsvI0CCbrDfmajnofofWeTjqtqiubdAM+oTgsSPn7DN0Tu67vhFR9K1er61Pfb641ZJzYvxl9XFQLh/6eGVvIvXn5DPHZpTiK9RVoaCfS+sBy1EL1h219DGZxcqMayjdR6jkRXYeBxs8BfnrulNTb9aHDj2rALi8gZys9KMiH3jlkFCSe0XWoAk8SboXwtm1aAuXxFLRfkLOqSdlqn7y71Sht6qwPvH1Vx3CgSC/a2klq9Jx/cmbls5d8efdvoKbS02hswKOFP2q9Cy2WwE5JfFsRvoowiZYCp/OSIoAQtbA04KUP1ULwnG6VUBYg3bhzmf4Z+pmE9w3UMnRT5HysEbxouubSstbgxDfh9JG1H7n9xATCifiwf41hvLu9yABprxP6gi8X8XO/ca0+Y/KGRGzHrb0K2G1aJ58Eepx3mz7pu4+rrdZX9nmnuOLJQFCT/YzkhU+jhjxuYEzuD7up0e+MbQHeFJ8y1tOM+4WYVVgvZnKwva4qsch544DMFMwo8+oFLkRWPvTC2Wltql9nxI2Kl5YWlvYeta+nmJ38Ko9K1j5CFzUvCCZFlJoNSYTSURZLNKoXcpPJy9muE812TaS4FOW/Y31Wumg8FsdkwWJLwyT/K05hLtug9SbAkdRY5iVWaU8pR81XaUif31Ks7+/Dd0DyNZx9D05hCBZ+EIvBULLWE0CSgwuXZdDgfz1LJaDxVDYjiAVfV3rGrgTSTJ4FjsNY6k12TTyCa9qavGPtV2JirpsSDAPoNOPNYYNjxuQ6+RY6k5tVivse1DPzIy89JR/RKVxH2sjN76Wkor/pYa+kZMIOU9b0D9gihpuVwHu8xYlv34rY+GFLTEA6NtwJKO43nRXPnSV4sJ+8QcEn7pXyKN/v9hGEgUQlOqZPnzV32LN4+7hMbCHUVS2lq7CItFHgDABobO0IB8h7aa/Uj9QXQAiCHevGYFWtORU6EZ4vjy70HZ+YDNHQDpQ3ELD4gywM/Ddzr8n9P5QGGXHP69BRUo4lKMYfDOvHxRgFvEuJ9EHVvfO7QyB6xkHJxUtYQQ3RK3yBnNWODVyNmZ7Lj1Ita0ZrUn6eljdGDrunTcjYCCyyM6EXxTJPyk7efOyd9PAnWJGbbM6rTElIzKliNzQK+qElRMu0EbYxQlUyHO4r4zQJ2Y3pFakJaRjXb3iTmdrjHQZnundX5EQuTkMB7avHxFBpX/snEzp3py3D/9shbiDPQ8hoAyUZcU4nZjKps99gXeU80+czCLBFmEgwevFbIKwaCYqcDArlw4A2EK7D0aJZmbK47EaTQbUyogOrCt7vxLoQleq1XB7G0AEAAycAbAEx8SYTP9TdYNSFNX7E7rNJEWNEfJEvoN57ei4Az6YbPDYAujaxjoSyLr8icAGviZ97PedCloUt1TVSR2+sqqUo3L5ZXn54dTV3yswhpVLnVCp2D1glQ28CrGVb0viBhGKxqqTAyr5E8RWasZC0tb2ujpYvfQ6hno71x/Hbp8e4+UcyDyymnMRyAQJV2fIEm/RDAy9dO1v+RNcb7EHEVasoTckDaPe5iYOOd7rhAmpQxacTFbfwMRmFyGHq662afcT2p/rmuR0gJiyvkLIhK+b/B3rkDkvbC71z8dyf81g/XW+uDq4NrI0BZ7bUWvOJbsYJsuZZsuV2xGJCm1kBS4vf8T7aCfDvRlB0w/4pNVtLKIt5el/CdM5PkEdGRSEcWl6qhtAUGfw4dDnfkAkzsibaBNsDToQttrM1vFGdgRZW4uX+iujAo7UikIrOamX8BCroo1wVuaWBk8Qvc2kDP4he0rYGJzT94awNAijeQtfg9/+FWoK9by3TRElm1zcphtXpYbCTEhQ+sd6sa13+iFf8S/Cn/c6VxpW2lYeWxvOAdxceyj9cb1ttiZnxaXZ+2hrdtbbrGBoPCJ5xPns2zDarhrlmN3c5EPs/HJ7x5VlBe/rw8mWkF9a7L3+K9L+LUldfR1fuDzKzcobim2EbX6ypRwQDY9hls6+a7FedyeP0Vx1Fl6tlzbHHNR0zi3+ny/wvOdAc64DUi5vHYTz8FxqL+SWrYH2zjRKafbUyr8UO1HAFyG5ytd/3CZhajc0mrGyvTUVGXSFHD6aSAts/brF9388v3XuWlXqKzVZiUeF5ObkO1SsflK5zgdikkaEAXYr5tGZfdMZmFsbLuz7dylW8wsJ+K0tofP7Nu3c+q6W9zpq27bHmjA4Us4QJSqcSxbMzdOIJ0x9yxbugHncdi0XdiyyQL948NGj8Acdzr0JS8iMzPoR0iSQV2Jrdnw83Wn9vTIYZScNt023EXhWrad920ZrtGzZoW7tu96P6tJvFVF9hQR0f1LoZRN9bCHVwBZPaIxfiLo+K29uNiG20UbfhRQiAMKDLE7Zo7h3SSiM1KSHblVuXOI11AVUMAuO0pj7s4PBclTMKv08voy1bh4NEHhufNJcwB3bPRIYMKZMvTAw/gk7Ez1gZ0Iv2idcK+o+K4C8svLzx1AxCkI1YtdZBWTLg1OXM+ThKxSZlDPJwz711SxYztrQdHphW6658tXP0ksGRYOD4FiTM2N5ivoInyY5n2w+4yhO7dzB/QRjhBvhNMoo+Qd//X5T4NwJUiAerGr1xvAQRqohB6Q9n0lfMtUIDaUAA1LmTcVRsBClRhYR/ITcvWRce789KcOCcY5psRZBSS2e5OCWg6lNAXqDYQb8ApQh5i9jucVZjVmI/TVfFX3vfsy5GlH84PcJZQ8zTAJ5rLavvkvcaWiXt1VnUvo6lZt+t5baWRt6mVHNEI1Ms6KlnbcIzqh4inTzX5bfuwrN+XcjfE9cvuetvGMOebAnb8WLU/iXRxXwmt16xLFBb8PJ45J+3gqmxoZFx2fz15AeqDy9yL3j+n0vIcMfrf/sOBTjMx1vqP3HBZP53n9V1kkhvnOYk205YM3s1y12Nz1aqsjSBgn95h15ME+/XcHPTOk8Rd8sBhvWLkuJ4rgF+8pcrkhVrC4kmfkYGba5yERhdvCYCv5zRSAF19dEPHcc5APnYLWv3cWgaHEfnYUeVwGHCKS7/NjXMZKkAqKmBfXFz86cG9LGvPaEp8/ruuMypoP+RhkG42E6f8dIhAOMLFnlfzlIQf7WZNk+3Mopwha+6OyiOJ9mZTzm6f8KY6PfAGcfndu4k1DU3EFHjnLmJdbQvR8A6rvMuxwVze5filxFGjTEoklkox/GKClFRWJk2aH4cn7yXW1jcRk+Fdi8S6ujbi3DIcS5Pi2UhJMR8Li3mDYKDEd9F6ou6Gs5zLgSpkkkrG4Y4DQItgllLWKNbWwzJpazFqbylbFdr6GkZsM3OMbL5moBPCXWapQZCSkhpeMSs7Sik6C7fjjuJtkXxHCYLEEZ5l4qBql8Gv9gW2vnxnCQlhB7Vyc3uWo3ONcE2qFM9C0RYnSN/ReE+YJdHeAKl0VesQAEqoPKPbEiB4MsH9L5KmZEx6cLH7Pu/CZDDM1Gxxxn2TF6nvHYz6L/orKig5tXhcjqWiHOzKj3kaw38AV913NrsIyhe63pjZ/0ULv7PW/+uRt3bs8xQIgmlJ38UAlEgxMXF3VoENe8R+nx8zCXnuOBPWUMe/ADwt9u9bpJnD6HSxz0Ww4dw37+LEY2lxc/dLXbWYNuNr4PLMfzBi1Y6A08sUzdyT9deREog2xWM8YYjk2Pv529UZJ4OR8BgyYU4qIrH/urOMzVHKSOVKOYetkoM8zouLJidH6Y7d8IhKc/yniXFf8R8yvKZ3yKVSEZNeIYNokiFjCSNrjn3X39+fdTYZj0oglQ6KBIDgOMh6qYpWKMv9HoA+Gsiav/muOXUSbp07j1y4BtaMEDO2GZAQocYMvKOFKpDBH5mThuF6RevdKwAoFpBr3D+ounpcjOJO5PgNEBUHtlorj9sm+Y3ALeqta8DLQ4qm60lVm6TYYUtY7kfJZiAsBWZlisbAy2agiSJ7+VH28bWrxbwH1Q3yHZQ26RCJozJAMcfTjIIdzl38If8S8ceUiN8Lhc0cNqH1YLvsXQ9V90+a7crseDcNZGdERZZ9rBTBLEn3oYywVdVQekVimWRaXffQT5xdAB7P4eOAT4waorvdZOppl8l6XPb3om6XXZq7S0V1UV4eR0YhcWQQIvnz7Do15CONA+uWGrnUWSMUOquk8paqZkEGOSPjhZTMCykpMjiPVlJQxgTDoo7b+vbpNVVb7riNFq66NO5AQYlCmYItZqCQ6jJbpCvyPDx4INiredMaYkP1ZkjdAWd2T6WLI5TKKQBOLdx1UpB8XinTGPPzyc0qMP+e8dl8IoRK2/ChduB+0n5HjwEI0jl//KYCWFDpqsD8md9bMnVebrsTRAAfJnUllTe3CCn5hb0l9qSN0nv+jp0JbvJxK1kKirkeFd13+I3Hzs9cTzehDi6Xo6NBRUTlk7rRrqStUvsBth2J7vJR+GUqkr7hpTmbGvaPfYEZiaa59dEpbFrEP7Hp3EJMPr2nBNC4l+vENSIQqehPHpIBFTERVDVOTk6R3V/518JlBHy98NEnbeGXfU/JIFc8wsbdt2fpPNwC9EfnZE/ZV78N8Q8ZV1zzHB/PcXuZg08gP82uqH1Vlk59KPLtrUD4RyxqZxsSGn29bAux8fatfvAm4RjQIrQqnrCFLitHdwTX38vSdDgz+6QnOurMWtBw/n5A12eN8MMJqOY4hMqrVm9R8o01PLFOKibrUCKQXCYptsQUtNOYo+kHlzRcp7s0Nu5YXV7BdG2HehPm7q7zJGtGvEo5tRCzpiF3eQe8nXJT1DH/1oCebidYKD9aVdB5vZfUsxQuW/Z1uUCaFDGzSJs3tqY7CbehtaRaF+9qOU1ON+CF2b1ZG3xFYAuwBvQC6JwBfoe89hKOGmhPjW9UKSh25vu1Fng1Q+XStOQPNgf4W92tZNJFAY0Rqr6J0uX07Q4nxQK50t3EU1YnP4qK+LKhXHNLc7E8hfwZgJLAq8sMFvbWMkH9wa6+4Ue7GS2fFocXWzNB1S5oBbaHWtbmMFAKPgVi4r9nmDqM0z7eB9UUDyxnuumyeULmf5og8fHT2vBgm15marAKW3Si5Hb38CPk0HO2ByTP1iPByl25PStxeblzb3w3Jh+5zE4Wizp0NuhrXM2GNndABECYFlb6fhm3GxZbH3QqOviN9J7m9/xJZwLmVP2Kiq+bZO5Xctw9MoDNac8ccAHOz7ORro58IorN01C1WFRyXcfcsmXLx/++FDmGuj3EauNbh8JDe7c+sRm3a5HGImzGvMWwFqFcJxUTxDVUHQi2HnbRtWcn/KovuyK8Zi6tHFWznhyMDidwFF+bhIqU/KY3EvHmN5U8G9Qfit1AlZTJ0jG0nFIQwvl9oX9HLvfkbzFfWN825HVJDicXkwopPEBvhmuzsshYRa40B5WaArLbpzMWN4YXAyLbk9naehaalUJOzo03p7UlMTWNrDwOnJ2cHWcDxJEyVFglu8lidV9qjInqcWy+FBZf2z9UPJQXBGgZZPLx/N7FrVbZdgNkhVNnaZwKFR1M2j/MqDv9PDNfQqQpLf8jCKjzBwfrxLMas2uMmrIihrZWWWeRJbe2n3scNHPyeqrO0XQsLxtptXYLWHw8OCi83YFxgHN6ssp5HI5cVsVMbmxYvR+6fu/t7R6E8XhBToDdagOo/NAclHOJ0o6UR2cFIoqxlIIP0Hub8WUtmbHO9X2NsiYdyDUszX//BAKxFcwb++5ent6fht72duLTRWZ8/z+oLmARanrb0icJnDJB/40jz4Y9yw4mZwqfguncgirtIVozJOANw8PNb62ShqWNQl2/w6xp6pFVMjBLtWgwCfm1Jg671sAXNhhsrKQjUOEOeEpnIvwIkJd4+kGUIZbr+/wrLw/41fIevNVP2BU6YYlQCA2aKs123HmEEiBin0jk9ISKprUeATzIs2dshnmIaHNTZXKa/X9+J6SITuhmCXgUH9vyHYiEB/9+zo7OSslpHlwDwVga7hhGsBIN/ttgjFlvSYmvWCjbti39WdGnZzLkijG7KlsXS0mEE4UcTGAMi7HR9pM+ul/6zeVwkCL+0iD38AN8Vc7mgxX5Mp6gVlZMOHxV58g+uyerlkZMlSZ4K7LtmS/oPOaZzp025CA2ZFiW5wN922JduM5pUrOEtHgEGjProRJdbQWBTP8pBfyhY01Vn1NZUyuC3AyJ1kaAyLjs6jx8XxO1BiSpp9Z9iehbfVtqYluYF1T0yMy8nMhivtf1yvoW7Tg24x2uOGVoxXXc9HHkFrGtDEwunqJkKLX4YaTA3/w2eL2CrKDj6198DCqfi+ueSF6R3TeJtMYZwg5/Lka499/2lf4Zi5C4gaye9HZarPFCmnqKSAW8NTqvZDRSVQ4iOxgWGXl1h8oj/F6J2BYVZCvdugXcAhnV/9mqSJRyUgUZETejVG+3hS1Zwq8FQMP+4X+LCYiHR8BOHB936b9eb2OjuvyrftX15P5RQ2Vx/s7QF0FO3tFDX/i+PD0urHVtTtU3e6P2pRI1+a8/RH8D03WlBKNZotZtOWI5rA7U9LpFQSStnGifWChI0nP8XGb2Z+LNq5JTtfuM8BGmP8zXA6bYQKGI/vfnSh/Xl13R96A+f9mm12f9gi5gNAP9R6BrlfCSB5Srpt7haMXwDsSo/aWQ9MQpparwHZcK2lK7T0l5t6fJXlQ49ak08k8Pyvs8ZnqjVIWXaqN8WlnPhbg8vEjFAjqpsJJeEuqKMit/uRHGiznmmEj8vBqT7ZbIGdfFmIOrFIQvuKLrzJLfo5IVxRl37dF+aUhOnQ0KPRc3srztrn6sHrkkZBhO48cEmszOX/Qub77mVTP3RhhnZ8U2qwCL+Zv33/l/kzyNa6F20DsXGHIufuT+tpv6cSiM8AIJ/H9OYoj+xvI30/TSFSmr/QRMEHp4/HpQ2w0l30zGX5H5/9dI6T+7OpodtFPhpnmBoI6zie5YW4p1mN6CGamme0ZZfWiusFcrLiuX33H328Rsmc3xAGHMepgeYIcg1aX9vI7FcXqG63/oG7gXMjY/tQ9AZa+HOC6VO0otCRl/gfgXGo+tmkZ9h9LsNWdREpQhEQFN4lBxcg+KzNTZCH2JOJ85ARuYKEYSHsQPqYkzmveIm4gEbhGLTJE3HfCUd+rTi1JSkzAhDvRvcpFPnOBq1McuW9oIg/1Z80NnvwA+sSkO+5st0UHtZ0JQa5hA2PEKf3RxR7oLYUpPQMMvtaQw39L8RxPos+Z+VIymZWkeYqyqYRcyyxHG/zjJg6qXMXkMEHpEg9y+7Mo6UYyvtG9zj6s9POmW+O7uYkVK0tqmoDheLBdOjfllaKpoSiQngSH0xmGHiuaZPRnX37dkOBdE0T9pTO8SJq2Vljxw+fZutdv8UEeVH6aV5nD8DnhIdjHEODSOGqlOxatSwNUfgvHwrCQZ15qyQ7Gxey0K5d1G8/JjPj6sKDXJl1lFPJd1i8i2dc+Hi6TAt7Qn1SXimk/UcYDb40rY2ZHwsfT7cxSAH3OrMT+0GqYUFyRIcvJzYedNGEyrCnpYDq3gkmmmCNaQziZR0issHI5Jzy9tsCGXGexET0yrt5wLiB8WkXxTWF6YAYqmwsZHzlpGdB8Bz6KQ8HPD4SD+qxj0M3s047xFmneg2uCzSdYW0x5a2RyzgY/r2f1pPoevY4dHfBtUcuWSgiANFFE2nd33SIz4JsrrI/9eXFiQkhrA0FWFhVNYGoZdFP9laroqI59Pb+Jhv/YMRHVGpMyJ60XIDJ7AQ389LLiee2ura63npCenZ0Do4Raanp4KAvVXOAyLSISHzoINLnZmUnqCIFeUlxQ8GrnuLGgTMxXFKfGyPHEugFLcEG/ZoRnnzWl26X02D+BtkyoYZguHXXGaVtw3+3Hr/l11xC1+RETy1CV5QTpIbedkdHUdSEruOMgY7fTllGqZTLzelwXg7aNNJkhE22/zgL6I3SYAxf2ar1Lby5OBLCw9MuLA0MTfYxaLfQTY43ziLYJYP3vn0PynM9YAiFhDfW9D3qTZfndSmbALdBtLNv336A//Qbz7vLePo2c1xNHStGp2rYpn5WD8jT2grLTXIK0wD29HokJXOCHjdAdJwE/eKdLcAXFEOZZSUp6lBCYwS2SkGadOQQmKs9pgigJkQIX4BQ9jhb4bf7sgC3iO3zKfTM9of2I7JrWjwfTi+EYy3hHPKc1H6/ImGExB5ElMzGl3v9qClCFJb/o2NsfIhKBDko35z66kz2dE4IaB7ofXf2dDMc8jPxhOS+1mA/2BM0IfpDs8eZRKkKmwI/x4DYea1o5OfOqRF0VNaOQ5uIDosgP4hJh7qrc2/qy4X8UJYafo+yyN7DJzPYLXE0+xch/loJrwo39Cl8APlfiCP1BgYWI0yzrjNKWkys0RX559RKouwWBQWNv6dYrQPYqp3ZehAEl+6S9lwMLkaKZ1JpAxeGkbTx0ud8dfc7NrV6Ot/7EXPFGMPKcZsrnYQnmnV06+vevi4ABMzusNbspDVEvUdynh/1KV0KhAOhQ0nyyPBLnPQSqDpE4qv7SIQI3RpCLvgIJ2+KZnxu9UWx4gDcqqrmGzq2pY7OoqTrIkvDRnVSWCtZxVVf3IrbKC5l/TNyTSJuc8wQHhjdMJb+M9gSncDmMBhbUJKCzM8wu9gaS2TwXN+PDC5wL54yKTgfT1ma/4nZ1F1YjspeLqj5AfInVnsaf5/NkcUsI+dthvVy6/1laGHB30fCUK9Hcb3ghyhnkJuCx5FCzKsRmhzFPLvbg3O4kICEfcA6uzfIs/XChGQZ1gogDSbKtr5tESFtlgv13l0EScss0y3miPB35vMVYIWLKI176qCfO1wS5jLxPMZFeKa0q8asH7E/s8rVgpVc5c6vo46cE9PHNeIMKv8NT9tj4LpQWPLJytq21nJPKS4lkSi4KDzrMiuKHOjGYqr4hKt5eWiBLB+xSEvgqa308M6B1c3msfs5Df64YvcPbsPFGO/EFfYQeRwNap/wLtrDga43S3iR0OhSdHadJw6iTgibdOrO4AAR5fC0qSitWddmF2/xZwFOrK0AoL/YkMD/GkGqttfR1bKEjAXkK3lYxfx9WlLkL+dUkYY7geb/s7cViusNkmFNps1QKJI4TcyhSQUD6MYznnzCfjkNmuKkhtyzsx8EyCsqyIzNeGNWTePa645pP3lZUVV7w2Y3gvAa75TFqyqU4uV7dYq+7wzsiFOzQuhPicVSTHfRx659TqPPytr/htoUGzR6nxys+QImjY95yTRguKE7X8+xd28HrwqW3TkOW1qdCoMQNz7gaDMAdpGo6xi3hTmdMEc1vdV3BPfNYv1sWpVS+SD9HdLGGD/AJqcmYBj0p4rOPVSEhGUOh5oJp5FCcPNLAQ9cnlkpZgl/fbsWhaUdiWnYuEfOPOF1PUGc8BhtzC3lTmKnmnKwpuiQb4x3L2JyBlAgBhQ6Ut5O5ZV6LDz2VfFiGfzmNueC7X/B1UkPs8xH6pbAQ99f/pLFCxzDQZ5lB1vr0pl3VITJGe9pcmQ96XmdZ7TRkTsVW4nn9GYCFYd4VhnXNVyD4k9Y8cIYrou8xmnQtfuPBKMpkNOQc4hqlMz9rkS9krmOTyyqvmpbej/6sPMPRmQh1pvtr/hRrK9zbw89wz655JTpwofwWPjgU7gvVPMZA4V4h9+x9z2CnD7tKJhbb9ledscFKIcmLlatVb0f+GBBrcyHlJ/4Qadw3ShDtWKa4CQ9Zv1ApwYUuzAOLOEZpg//WkcstVBKOMVDc+hxvKX8OjYic5IaENee6Cmgxwt0IzwYZBZh/PKMoUM/LLN1A1RY+fuHfKwVViRZeXyR5UOPWZtM+fHthZpV/pyeVynHm0f6zanyXOlS0gqh18v95KilvtclJ3IXzTtyLTgGR9mSUt8+ri1A8VvRfRLBpnPlmHPJq2P+TEa0GFUtTjaRbzCWkDCEWTM6TvotjdERDvYbj4PUb62sC93HsfNu6ZbOHNF1dSJ32tEe6c+l+iFb/zm+YjKRlklZ5MM0uOKOy5+kQxqymKjKr6bY4InBjjBkZ3Lmr7S9OHveYvnAlb4Gab8HNvY0qP+xwd6XxHDeip/xYZsAZsPrQrP1vqa7y7w6u4YdFQK4/LYCTwt0s6zUoVO7jBJQEeLaUhru1rsmngv/1zB/4mHt/R3d5diC+8CWoGIRvzR1+RWqiNizAr4w0WO8UcNy7KPNXtdA7qZ+ot2aKjgAtHEf+jggGZSvekWisvg/88xx3Fa5W32dbkW228e7U0TIWYr2D7XtXyIelEBCzWpW5026WkLLU8CxwzNEXyr8rYFA+z8IgyehNnuDFMQEb7Fd0RwJ7mjLM5ZKu4Y1522/UcCoPXjd4sKm4qrKzVE2rtqMkOjjTnWXiaxgZ2dR0irrLJmdkR2bG3XFYhIN+PGG8L8PWSoAouiYm05MYF8g8AYT+LtLVVgv8g3wfWcG7MMni9z6S2fUurtHi7T34I/OxYCMy8vk7bLjFKLpRjlg1nx7l5PbJHzw4h6XVvXIjFmTq245z1YNsaZQoTzpUwWzuZ7GUfuQdy8q8/VXlteJqu6odX2LvFWJxNZXIoz1knzHxl265NXGxwu2Tf/r2ShrtqvLlyH66zhp+dIGnXJO5sdBORtCdkCZ110P1YXAMYjkabB0k2VbDZwUjgZ4P+TFbWoMDOTj9/P39XzhIUhCm2bkSSOtihbMvcrA7bhbGJ8Rubxsx3r5uhTBjvyCvyGhp4vMaD0JhoaPz4Uc4jZsvuG4j3R00bSFpQWmpSWlpwahr4DD93+8nEZCs/zUAmgGRd/fJlZ5dyUkOqXLq1RK1qnE5mZr7ZsMKZAqjf7gOjUD43YhfsS0p2H+4+NMvY5zOLB9OvB2IA13MP9dYqFw8DY6t6uKYtVa6eesS4yrp7MZtWXMyJ3OIvmwCagHDQDdiIdGTJy4f568R+2qXt4NWr+1THGBE0RPvT69q/Hh+xj/Wzj1i1ZxQlnpzsVaM53RweVj2ory36+M/FZOBbZIUewIfErMZghmTcIutYN2WtnqeVCBR7r23yVpwKWgoX3bAednnRsaGnwnmMhbX4t//bmzlY4i+zGs+yOwJ7wl/RRNbu5rWBBL+/mg+cnK9Vr57e5/HvRvcdq19vMUwg07FIXgohvytIvp/FqbCDlPatBq73UlJ/cj2BFywq4cVG2vAZYdv3Ukfccdoztk/zfOVK0GZkmaQoS0Pqlymn3AMshV6FMJP6R4bDM9IGZ8gFsjdlqOsC2KB9fdduZaGfonxpwznzY+cH7p+YPAMIOx9/n7zwQ41dRl0NXZe03qSp08zYauil4AgOOtq4qZkGnVy7rdp3zzoW/fIrnP1fo/9Dvmy4720VB1lkXXBkw9MuD6N9r3ZnOCSEbvDCP+9Sm99TNguseFf1TgX3zYnRUegQIwtAi71SNHvQeI336LhLCVNn1OiVzYuQLGxVkci9PHd9S0gWNn8f/VMNbDl/BaTKAN7XH3ToXtiQ3KAtrH3S3yfaM5ssdm+iWHhfdL9Y5Ol4ktgloKfqs05C/O4aSZ60+mbV7v2z1Tn1vq+Jgw/zn8h8/dXIu0tREJVmMbdPAx32LSdGqe+J50Pzj1eOjZ6uHsvTzO16O49E9oChx1wnsGfuxgo6zWgASUaZlwNLG0tLaohJ8O6txJul5Y3Bc1KqJAymSFrMx6ClWDSSsu3Jud3ND9zHsZr8ePnNRwj9q+8DbK6B5vMop5Cl3ZV3feVz482yXvrPx+azjfWd2gGaBcdiPot1wk4edVTYCoi4wpjV0j217sF7xlfrTGvHV5uap1YTsQBKuCrgfPue2FO7d5ZN5Ey1okuocq5kquTdqjHcSJu1LwFunEGUucmZppbxmVK8u+PTTc1T0wOsvzGblFRKkSjqDx2oXkIRyRumNXykUGL80C38WtYDVL70SmqP8Jv/+VMeSvL9hs98RPsNqNMnKinZaJakQNRGzr7rKvCHM1oZeMxbsmLNBlbMTh3tnSbZ0EQwpWD2iLl9KSm9uff1e8Z/KDiwYOTsjSZ6rcI2SpZQxOQnMQ7uW24U0BrhMycFE4mk4Bj2iBZYewR5pHHWhqb6z2FuhjwysHjojcOZ6fEmFRs/Pl4WMGb3RZnBdSh+uqg+YDZZlHmLRlzLLaHVFP2g0Fo+ILZD0dCoWGhrFE2KLkpS+KE+flEdx7w/AQ7z/Lp0JuzymLMiSlZbLQS1Q37tkCh/0BOMyIYrUnKtcjTX08vzDGR0ebyZ0KjBwpv8rCV2f8MtQI5ZxE3SUm9dEd1+rfxt2gYCftXDsIxTuW/SzbOFCBaeXU3azXDzq1nGfzsXhua3Rtx1WXNGDbvd4xJw698ZcuFlM5HisYJf79q/rsz3n06RMaCKUUr5W3Y4K/6mjG8iB69RZLHiYHGte811ZL7t9BPC4OqFP/z1iPAFrTmHngVLQ5CDrvH/1pODBzLfzwT+RZcM+cR+hSY62ycaTG3sF9HvVSa6yKok5S2tMVnyv9WgsKTWjUi3TVDLLwtDFP/eOH50RdepUxtYgyMyShl0CdVVvWp/HSBUguMyY/fVuqkcrUh+zFEJE5FQYDRdR6nJRDs0zehaS5IIdz5iSDfcmsooF4Wk9tX1ACSzd0RF1m3X1ypiwyYbl8o8TFYTa2vDEBFfWdkiI7uGHk5jQkRhqYP+uXh+idh9tSjl1S7MNl/oZ3r50lrUtMbgHlwk2auBT+5iITIB1ub3yXn+QskWrS+IiAtSb3gbUI8gJKl2c59WpdCxZTr5mVntJ5BdneSUBgS1ICCqOe2gwABLkUvLgQmPFYs5xHHsBh+TvLQfQ3YMrb5ubBYKm28zLXQ2M4D5VfizlKZ9UA37S7KVooX2wbKVnoU4omylZqGMKDeVV2gAODdVl5bl3FRcWsZzU23p2R8nfORY+9ExbNFcc4uX6eB3iapwjR81MrgpPG1z1kWMczjf7tgSdydH/Z86DP1XXW2UJyHyYq66GQt9KxUxBfQgqFVetqjIkKioX6gZKI4c5xJopf5BI1f70cFhF821tnibDl5IVEaoY66iHpG2Jfu7rXhV2AbvhMj21/HqeHT0qblolRdE3RghkfoXJxBXwnWsOIgg8F/PN/WdNfz0xrO2TBEjJTocxsnW/cHulKLRs/T1lyO+VPDo9iUJJFwE7m/GQIb1Hz+Sf21gcaEy16VK/kdtr/PTnpyTkzCEDdPTvcvBQkoJdYrjJgwdBfkFDAweaUh8BcDIbWsmZ0L0dBQGggGnj6+ykTt2ehVYMijWZTwHUNgX5z1wxYY9TuXtH5z9iEYOmiEFhJlNCDmxDnL5jFSfioZUtmHYZCiefjUkGjgPhdisE6PvFMQmQalXl/I3FQgcTS96LLaZL9mXAzzVsb9r/2HKnenuyuEJ2K1ZzdjuY9e3Beh5BnmWu3ERZns8pxiNOx4LOLMG9n0EdFnDmHf02vG1xKKR0XmQ4xuQQv05Ou8MbCjphxBS9/aTkA14Wfwf8u/SxKIWN1nnXSE7N2oCyJZDX9a072Zvg0tAkLL/5+R3BjYjwkeQdarWMoymQHYN2YQgSlq0yZoP8ezdJJMARoN0LGgeNuxr0O46OwCM+UguWf3cf6t5pdYDRFqxinrr97BfM822Vo7RLFXrtryFc+/+YbSuN3/a1BPVR/3S+wfV0k7gFuX+imjN/P2kghtZDCt97QkybXjKFz30oBNC7LL+4L/twxfMFArwiD6YH3ge/FJDxcGaNJWF5TgGHdTpHO5nVlsRCf6PmDGXEqWzQq4UkKYiitgt/kJOfR1KeynEc/qnLe4RmyFTSs2EmXV0o4NNV8nXRnr3jMTp4UnCCWjlRQpJmnc3PzrxcC8+nyxMhMUbJgxcW9sYyssdbmNHpCDu9y0V9xHYfyvHpM69wjhBBzPYzYSGKO9u1ndCXB7rpotKg19JlMulFb7lErsKXw0Rxb47coNdgCZrWxhtYL0kQxLs2f8h7de3wyqR9uFoE6/iRFhCx179p74FIbgd6pH7BA0imrsRr/nAbRi1wSpEa1PmLvYQ3M6qxuC7q4aM6Urj6GwQgOoSS6pLoDVF3wmyh5TFk+5qEXBd96pFeYKp+EbovFX8lPKyLGP7nn6uheO7leSs+JRLsLbDy/nhdoRC/tluIpj66fCp0yb0Md/ejrKVX9BCsP1Iq51llaGPrN2qH4qumBaycT8D4ljOGCZU2LVt+Go41sjfqjLAYy1go0bF/a6BTS6xqJxWx0ew2JMsblQYofIk96hBGE2BnA1ytJV2fZRN8NsUt4op92xIfCQWtswbtPdkwstgJjiiUxWwXTnO79FOUDWPBoCDUX319Y0EP3CLmSxVfCXWtbYY21Z/xtKbbLpvmOnWsEAZs8o4aGSufEH3+vUnaNj/LK/a3fWHgYwjT+EJXjbGiDaK65Tm5AcO0LQdkLroDQ13xC8dmpUTt1qENPE7QHQ+McFKs7geY6zD9nitf1OJ83u4E1zNLV9aj4ctNrYyMfafhCRBjSQsKx2W2j14Q5pXpV+HONJ0wc16YV/a17duxPJXyJeFY1UdEoPS0/4mYJ4rhLsidjwsvjCm2DcbkcUo1R3Zsikugg7d0HOQrW1tg33Zd4ifoyf6X+2wJMESyjixOYEe0BQQxsxvKKuxbP89sHjv5KUleLLX+LvJ53q1CQ5LrB8yVCKVjxgnUGCEWrEFsLZJIRnK96UFYXGkDpx+e5yerrgz3YUwbgWqTeLeOnTrdu6OrV1sC/pYflgsYMXZiT4eB7fnwTIxIh6rjT+KjB+0dOtajfG5HDXY//KphhytpEia4SqTf8qng+JimRILCGMWAvr7cG1MdkYY5Zai5UGAyvG02pbc/RbZfIIrxUJELCyO1FXCC+okqHDovxxW+LG2QWyQN7n5khAwYVR8ke29CYmw86Z16Bi79rV5lTDFKtnPw9Lk+bHjHg454bb3WBcf9yHMrzD1G9SR7L34sstJJ24iv9JVICBV6Ds3AjJKNL8vSApskgyte2erfcxCYbdbfoFjWtwGhvIehmDIE7yOaSVqOLhK8Yx9he525CHxqUzE6hwEO3NfaufmGywYDPwwVFezeFM9+hm9otI/BdEpyM9NoYYoXP+xL27UW4obVvRQEAOuSpjOEe787NvPYn5WzKkB2lX1qcbzyW7t+0QeMg1gpsOyenbGyhiNtYT6d0jdua7HeudHpT1OztEPR3WXY7AJzcRDPDGR09HcrojpaC5XuCTenoBxXY1Kzvgn4p8QBPgn+B/ftZBOXaewTitSNYik+oJuRLairP+55AwSzeJLpfD4IkYer0bQxbSZezuqqt2JPgvqw3wQ7aeRNLaATGqi2egcPuDec4SmTL/FI06UfVw3EvkK/SoRAV7992oWKF2A7j2cFkAkpf+N/jsRAf7+72/PX4kGevb3F/0eo7H2d1YjTujy2COnI7ntEa9d4LKHA/LrCC8vL4L1B72FTb0vh7M/7uGqGj7fUMLstsvoqKxIJ6ZQTKzxvJTWnlZXR/M6Hq8Iwd81OrLakzZOTe0FSD6df9dCGLxzlBY7mEhozZbs/KQ/ahwchN3SXX2x8kKB54YuD48JhKnjJ+aW5raWZgtmednT8L+SJgf2eRkIxNIsy2u+qaDpUWDGJKeZU4qdbxjmx5Ea3mJvqYSv8oedMISPG5biHfU2FOppuj1CwsZL1XDBHBj7KnXp43lsp5fWhNZARLbusNm4mRoymJiFXnM7qWiL3TkUhJXrrnWudmoIoh9KmvWNu0Vn40quM2UwOgpKhEnSqKtXQFnm3S5RgdxY9CH1RPThn0YfaB3qHehpUT940S2aCLDb6UvMz0SfQdogKg7ovrkzSaWdK6gq4v13gvBvWwwQtsjkrF7q/m9k3wP0w8A2y/nP06SwBxllpS8yUjjv/5lJDnmYNlfGGNrBX5lfC1pE+sAZWDJ/J2SPj0/NHnDmATzo3SK6z5jsiq+YdLr7nquY7gsGLNqJfKsxWdbmh4JzwKTGdDnBz2+WACwwk6+//1u/v/Jn/fvqt3+MlZXfDJE31BhHtIAvtw9QY53C+Xx5E1iZJrT31ONwffXtBEJvc57eYfOK1WkHHQYKWcyQn3bUpp6wo2GkXEzQAxEAyEZVp0F6RxMlugkoKuzQEBndJhA59YsFamLJjzKQFWD4f5BbOD+V8N7z1i1c0a08qli/QLfyfNcuI6PmMLZhnwNv53E8DbE8780B5/M4m/1lcZyFxB5VBhRPmA9TGeENpy2IG6zIm0CPox+pp7B+JKXD7Ed63dxzcVxTfyqx+Kj/m4PuboFSTXtq01rCvCaAwHAez6OphPf57zLRq3Ns0VRBvG3hbEJseadESFGYpioy/B2I7I0Y2vGVxgW41Bhp4jnzcqQpmgUvRuWxnJxKeB9467Gu0+PZVIl/mR5Pvm5hTsXyeN3CU93Khor1JbqVr2WydtkWlEQNbNqseYu37WTUq9uZoduV7OcxpZI87+EBZR739LJmo/ZoVJPnoBiF2Pt9MgAoj4l1v9awHTcGDqo3CwzbLmOwUt4n3+VQf7mkW49mL9mSlOBeVzkbhewTgYTWC1k0JwDC8RexeGwAWDtRNILxTdRdA4N57Pgbb8MI33LLaBj4nMitY2Hgy+DtZII8lylPvijm9oky5HujzBuNGFvc4CMAb0nxwiV1X1zAi8XN1XhmEsJ/tqjUQovY2WIs+J5HlulJS5cxWUEUdqmT1TpRLQ3Umv99m0AI4bAw7KMVXgBapklCObSS7dOe9MbKCj9Z+6XBD89UJnv/mLYe9R8OsttGbrV42UNsaNmLP/snlpDWDadWGTZFj6dIj2dFFq+vibJU/3jJAXs0fsnAve6/8JguK47P6jPRLP64l0p1lzNFHY9qBJ5tHhAY1mNx6LGszS3cnkp4H3zrVt5VrF+6a5efscVxrKfpqafx8+080jUQo7x3Bsj9Umle3OkPCjc1ek8SiuI+7Y/P6ZZYfAGCHN6NZzwPzuCeluqh9lgCX0CmZKW7t4VLtuecwOHdeFJYzHvnu0x0L2A9EDFtW1iVEFteJNlZSXIpc/lBGnHfH5VvWdyaslV++ALMB4IUlOYqYqSQnGehUoRmXWzUnbG8NNiI/cq3HmuYbmH/juVVNqhbuRhb34dFfmFybqfIeP7GcnS7yttpGkTpaTzP07xnLAPbVGHwQvue5r1o624eJ1QVxAJwUIUJP7EIojmqjONY6myu4M32vY7ji/RSSXq2fDUTSjUQCAzrFud0C87c7ksDZ4mrSk8GA0FCMLC3OoPhPfCtW9mQWp9m7+NvIrZ/nmjKungIxtsw4Fsez9qphPd8LpOtl2FB0dQQg/S1MQA2lPceV7E8Jra+cGYefX/BYMX+FZ28B6t85zd7GLx+BI/pU0Zyaya4TdFTLyu9CwE0eDfxTyHYT5Q6f7uW+wIQ1Bu65W278jyZdEF4vhH7NleJf27F8rDE+iyrSxOBkSP7F2Uyzr9OP0Q0+/ajaR4JWbI3mYbgHA3DiFa5SWAFwvuq5w+gAIAwezgXyXqQl9nyeJGucIf0q9v+GwAhHHuUG/UPqyI689cYpsz33WQkScLTKQuoXduytQXgcdXeB11jeQIRvWGi2SBNxjz29vHRpYPSAffMdaIe+pOfNQv741n4YtCto5XZJ6gFdDePQ4iZJ0km5VZqt8sO2odHJu/mqhxpEpQipEGZ8S9zqZO3U96Ee7vl5SA8jnIXLWC984RcGvhAshuOklZXn6hmQUJXzHfncui4+SWbxX9v8BUVl4aGFLVgUfC/YTZv+HpkgxuwN2K/1FUsL02s77KdvmHj7abxhG30n89RwUzTAQjphDrdWFMgd0vR+M/zB+XqwQN9h5xlwQzqhebFkgjKOqUe0VXwEjsaczQu/uh1TlDuqF8N59wrilKatxiyMDBBaa845PEUxY61Dvzt3fx8UVtWzMwkIVFemXiPCvYTTZv9yHLn508UQl89O4yZ7NGQO9RX1FrxYR23vPXrpwkttSqxUGGeSQR2mre7fT3U7v+BYBt3/O8eus/7PSj1zFXM4bG3tTr29xdUHBbzZbWNbtY1emNNd+MG75b4/2DV3XrAGe5uxH6Rq1henFjfYVssq6MZ8sgb44VnqVynrttoTR/aqbZM9oA21nPs0S3eyGBgbJPoTkbhIFBjWQi3GRr+4qbPlDLRCWTLGR5NGrbgGgA56/hR7csVu29AUtRwRqdN1q0V1uu33Lt+OJi76/ewVzQOk60l+Jy+DUdZkwXUs6L3s6XOLLZKOcVONm58vi+HNO1kobEAYtXdZOO4mjXLtLLamVDGBbfX78dTl9dS2OvcuMpoqfrQYsy7YJ1USWQu4YjXhY2nnNLDB9ShH5blPpnO/QHho3fouESXSBaM6wrEB9rzZIteLhDub2HJPNChHYsjqey1Tv0wLwS6/rGFmcCYKGpbxFSSLBMc613Yz6wWONFzvNq1IdTJZB1Wp4tq97Dw7EVtzJN9DR9l/bc0F1RwvINH+xGgd2S13WXwx3uQjPehRz2IiVjtfGFC/JclCOCPwfAKQ6BJhUaEGe5uq7tmzGq/y/Md2ZgBpeeYqvX2vO14offPCdW0moW5Gk3KeOTcHcxxtJF7Ro0JRLAHYpPIQLb1ITE+I/l853p184nmSRTuk7Oj800TZOQwDiIvvdroueZH2XpJxWc9KN+1/dFbXsC1x8RKf1GNhBag5H6YX9WtyMz3PXl/TNHRft3MM39zLWAWMJvNIm5cBEtevCOHKadOnDeHKbG6QOE82Jbbl+DwwwCZ9trw/w2WA6qBEJO148NjdpRH5g6UCCHhi/uOi4hFDrvsEZ4EVWj0RQyYDtNNvDZPpdrzafCotWCxfOvO1cNwN1MYdLssBo4yLrIXxBF3qXhKT2fxZMVPRxEom43HtruOJcLGmJ//ENcfjL9fwcKEbed8FvsfB54ejl//eGnP6mzwqY35wwULOk/P9/vH3eP4xikqHvZEyi+nxy85yIdPk3Qd6qni9CN7WUZ5tvlz0qkX+IIelLx62S2piC1ZbXo2gsKTgYiUN0lWwuBn+VLOkX5UeQLdSfmnwv/E6sHP7stAg/5XO+xvka7fciqQ05b5Na5L7GA6cddL+bdiJIEYzHffzeykXeQCfzM+Cr1tA53fj5ns0j6V8jZfmFl8T5UDGZ0v2is6gpcIre8rW7+ny464FHsHe1jiHTgO5uTDDGuz24G/vfNMc3ahZSlvV6hfj6BqX8DXPXhqB5hOe94DvUzhiuuYQm4R452f9ikgl+kE9pynPI5vxJcfRuCWVzSJREBwYfYHZvTZHNteW5xv5XNbGO3l59EszAJC8R68wfswrh5E6AY2XF/Zb8AMpRgMoyokEjS2Azn3GxnTd7XP2S7bFBUC+DysL1LEmv/PCB6FXGM49ODJhgw1YpP2GrbgpZf1bC/Zyx+2OyRNRm5Ak8H7nMSW2OPFP86Xf5XcWWmvKwmu1vwyhgMPgWG84yFNRvL4jqKXyT4R4f1k3qSPbBeTevpORFDKmyTmBz5z/yWy1xPrx2NuuTxpWO/MPmLBF4OoELBYRAPYRO/4wUwvat1c+kJCU7hM0Z9Yi8i9iZUkDzdRGT81uTgBcmpptlcossLubRm4BCRZQTjXdqBW5/kEZfEAv/dcXMbXn7jbKzG7tWxWW9xzX1XAu2H9amsXBZevfllNC7S3ifNPwR+pn4/CFgUBkD8yh2OrJb6EypaH1TKy89bird9BTqh3wQ/shdfTJRlnqh1EeCZdmnH1t6Me+q94RJEgSGjQ6AoK9y8Hvgx6lyt+OFIOVlk9f77SAWKq55cJ2JNX4Mpk5kE/hnvvzTHPn+RlAvbcY3C4N/G84ul1W8FGTbzURaPMSIr9fOXN3zDXQhgraYhs+Cg3GrxPyrwRZNafhHO7gnZ6MbBytbLGYOAnrnP9VCMwFm9wvrnAwIPBCPalwHN/hPFuJx/gTATEeng3/HAodKluDIvBjdu8Zd2uRG7HZuRIU2sM7hTOOhdPb7VSwYvXf3ozKHn2MdjNK45K2ScErXZkVN06xWGmek4DsFffnf/gTPXS1MGmf/sCJBcv0UDeW3DJjy71BE0O8YEu679ND41jzZ8HdZxCXSiLV8XJZwKo8AGcQhLLkbCQl4RL8X9zYQEkCNenMuN1cOzV40ujC5F9XLqkUXidxALeUbLe9OZHU3qw0jBNB03UDGiko29+nq80yGMif6J5xQsKqiwJBkSp7pk/Q1DaHAjH8WxK8dKj1vOnlDtQmWxNi0Np2upZ/6vCm3cf4rlD+A40zN5LVtBYUn8C6EOjLwGhMIAc0/BGTrarfQtAkhJ9CCAlJQSSQC67KLgmuqny6YhpiyrjfFc/nsQFkUe2xsyOqaH53d2V8VqmK/PDhebTV/0nyUj4CUuRF++fUfPL1yzgM2U6Z3gii/C8KLQdOUppJ/wf/OKvDJ1puUC9ng6sGij6F7B4UBHM+ny1NQSl+qsVr9Z9m2Y1QVl061E8WeevSzVoHevaIs30mGaJIVukvuTAwulXGhX7wbhrnMFzmT5sMx91i86QygrEykri1y0Wb69AQc+pK5O6H8XoUNp9yhrF6tFe7I9OrFYocUz55WQ/G0zjJfTNTq5iLKX8ZlKWg7fc7cSbnl7dLE4p1MNkL518xO4xTpxd9Uyo0aiQubLvuIgV13fc/DxismxhKmJdHqpOsTyih3VdVfi08LWMsYPwWuWO72f6ZauRSzl7fomXvZk8xzvcPf3eSufbs953zHjfMdtN5rbJBDRZB317ehjt2cJ/zyMOZ+howjAYDiMgCUbB6CtjOjeKVfi1wsurTbiciBrukWE/tH0RBQA+FexPn01+JhPelop7jfM5+HZUAADoFoo6dk0AmUcpc5uk5favivUhsf29oh4NsqC+Ef/wYFGrJgvAGFTUXbh/2d5r/xOgn8NV9d9O1I34+cf51hedJ1T1P147uPenXlEffZC0ZeLHyx45y33/k7Xqichs0CFYrPovNZ1YMAHW984noOKXdu/nxgIY8Ppr3Y4i1PjNMZUzx5NL06+H1fJHzmwR2J8A5k8WR/26JzlNv6t/pywz//5xftqD3x+RT1xbnmM5nQt/VDn/OH78pPap/cW035Y+41Tjv85yeUWSf2DmASAByK2uzYz9rHlspxJA/HUNhw3wlEaQH1pgFxv61dBE/s+52MYX2fkGatFkfQ/Ai3PAJYTLo9+lUi69PNMpIU3E+EF6VVilQ1LQsAtFPE/Mkpshna3q3ghfqo4krko17LveX3V0A/BX11SI1HAFJxNTKsUA61EJFomd/34kZyN696ID4xAp0iE2e9hPTsxOIQ1pB+wwOJY1dWL6BLBUfykEqb5SpUi9PDudtS1vPLSA5GbH9dbDOVv1d4sw8QWEtP9K4qq02cF6n6tGVCzByceom2+rTNcQtMWzoFJWDWzLSWiTaJI242m4ORczPwEooUUO9YCck4wWoG+V++5JdX50bnZSDbx8K3G1wY0Nm3ofI+Q50YZIlTObOpVV49Inpvr7Wwgyqxk/K2UqAGj7NZh0AJrWknIOzTPXUMrZqkRrY6AWQWpSD+LjWjw59BqAtHAQ57Wu8CGUkquylBuVYYFCspzqhgIwEQC0EQ3RaAITSy9VVOwVDmlzQKJi/+Ojqa93sK4T65CULX+gYK4RIppC2KFejAjb+S+a7OiGsMvWNjl2xj76UxjDi6ve49CVSxqE/5QjVALwTpaWQTP0U6h08k6D0w/NRddI6dkqUnqSqi+lwx0b5uKbyCzdr0InlAzAa1eKbAB+9xoyFlZpvVnLGzYMM4LqqAOZdtO6GJrIP56LLW58Mzsx/0dN8tngi94t2zxmkyX0fQeMP3ql5T1lpEmJ8GPohEg631c8F6kA0ttrKAlAvGyEzz1aQUZ2cV3Jruk7O1eIrW7BqeTQSQ71sAeKzTNYgqMv8ZvKM1Bv1ExtYEg9iNTbtbwz9D6HfVWJKL0iMSWQqgOxhNy/p4uWF6iND8FlYaanwqSrGdsyZVemlqPSMZ0MzETLTwCIZcs5Vvgh9fKg5aQHEM7Ef+I1Y4MWxWDKLh+fsR+MqWTqw+zB+Q7LvN1aTcP0Uz87wdkFeP0Q0OtpxQZwWfYmNuDkK9UCcLf7WPvIP9d32DHjCAAtyrZ6vnJMKPOGrcvINm1NOqdUwj1J0NgL6juh9o6j8p6Xs98oBxU0LQtt8EjMHIKtKF9pIEwdraGbMKqENcABpq3a/l0Ibm0AGqo2oIQEUX+WCNqQEnGUquk+IGGkQk5BOaExef9MLXkbja2CK9JKybaEwCJWf+axfd3DcbNLdwFYt0pWeZjJSj4FgLgDWE1EhuabFofYJkexI7Gg2TKbLVXA1gG9JpEEwIyG3FDlZbsVQpnl1Futrv4hKOaKNNwAqTn4pPiPqMZa3A4NhAbdNgYqHpp5uyI/8Eq0fSUzHGaH5xMmU3Z7GrUfmv3TbCV23oSAEeTckbBdsl6lYN/u2eRUMwJIBnHuP18vjluOQQzAI+q9mjdQqsx9Zc+feWxfl3Aa88OIBSrKdEqN8UtKy8gTyFHPC+udvsSfp4AOs2QzU3U8EiSGld1SD4QgueWj9eQCnOH8FvuJ7QW+DuVuo62nTzZTadZ61/yK+IQxVYbcQ2H6g5El6rnK4z4ANcv8nYJvnTyRLY9BecW5EaBM45WjEJ8QQEImfR/dEWbx/rU1ZnY9S1MDqrHT0tgj6ADHNwD2hZ/1zk9IQNDOuDTJXpRv7sjdB0Z3winLI5LrK3nV5thBx4HgxZYmdTqQMkr3+24q2/yYnZpA4rR7HmxP9tRH+w+zKpRys13a5AWa7ucm4Zsq4lLCyed7oFVyaNZXI4iEszw+1aZFJKbEUAwaQj8Qzb7mlBfETGLxmwHZgIbQHWDvZ0iGySUOdqXPUfZMrkWMaadjcd7tjdu5PDkXhev5Pt+rAtnDbddRwjSwz130EPV5PzlxFvrOcX1FqN7ts1dWjF6v6qRKU+nal44L1qm1dt14lWWMgukBrg7sPhuj1h1V7ZE1C7AVueQGAF8XL2wAUUnSkj8Q7xxdjyuX1LMlVdkjmlzlpeIv5+mNVF5Ihmof56EBMEsF43i5ga2cKUDIv1taYMQYqYslpVtyyQ1un5aRloSal4SvkBoXIVmFMI9eOc7Y7cpaCkNaafQ2UiklpRH3nbJrbaQ7NzifDbN2dImsgjcjH0DhqBFrIKWOHFVLlNQvQ6OzbxlakVMgUWuwWVqcfCDVrX3y175SvzfHLeW7iP4Wy1iSU+UY7zBIPFSGmdqmV+pIEZR1KYbCeyghSXOXqZDbk0JSYgBxir7X4NgyWWZVl7+2ayk30kpN82Ec18oo4yQJkLpfU6VWC9Wetevy62cP1fTGUXa22rUcySGLdoMtaecQKnpq6YqFCtZz5EpP6FFdjx3vHLZ2gdJaQuWEvI09Vnsu9prdrrROTHaKKcMbgDUA8B5AUiCF44ajx9Hj6NF7cnEQofK63guX01ihejY3FHoBIv2RqtV++gDvVYh1y5ShrIZyAPwt+vYMKkfM0zuoPM+nh5wWKh/nsln26pbv8Md63T/qI4fnrDwAfixX3ALgNpTeQnlCpafHJEKJjfP0GrECsYYgFyy1DLlyyI7ruMLd2UDz3BgCW6Nt0QAfzZ6f2lQLy09ctTYIQS1Trj5b+K9ritQhOZXXPUEACK02RM0gxCZJk6+hZrxTpZzzudCMs7OceIa0rQ5D7xCNlDIsf3lt2Opti+xLom3BLBvo+jp6U90xsUP2TaXOJYTenOSwgcKvBRgAKxM/s+S0SSFITlsFj5aK5UZIcKZZYDv9QeBIGnDfulbliknpO9oSJ+q1wWeeCblXMptqBOn6eiNJ9ehsNwjlqGOz6ic2wqq+HWa8GWPgqoB25MpOtkwpmhpMOlAaZ9sr4XXvRLZMkiubrgnSZVPdAEeDI8quL4UlNVVqeanRFfVRS8DDYjXBhCBXp9fSRIvKU6f7tblqYpANe+fEfmC3kEKVGh1s4KsxbSqfh/PQXS7v5QwwmEd3FnZaQoeJ0kx77SFEKXSNd+ncQZR3skstWL7ZrRUtz/f3KurOzOScxzXwCcCgNuFxC4Tzkqs4yADIs2KmZhI1LeGusv6H8ZAB02b7RPXETCE+xTUrAPAhF+QKiJCsNuIckvUb6k+vfLq6jrmOOEecN07JNfu3eoZoFmQDiNxCjKDoMkG9NSdVVbPZb2WtKCs8R2yYM6hTCh6uvlXN/nJFI4depseWrUaNBCQsLOAcqnKi8NINZRYnGIzFnsp34X1eMY5A/RsszsAIQrbA8DaeIHVGBf8FGhygmc5vQRGD3wAecnMQyBpuu2rhkNuar2bc80GIozfXAaGZ/d+QAGhFm5FRQ1YhhY70rCmEVPWBTymUpM5JvmoCEJwjSkuYtEIKMb+B98qkVzdSyEmzb2sQukCVSqsGEyItTWEIXymBHNe81yo3qzToSqpX2kCgC6UsqZyHtGscOdoaGl3Aq3xS+J6Qd/Z5SF94ZnKP3NRHbXl/SGwJSWoJWw0viFkimcy1dZ5GdpUyMXtiXjvO6edWUb+5evbTOCsUhruo31fLvznUvF2qDe8CCkGFVthRzj4IOsNfCHXKAEoBqNNJFXodzYrW3s5NblFVtAdFoSH2DUSzr0jCEmKU7VoMCQgIN9+eBMBr9UtUiqiTa107ofR70e9iayccsYhq9YsdsJwFCTdSXGzAoIpUgoY/I7P2FLxLEofCXJE8flSkBups2L8KQACgPK59ndPG7x+D+e/rmAIAAA8/ffYAALz5Kz7PYqzQ+7zKGBCQgAAAAAH+a2sNbexBurm7m/WnNqLeSWb5Oi0D+PCUYWco+eUVb6nrjL0sfLQ6D7ou5bRIG/B9lphTOAppHAOg7A6md4/CMMg9LSSu/AeczMyIdOywa9rJqelf15kkrkoK9ZsE8ISUMC1pEOdSmwta2/9BncuGMfoTzmFxFsh6qJ9vnR5fsQ08ekr8AehlM4W0zSGTQiMASENsIeenn5J9u0244lIvD6krKzEyVah31HQ/kqM5KTRkxAxE3aADWBxAsscFqzZRPwf1YVA/PUUjJPx/SoRV7U4mFBKupQZSbMCk2qyuPfVsYAuebWv1Y2L6KGIiLjMNHE3hZsRLI/NMDerniA0XkJyH81ZjIk5e0RMl5SoZZcAPWYRkLkrkN+mpSvppMh3dF5QuSAa+k3nLmZBtd8kENNofw4ax5LQWZzDWnROyuxIqLX7X0suTKR8+d9gXoGLYkHQMErgI+/Hgv8fmdRk2fvheYltHyXpnUdCJRawAZX1c42xDRT5+qpRKwAZP7PXEBjOmlOmrvmclWD1BIT4Krp1KwaaNdqpI+dFSp0JxFw2s0Eg4Nt0YThwO8ROEKlNoaGb0ALZUHblgGv8YszrKJ65WMkdxrqIKs9+xahc66GdwHELGGIEZxzA0z1Fp2EQSiR2Jaic4F6qMOGr4oIUQ3Gpndol259LZ5eWeCK0AZTLVNGI3TIyWy0AWsNzMYRQBw7kxdBNXraaVrljbQkdpiD9jL41HyEbnkxOrx+56aMvNOfExoewS5PTK7i6KNBAmOlctWcDwXbVGETq8dzROIjXJMw3DkcD6q7wTwiDs6BilS7T/7NYKdJvN0WH5jJiTMJ9FSgAcM6ygbVS2qpNidDVfauBdYj9V6/zZoB0AlAXIEV7j2qVCnDA1iCI0aoXlnEb0BuVFS60XGmTar4FMdJuPN8yLSAFFz22tBu/TbJ9InYFa60Mb19OzykV0/JdNOCztjVZVxiP7ll4Kc0VDvGHgDJM4GZoNhH0ljTrOI3obJqzJ7mfqEJuRMmKFSScI4LxT51KQBTQX0xuF5TBMPlrGdJHieksblToaBStdTEl5Swo3fEaikXId8n+mjLKZLBjPzXennco/BdqYejU8rFKs1xftjkL56NH2T17DJ9EgnTOcTZ11JiufK3jH5KWcZlJMOUC7HagSa5+jUMWCfB0Bk8nKZYAmU82yxh7zasZXrDGOMI6ApkcjGWw010+UBAtBE/fGS8wS7fxi9lpmwDKKETXDZ5De7UChP6WVOheBLEAbg2AUhEvOxZsUBjFLXsz0N+0WJf0x2oH6a3MA6Z5it6ps4R4FAlGsFkAnZplzAvhcNuci2kvQO1SAkJ2xk4I9nzD6HUTiAnCsHzCfMespwfQryluEQzguPjb+VM0nb8atpDQQtoyXZVe0nlKpan8OwUjxPBugRxZQa47uDbncaNOJvS/BHvLTq6ntrBmnYe02ZHo9GNR63L/fMJ08RZAYMubeaK70U+BuAj1BispopS0C654qxpkDKM2nn24FkQDA6A/qxaeGsNqzFYpLkbmuJEj9IonK3HRTzjhxQZGLTC7jGxOlbKqOQT6V1BmZeucdZdld5NQpSjg1MuQgN8bYUzJzfDg5JQKoQzIfmr5icGV3ShN5okzEUQ0IXCTeCBWBi3kM5UTuDYJkUpYDZYIcYC4A1Buw8JxUdkK4aPpbrc8tPFIl8uCuIgofldoILuqmx/GIQ/Dm4YO5ebBq9yPlHMzWpc0NjjHYmqepSr4CaMdjw0lySdWCPM4+F1XoGIS7sZClq1OJcqitMBZLXFshqhWvDo0VA+o1kk0VNQ5NLCijE0Vmihi6OCUW/s8UNwgNpS0oRw1SIGEjg6+0q5c9W9avNA7aSuGvMf3eGbN1QPsCJgMLMo5vi5yflEd9AT3IlQu6Xq2I54M3rLhCaOFdQB9BYsi82xUmCMRpCMEGbyMxCVqsaIEy9WnfO3buJZ1Q4zSWbQflE50kiZN05PH70y9C76iFGucLmfNjl1o0niGR+uVIiCZtOW3WBR8656Nz5/JiQ/7ZZkpp/5KtyQFUgzulrBcGo2vVKkFLHqxb9lpyvbKoWlj4YdaL5Dzs8EnoY71/LhzJyo+37FZtQRVf1vV4Q39DG4zkaN2CU2Mal0Ro6Aw8GVvoi6Z2gnpNR76VDGZFoWoi6qkOdDPF0R8JlDwUwdGgiKm/4U516E+U29dk/Ez9NW9Q5YKy6RK8+qbhTFTuaWWgysM4I/N4wzLw+K6egFIVkOi0RBoJ/5b4VIlqSbhdQpDgIYJ7VjLrsqYJfJkzASi2tz+g5hAybCDbDTLyEC3FMNGRlT8qtQeZVxnuqxGLJuz1ZbzeqNJHg94cqOPZzZwbnJxiAdSBeqMbqHjCgPLslt2edbbMxtqn14xFLxal5FY/usp92Hp9YbWP4NdQKcqwRtKMkcyRd1c02da9TCM6oVXoRVnPnKaimi5d/0gE26iKvfuC/P61EelCwOvD4AoM6zCzn3fE4SA7+I5Am6NWgS4O6w0JCRIP5Ww4o1y/PqLxs64Xd4Um/BvuaPCg2WDe0IQZOrsWYgjRHu0oz7SPnwrWzTLn4wYlqL5/hKoQFVUd0w9eyXz32VQg/UibZT4gS9bFISzKrEDa6gUubALTeio3b6V3bdrqpPWSTJCECoEvLoYbKKfQD0cJFZ6r9lR2gR2GcY+e++vSmiW5fkimDhyIKlAlBiDWzcdbbAkAKA+n94Phb6pCr1Br7/uT00uCNxFMmurHq+3Rrr3IOzTcG+iJ2kt1U/8pHUiO2kbrgB81t4pVTMSSPndykU9Mx3YM3FwA4BDYpyPuHJpOKFyazgjnxnSOPw5BTFQCSQ796QoVdKnuMl3TI0Om66yw2Z1fT8Qe+ABAAPP+lr5204xflsQJXmHWtBkLEdjY/YZo4hH4OyasCjirnV2niNY+cXwhsqMJJvaI5YwPT8LOTOKrAK4mJ0N8kyhNws6qImKBcc/4wmhjJDNbFf5a19NIhsQuTd2zue6aND19zpqip7Uv/8Qzw3n1gtMKpqTPLLOznofuePnaaOG2lNInZ0+INlT4WrQpGmvcNYzBAYYrlV8Fh8/u5JuNJPQNHnj5R0Iyne0n1v5mPmpsuybNwYOOUze88qX7a8wDvyQ9NxaZOjKcOBlFAJbomNwD50cIOa2HOBxwuAqgk3NogKtdJAFZwmUSVtf8+xD5ZaQzxB42afyyjjlhZ494mQVKoHO/f5icura+4FZCbIJiJKUWYkhl8AL+OB01K8aDpxnObgOvrONg5UCe+EAWculqMswB64WH5f/aMj6fmTcpIU5JZu4w1ckHPy/LqIFfNJ52c/nsG3rqgvuICDEBedniZiljTtg7xQZqwO4N+Q8rsbufEPN9d0XD7ipnMaQav6O+YYVzM6ZMzb0omhFnlFTWlUoSKChva77yon+3AQGsNHfc/G/MW+3OdLDXhOE5424Sn9wJxk+3jyuHzi/goUMluKu69BR3nKyIn+tU9kAJysUT+P0DqSQXMlgWNQqU4KZQVNAFNegK1z2BOogvEA1wMDaFFREmXFHFFFdCSQYWq7QyyorgUCLKU1kFglVUiTKRqMAHkFCGqqIIUU206mqoyd4UqaKW2vwbUl311AfKuS5uaKIpt6BytnVKS25rJVkKrA9n6OmfLUcun3SQr4CqOhOqi2KKdFOqTLkKlVTzomo1atUR5jUNGrmjt2YruKsf9/SnxADuG2i1NdZaZ70NVPe+TTZTwyDtOnRS0zBbbLXNdjvstAvxxyDbg9RSLbU1HNYcc80TZz42ch3eItyfZwASm7OMOuI5UgUPzLHKah6az6AWeOwb622w0Sab2VILy2u1TQKHa6eunwm3hHqW2m2PvfbZ7wARlkl0iFwrKGUD2rtjjhNpjZNOOe2Mt/lmE/Vtdp4MW22z3Q47eWIXFsSdNcnU+kMSKXf4hNpOE+UM0aQ7T9zzLvjHRZdoIJmGLvNFilRXONtr11ynkRvSpPNBhptu0dLgXjDU4j4zzNa+uCfTfQ88ZEh/42KJLI/Y018knj/1wIh5QDNxdFRkuFaa8I/+BmhMUy/JY67WnGQJgJHzhDfM8owADHESsHC0cF4bM6QFRYSZljhFToFX8cJT2kqaH7nCaGMWAKP4JUB6MpAxYVLGwTFHxxk8UYIS4zM8b3Zot+gkk0qaS8lgTjZEcsmnkCK7eacUMuVUUuWcQtovKzWKQ6fOfC2WR3lW22e/Cy7qwMkc5y1G+p4zq0tHY1eE1Xjjhs6AFTZOMyM6rYTOLD4huohZ+JOuJeVYteuR2TmDqJyWQ1cv+J4da/2g2+gxYsaKHQf/LsSLnyAhS2fDBBLd/TcxE02S6h3JkyRNhie6z5crNb/5w0822WzbXJmsh3lc0WKj4EY617qCnpXW66kC2wmuctwJ9rlz0hU09JqeXfPMyAKv885MzCp4jyO/LFmZIxDfAquuptrqqseH+meXcYc1itmLYp3ec+YiH1PhJLJS7e/WFPA/z3tSF4t49ayeeuvjF31MmZtpppv6DXEEBlFEz4xwTomxHuUTcGVGSU5JTUvPyKT/d7eEm5ePGnrX07W8rj579QZACEZQDCdIW+bLCtSDbmh5x/V8soeGOGF7eHcuq7ppu34Yp3lZt/04r/t5P86H4Q3ZAoIDAg8MQvvAE9gKj1hKgG1l23lRVq5uUF34IDY7Wzvf6tQdjqfzxeXV9c3tHfWK9oR7cqKvb+8fn18AiL+ioUwrp5MgKZphOV4QJUyIu68bpmXzvOih2NvPru/vH8VJmuVFWdVN2/XDODG+sNV3fwdACEZQDCdIioYEGY7jBVGSQUHuE003TMt2XM8PwijmnNZzsdpZ6z31Yqff8fvj+eKdLhYVk71B1Zin39Nsx/X8IIziJM3yoqzqpu36YZxAqJ+gzut+3o9GGzhkACv4CCAgoRCCoMEwsIgQI0GKDDkKlKjgUKNBiw49qMTZM2PBGhtsscMeBxxxwvmJq6AQgUQVoTGkKzsrweFLCWXlROIVE4SYV6IoxkXzKCUpmmE5XhAlWVE13TAt23E9Pwgfz9f7AzvxuBXFSZrlRVnVTdv1wzjNy7rtAAjBCIrhBEnRDMvxAj7L8rKiatyVt2jZDh0Fi1xPxApvqeoGqsXsB6wWc17AWnZnP87r/ni+3gBiiwkjkC0mTmC2mDQD2mLyAmrLcLKiarrB22LaDnGL6QfMLWacULeYecHdYtYNNIrZD+yWG54X1IpCr166//6GadmO6/n8pGVbLEq0GFal/BRFs2TjKs3rUpeBlUIK8avOdppbXSqA6pqtFRwMBlaxErhBNn8lNsjMfyVxaKscqm5Spu0ZgBtPM03YILUABT5D5lv6RVPf9pkEa/vNPc2jxwBGX/oRpG7utUBS9/LrS1fH59PUYgt1WmD9rMuHbqzOlO4tNKaOa5dHtJ+pfDqZs8csYC96H/0UFF1MzEmx+LRtZ4eOfNAnNEcvzF4f+ElFGJAGHfMdm/9jV7unbVavNYWRlLmbp2TPOQU7izkb9ktWVJ++lqxSRtE9VoNXlJi4uYspNYK97S01A4qK5RWYsH1sUWCCq+/FiweXMvFvaQ/YehWDvq3m6oXZ+a6hSHIcJA+7qXjEPPRrDhqJgxfJ7YifeBn3WBxsHP/gDFfXt9x1clenPqFDX16fn8vchtAc6XBAs2lYyoKUd0ipXNWx+6/0dB9s/MLaZe8GzJ7Fja7Yh09mjdE/S6EBiFjVH4Krtj3Yn7nAquosTRvGcpiyBE5hnQlrVE+bKvWJdW14j8R3fxEM81t4NCbOGd7RoulzOQgLBbeVakdR9gROwcDzePIOmwVBs8+n5u41450v9cxA+/hFPRw69FXgRIsenydUlaE82S2RFui+iexCRS9g0y6i/Cxlme08y+mJXfpPMAiRJq3u3oC8abHeSTjMM5/MTFdCrZKHMq4pSXnlKvR1jOnFQIm2dW623NQcbFMpaPxgyFq1Q06qTLyrlEN1o8UoAu3esB/b0z0Uq9ef+uSLy0UsyhmmoKk4y7taVLAeUcF1bxJOlUFwUXxDrXNk+Gr9gWoksy6LWy4Vk7Ed7GweFPNmkcw689Z8GsBAVxmYqKyyYIJXixWtuKOns4XuGV9IV8bg8lsiymtFzpFjqp2lpEJjy/hNIPJTU7i1sfNiJljAfdWbwPp8Lru84S1rN7C8OvwqPqPVJ+vqtBbZFTvlsijKSmXr+eye3GAHyyp29fYsGSKCJY9xodexrsoQXkGwJ7+lnEPc/58vFEvoa+6NUvzBIlKVe7kyZa+9ZKi14AlP9Bpu4hL+CyWUErdmLdo7bduc03u1BcnrNI12Hs+BtUqwxa95q1I8Y8vS47gb3LDaQ1eM3F4yfbBB5IiiTc4zW0YiekuQJEQnIyG6/3xCpyomdjCer7K+bQ/a6qZC8TqmbUzCjKvWhHRKbnTTlDubB0HnYlechOnXPVZQkVJ1M48FnFryFeFGJe4peUTAidgixugDNzPNF4WDAOgAo/DGKdqdS8LFbjNhQWwIIIDAAyngN3CbZ8FXZ/w5xuaIQ+dnPSIEm4o8Ifog05+RGIyAK61W/HWHaJ8/p1o77CQhOeVPuuQ/lLMVLGcoFHmaDtvNys/gqdVO7H+S7TJGSpRDOlWPzj6Zb0HvZ2yy1mmF1GquzlS5mz3qqV97fxZiO3PDxSfJoZ+NR45VSaiusgz0dEeZCtgH5TOrjaBhHToIJWyyYlnPx/UxrhE2BBgAIEqCGNnIJSE9EynQZ09HN6GemjbS1eFLvVCkB+gFsCVflerb5mfIvBz1kFtvxVzCcoUgu7uyQ3BscZJdCGxz7ApFTovu9iZchR7BIrU1M8ZsW3wQniIE0AMxk2agtyP3+3nClx5jgAMEAArc6HJ1/rxGrTrHL/b4kzvzMXELMxrnlhCgHlFpxF5zKy6HMdaxuR35TlcFj50BAAo0qFm3rHGbqSbmFmhRR73cIKXKglekyr5X49895DMvy+yTclQJsj6wUWpViZ14D/dQ1JAQtyqyQ5Gqm6tRIsMee/lzfIH3Aky40G0CLsCEC9nqSnatHv35Zukzuju0TUoftQtIVNtAgAgTyriQShuvmHQBEGFCGRcy5ux/KX2rbQ+ARvr94d+l7l8g+hX4FfSWz3a3Av/2K6vS+zJjcZ8a8uSrAESYUMaFjPr5wD9LvdrM9yPO6W2nXAJ+en1HcNs37ygLB8ngn3PeWyZ0GFy2+kLv2c9LPSEUEsCEKBFOTJLQpCwZTy5SjBRKm3inG3uJnUPbTKuy2rRpb3faVQCL6NOrKq1TLLT3o6/GpnqR0oqi2Jhy1JI1SZKh8IizF33+zACCzrJnymFJoEmHM1I+56FV9zonXvIe1bOW7BQLIEGCBIOVqI6lTJlTpUqVSqdOndq0vZR0OqUVxYlLZVdLakq99KXV+MvpIn5837yDg6rOPE/7lCHPvgoEnmq7tI2DU1cvTV2d641Wxms1H7uLpYDS1ePUoy8VqVv/7VerW9j9aMbiPsGnro6HtrLKr8BMRacuYa2fP2NOqIfZ/pY+tC31oEygOKhYcciVOagQDjlLR0Zj2ru++GLvOV/o50JCApgQJcK/8797Kfm3v9qexVnyk+UmZtM+bldLzV9uyXhycROfmOJOrVVpG0UdM52NXS1ZE72mj/AuQ3SbgWlw0gVARJnXNhgRZa1DmMhWoYh0mzDXxmsb7i0isFHkBbCY5QipdJtoFzLq9L/OujZaGK9tTCptvMo73wVAhAllXEiljdc29gJMKONPsdkkqhSACBPKeMTP9o+Fio8Ura4gr1Aqbby2V+NrVhQIqWPO8Zf4XwhXCKDQc8rwof2nJ6q3P8kB83FLrgCUhX/7TWcNZcx05c+Mr1jL5siRYqrCuJBKtxmWxhib7giptPHaRlwAESbemz0jb3hdGya4kEobL/ZPPZisfdesS8Cfe2ltR+eZQwITyriQSntt4yHiLWLbxPuWAS2hjJmKl92vXMvmzXu7L0OPtrH43F88uwAiTBkXUmnjtQ2/ACJMKONCKm28thE34FtzW6FOpcOMGQcpTGjY2UvU0/QjloQRyKizZBgtUtc4hXjMXQKIMKGMC6m08dpGXQARJpRxIZU2XtvoCyDChDIupNLGaxtzAUSYUMaFVNp4beNdAINON6AuceIhgjIupCoTTc/zPGsfdyfoW8feEsqY6cqfyV+xls2cOfMQKONCKg3MNm4YTAxXxb7FQmxL35SwBVwabENH0RZihcZ5aGtcJR1PLXW0S4vY8RYOZZ3nubO/HfufDtOphxiHMAjCG3n12/8xR/AAAAA=";
var FONT_CSS = `
@font-face{font-family:"Vazirmatn";src:url("${FONT_REGULAR}") format("woff2");font-weight:400;font-style:normal;font-display:swap}
@font-face{font-family:"Vazirmatn";src:url("${FONT_BOLD}") format("woff2");font-weight:500 800;font-style:normal;font-display:swap}
`;

// src/ui/admin.js
var STYLES = FONT_CSS + app_default;
var LOGO = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" fill="none" class="brand-mark" aria-hidden="true"><defs><linearGradient id="pgLionG" x1="15%" y1="5%" x2="85%" y2="95%"><stop offset="0%" stop-color="#fbbf24"/><stop offset="50%" stop-color="#f59e0b"/><stop offset="100%" stop-color="#d97706"/></linearGradient></defs><path d="M50 4 L62 15 L77 12 L82 26 L94 37 L87 52 L91 67 L77 75 L68 89 L50 96 L32 89 L23 75 L9 67 L13 52 L6 37 L18 26 L23 12 L38 15 Z" fill="url(#pgLionG)"/><path d="M50 22 L66 29 L72 44 L67 60 L58 72 L50 78 L42 72 L33 60 L28 44 L34 29 Z" fill="#0f0f12"/><path d="M24 23 L35 27 L29 36 Z" fill="#0f0f12"/><path d="M76 23 L65 27 L71 36 Z" fill="#0f0f12"/><path d="M50 26 L55 34 L50 40 L45 34 Z" fill="url(#pgLionG)"/><path d="M33 41 L46 45 L43 50 L34 46 Z" fill="url(#pgLionG)"/><path d="M67 41 L54 45 L57 50 L66 46 Z" fill="url(#pgLionG)"/><path d="M47 45 L53 45 L52 55 L57 59 L50 65 L43 59 L48 55 Z" fill="url(#pgLionG)"/><path d="M33 54 L41 56 L39 59 L34 57 Z" fill="url(#pgLionG)"/><path d="M67 54 L59 56 L61 59 L66 57 Z" fill="url(#pgLionG)"/><path d="M41 67 L50 72 L59 67 L56 73 L50 76.5 L44 73 Z" fill="url(#pgLionG)"/></svg>`;
var TELEGRAM = `<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor"><path d="M21.9 4.3 18.7 19c-.2 1-.9 1.3-1.8.8l-4.9-3.6-2.4 2.3c-.3.3-.5.5-1 .5l.4-5 9.1-8.2c.4-.4-.1-.6-.6-.2L6.3 12.4l-4.8-1.5c-1-.3-1-1 .2-1.5l18.7-7.2c.9-.3 1.6.2 1.5 1.1Z"></path></svg>`;
function documentShell({ lang, theme, title, body, boot }) {
  return `<!doctype html>
<html lang="${lang}" dir="${lang === "fa" ? "rtl" : "ltr"}" data-theme="${theme}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="robots" content="noindex,nofollow">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<style>${STYLES}</style>
</head>
<body>
${body}
<div class="toast-wrap" id="toasts"></div>
${boot ? `<script>window.__PG_BOOT__ = ${JSON.stringify(boot)};</script>` : ""}
</body>
</html>`;
}
function renderLogin({ settings, lang = "en", theme = "dark", error = "" }) {
  const fa = lang === "fa";
  const body = `<div class="login-page">
    <div class="login-card">
      <div class="login-brand">
        <span style="color:var(--fg)">${LOGO}</span>
        <h1>${settings.panelName || "PasarGuard"}</h1>
        <p>${fa ? "\u0628\u0631\u0627\u06CC \u0627\u062F\u0627\u0645\u0647 \u0648\u0627\u0631\u062F \u0634\u0648\u06CC\u062F" : "Sign in to the dashboard"}</p>
      </div>
      <form class="login-form" id="loginForm" autocomplete="on">
        <div class="field">
          <label class="label" for="username">${fa ? "\u0646\u0627\u0645 \u06A9\u0627\u0631\u0628\u0631\u06CC" : "Username"}</label>
          <input class="input" id="username" name="username" autocomplete="username" placeholder="admin" required>
        </div>
        <div class="field">
          <label class="label" for="password">${fa ? "\u0631\u0645\u0632 \u0639\u0628\u0648\u0631" : "Password"}</label>
          <input class="input" id="password" name="password" type="password" autocomplete="current-password" placeholder="\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022" required>
        </div>
        <div class="login-error ${error ? "show" : ""}" id="loginError">${error || ""}</div>
        <button class="btn btn-primary" type="submit" id="loginBtn">${fa ? "\u0648\u0631\u0648\u062F \u0628\u0647 \u067E\u0646\u0644" : "Sign in"}</button>
      </form>
      <div class="login-foot">
        <a class="channel-card" style="width:100%" href="${settings.channelUrl || "https://t.me/tuunnel_net"}" target="_blank" rel="noopener">
          <span class="tg">${TELEGRAM}</span>
          <span class="meta"><strong>${fa ? "\u06A9\u0627\u0646\u0627\u0644 \u0633\u0627\u0632\u0646\u062F\u0647" : "Creator Channel"}</strong><span>${settings.channelHandle || "@tuunnel_net"}</span></span>
          <span style="margin-inline-start:auto;color:var(--muted)">\u2192</span>
        </a>
        <span class="tiny muted">${settings.panelName || "PasarGuard"} v${settings.panelVersion || "5.6.0-cf"}</span>
      </div>
    </div>
  </div>
  <script>
  (function(){
    const form = document.getElementById("loginForm");
    const errorBox = document.getElementById("loginError");
    const button = document.getElementById("loginBtn");
    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      errorBox.classList.remove("show");
      button.disabled = true;
      button.textContent = ${JSON.stringify(fa ? "\u062F\u0631 \u062D\u0627\u0644 \u0648\u0631\u0648\u062F\u2026" : "Signing in\u2026")};
      try {
        const response = await fetch("/api/auth/login", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({
            username: document.getElementById("username").value,
            password: document.getElementById("password").value,
          }),
        });
        const data = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(data.error || "Login failed");
        location.href = "/";
      } catch (error) {
        errorBox.textContent = error.message;
        errorBox.classList.add("show");
        button.disabled = false;
        button.textContent = ${JSON.stringify(fa ? "\u0648\u0631\u0648\u062F \u0628\u0647 \u067E\u0646\u0644" : "Sign in")};
      }
    });
  })();
  </script>`;
  return documentShell({ lang, theme, title: `${settings.panelName || "PasarGuard"} \xB7 Sign in`, body });
}
function renderDashboardShell({ settings, admin, lang = "en", theme = "dark" }) {
  const boot = { settings: { ...settings, language: lang, theme, sessionSecret: void 0 }, admin };
  const body = `<div id="app"></div>
<script src="/assets/app.js" defer></script>`;
  return documentShell({ lang, theme, title: `${settings.panelName || "PasarGuard"} \xB7 Dashboard`, body, boot });
}

// src/ui/sub.js
var GB3 = 1024 ** 3;
function ring(percent) {
  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - Math.min(100, Math.max(0, percent)) / 100 * circumference;
  return `<svg viewBox="0 0 100 100" class="ring" aria-hidden="true">
    <circle cx="50" cy="50" r="${radius}" class="ring-track"></circle>
    <circle cx="50" cy="50" r="${radius}" class="ring-value" style="stroke-dasharray:${circumference.toFixed(2)};stroke-dashoffset:${offset.toFixed(2)}"></circle>
  </svg>`;
}
function synthSeries(user) {
  const now = Math.floor(Date.now() / 1e3);
  const points = [];
  const total = user.usedTraffic || 0;
  const weights = [];
  let weightSum = 0;
  for (let i = 0; i < 24; i++) {
    const w = 0.3 + Math.abs(Math.sin(i * 0.55 + user.username.length)) * 0.9 + (i % 7 === 0 ? 0.7 : 0);
    weights.push(w);
    weightSum += w;
  }
  for (let i = 0; i < 24; i++) {
    points.push({ t: now - (23 - i) * 3600, v: total * weights[i] / weightSum });
  }
  return points;
}
function renderSubPage({ user, links, settings, series, subUrl }) {
  const status = userStatus(user);
  const used = user.usedTraffic || 0;
  const limit = user.dataLimit || 0;
  const percent = limit > 0 ? used / limit * 100 : 0;
  const remaining = limit > 0 ? Math.max(0, limit - used) : 0;
  const expireDays = user.expire ? Math.ceil((user.expire - Math.floor(Date.now() / 1e3)) / 86400) : 0;
  const lang = settings.language === "fa" ? "fa" : "en";
  const channelUrl = settings.channelUrl || "https://t.me/tuunnel_net";
  const channelHandle = settings.channelHandle || "@tuunnel_net";
  const online = user.lastOnline && Math.floor(Date.now() / 1e3) - user.lastOnline < 300;
  const statusLabels = lang === "fa" ? { active: "\u0641\u0639\u0627\u0644", limited: "\u0645\u062D\u062F\u0648\u062F", expired: "\u0645\u0646\u0642\u0636\u06CC", on_hold: "\u062F\u0631 \u0627\u0646\u062A\u0638\u0627\u0631", disabled: "\u063A\u06CC\u0631\u0641\u0639\u0627\u0644" } : { active: "ACTIVE", limited: "DATA LIMIT", expired: "EXPIRED", on_hold: "ON HOLD", disabled: "DISABLED" };
  const bdi = (value) => `<bdi dir="ltr" style="unicode-bidi:isolate">${value}</bdi>`;
  const linkRows = links.map(
    (link, index) => `<div class="link-row" data-uri="${escapeHtml(link.uri)}">
        <button class="link-copy" data-copy="${escapeHtml(link.uri)}" title="Copy">
          <svg viewBox="0 0 24 24" width="16" height="16"><rect x="9" y="9" width="11" height="11" rx="2"></rect><path d="M5 15V5a2 2 0 0 1 2-2h10"></path></svg>
        </button>
        <button class="link-copy" data-qr="${escapeHtml(link.uri)}" data-qr-title="${escapeHtml(link.host || link.remark)}" title="QR Code">
          <svg viewBox="0 0 24 24" width="16" height="16"><rect x="3" y="3" width="7" height="7" rx="1"></rect><rect x="14" y="3" width="7" height="7" rx="1"></rect><rect x="3" y="14" width="7" height="7" rx="1"></rect><path d="M14 14h3v3h-3zM18 18h3v3h-3zM14 20h2M20 14v2"></path></svg>
        </button>
        <div class="link-remark">${escapeHtml(link.host || link.remark)}</div>
        <span class="badge badge-${link.protocol}">${link.protocol.toUpperCase()}</span>
      </div>`
  ).join("");
  const statSeries = synthSeries(user);
  const chartPoints = statSeries.length ? statSeries : [];
  return `<!doctype html>
<html lang="${lang}" dir="${lang === "fa" ? "rtl" : "ltr"}" data-theme="dark">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(user.username)} \xB7 ${escapeHtml(settings.panelName || "PasarGuard")}</title>
<meta name="robots" content="noindex,nofollow">
<style>
${FONT_CSS}
:root{
  --bg:#0b0b0d; --panel:#101014; --card:#121216; --card-2:#17171c; --border:#242429;
  --fg:#f4f4f5; --muted:#9b9ba3; --green:#22c55e; --green-soft:#0f2e1c; --blue:#3b82f6;
  --amber:#f59e0b; --red:#ef4444; --gray:#71717a;
}
[data-theme="light"]{
  --bg:#f6f7f9; --panel:#ffffff; --card:#ffffff; --card-2:#f1f5f9; --border:#e2e8f0;
  --fg:#0f172a; --muted:#64748b;
}
[data-theme="light"] .link-remark{color:#1e293b}
*{box-sizing:border-box}
html,body{margin:0;padding:0}
body{
  background:
    radial-gradient(900px 500px at 85% -10%, rgba(34,197,94,.06), transparent 60%),
    linear-gradient(to right, rgba(255,255,255,.028) 1px, transparent 1px),
    linear-gradient(to bottom, rgba(255,255,255,.028) 1px, transparent 1px),
    var(--bg);
  background-size:auto, 56px 56px, 56px 56px, auto;
  color:var(--fg);
  font-family:"Vazirmatn","Inter","Segoe UI",system-ui,-apple-system,sans-serif;
  min-height:100vh;
  -webkit-font-smoothing:antialiased;
}
.wrap{max-width:1180px;margin:0 auto;padding:56px 28px 40px}
header{display:flex;align-items:flex-start;justify-content:space-between;gap:24px;margin-bottom:34px;flex-wrap:wrap}
h1{font-size:40px;line-height:1.1;margin:0 0 10px;font-weight:800;letter-spacing:-.02em}
.user-line{display:flex;align-items:center;gap:10px;color:var(--muted);font-size:15px}
.dot{width:7px;height:7px;border-radius:99px;background:var(--green);box-shadow:0 0 0 4px rgba(34,197,94,.15);display:inline-block}
.dot.off{background:var(--gray);box-shadow:none}
.tools{display:flex;gap:10px}
.icon-btn{width:36px;height:36px;display:grid;place-items:center;border-radius:9px;border:1px solid var(--border);
  background:var(--card);color:var(--fg);cursor:pointer;transition:.15s}
.icon-btn:hover{background:var(--card-2);border-color:#33333a}
.grid{display:grid;grid-template-columns:1fr 1fr 1fr;gap:20px}
.hero{grid-column:1 / span 2;border-radius:18px;border:1px solid #1d3d2a;
  background:linear-gradient(135deg,#0d1f14 0%,#0b1710 55%,#0a120d 100%);
  padding:26px 28px;display:flex;justify-content:space-between;gap:28px;min-height:268px}
.hero.status-limited{border-color:#4a3512;background:linear-gradient(135deg,#241a08,#150f05)}
.hero.status-expired,.hero.status-disabled{border-color:#43201f;background:linear-gradient(135deg,#231110,#140b0a)}
.hero-left{display:flex;flex-direction:column;gap:18px;flex:1}
.status-title{font-size:38px;font-weight:800;letter-spacing:-.01em;color:var(--green);display:flex;align-items:center;gap:12px;line-height:1}
.status-limited .status-title{color:var(--amber)}
.status-expired .status-title,.status-disabled .status-title{color:var(--red)}
.status-sub{color:var(--muted);font-size:13px;margin-top:2px}
.hero-status{display:flex;flex-direction:column;gap:3px}
.gauge{position:relative;width:150px;height:150px;display:grid;place-items:center}
.gauge .ring{width:150px;height:150px;transform:rotate(-90deg)}
.ring-track{fill:none;stroke:rgba(255,255,255,.09);stroke-width:9}
.ring-value{fill:none;stroke:var(--green);stroke-width:9;stroke-linecap:round;transition:stroke-dashoffset .6s ease}
.status-limited .ring-value{stroke:var(--amber)}
.status-expired .ring-value,.status-disabled .ring-value{stroke:var(--red)}
.gauge-center{position:absolute;inset:0;display:grid;place-content:center;text-align:center}
.gauge-value{font-size:24px;font-weight:800;line-height:1.1}
.gauge-label{font-size:11px;color:var(--muted)}
.hero-right{display:flex;flex-direction:column;justify-content:center;gap:22px;min-width:45%}
.expires{text-align:end}
.expires .num{font-size:26px;font-weight:800;line-height:1.15}
.expires .lbl{color:var(--muted);font-size:13px}
.usage-rows{display:flex;flex-direction:column;gap:14px}
.usage-row{display:flex;align-items:center;justify-content:space-between;gap:14px;font-size:15px}
.usage-row .k{color:var(--muted)}
.usage-row .v{font-weight:700}
.v.green{color:var(--green)}
.side{display:flex;flex-direction:column;gap:20px}
.stat-card{border:1px solid var(--border);background:var(--card);border-radius:16px;padding:18px 20px;flex:1;
  display:flex;flex-direction:column;justify-content:center;gap:6px}
.stat-card .k{color:var(--muted);font-size:13px}
.stat-card .v{font-size:22px;font-weight:750;letter-spacing:-.01em}
.stat-card .v.small{font-size:18px}
.stat-card .v .online{display:inline-flex;align-items:center;gap:8px}
.card{border:1px solid var(--border);background:var(--card);border-radius:18px;padding:22px 24px}
.card-head{display:flex;align-items:center;justify-content:space-between;gap:16px;margin-bottom:18px;flex-wrap:wrap}
.card-title{display:flex;align-items:center;gap:10px;font-size:22px;font-weight:750;letter-spacing:-.01em}
.card-title svg{color:var(--muted)}
.links-card{grid-column:1 / span 1}
.chart-card{grid-column:2 / span 2}
.range-tabs{display:flex;gap:8px;flex-wrap:wrap}
.range-tabs button{border:1px solid var(--border);background:transparent;color:var(--muted);font-size:12.5px;
  padding:6px 12px;border-radius:8px;cursor:pointer;transition:.15s;font-family:inherit}
.range-tabs button.active{background:#1d4ed8;border-color:#1d4ed8;color:#fff}
.range-tabs button:hover:not(.active){background:var(--card-2);color:var(--fg)}
.link-row{display:flex;align-items:center;gap:12px;border:1px solid var(--border);background:var(--card-2);
  border-radius:10px;padding:10px 12px;margin-bottom:9px;transition:.15s}
.link-row:hover{border-color:#34343c}
.link-copy{width:30px;height:30px;border-radius:8px;display:grid;place-items:center;border:1px solid var(--border);
  background:transparent;color:var(--muted);cursor:pointer;flex-shrink:0}
.link-copy:hover{color:var(--fg);background:#202027}
.link-copy svg{fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}
.link-remark{flex:1;font-size:13.5px;color:#e4e4e7;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}
.badge{font-size:10px;font-weight:700;padding:4px 7px;border-radius:5px;letter-spacing:.03em;flex-shrink:0}
.badge-vless{background:#1d4ed8;color:#fff}
.badge-trojan{background:#0e7490;color:#fff}
.chart-wrap{width:100%;height:240px}
.chart-wrap svg{width:100%;height:100%;overflow:visible}
footer{display:flex;align-items:center;justify-content:space-between;gap:16px;margin-top:34px;color:var(--muted);font-size:13px;flex-wrap:wrap}
footer a{color:#93c5fd;text-decoration:none}
footer a:hover{text-decoration:underline}
.channel{display:inline-flex;align-items:center;gap:8px;border:1px solid var(--border);background:var(--card);
  padding:8px 12px;border-radius:10px;color:var(--fg);text-decoration:none;font-size:12.5px}
.channel:hover{border-color:#3b82f6;background:#101827}
.channel svg{color:#3b82f6}
.toast{position:fixed;bottom:22px;left:50%;transform:translateX(-50%) translateY(80px);background:#18181d;
  border:1px solid var(--border);color:var(--fg);padding:10px 16px;border-radius:10px;font-size:13px;
  transition:transform .25s ease;z-index:60;box-shadow:0 20px 50px rgba(0,0,0,.5)}
.toast.show{transform:translateX(-50%) translateY(0)}
@media(max-width:980px){
  .grid{grid-template-columns:1fr}
  .hero,.links-card,.chart-card{grid-column:1 / -1}
  .hero{flex-direction:column;min-height:0}
  .hero-right{min-width:0}
  .expires{text-align:start}
  h1{font-size:32px}
  .wrap{padding:32px 18px}
}
@media(max-width:520px){
  .gauge{width:120px;height:120px}
  .gauge .ring{width:120px;height:120px}
  .status-title{font-size:30px}
}
</style>
</head>
<body>
<div class="wrap">
  <header>
    <div>
      <div style="display:flex;align-items:center;gap:14px;margin-bottom:8px"><span style="width:42px;height:42px;display:block;flex-shrink:0"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" fill="none" class="brand-mark" aria-hidden="true"><defs><linearGradient id="pgLionG" x1="15%" y1="5%" x2="85%" y2="95%"><stop offset="0%" stop-color="#fbbf24"/><stop offset="50%" stop-color="#f59e0b"/><stop offset="100%" stop-color="#d97706"/></linearGradient></defs><path d="M50 4 L62 15 L77 12 L82 26 L94 37 L87 52 L91 67 L77 75 L68 89 L50 96 L32 89 L23 75 L9 67 L13 52 L6 37 L18 26 L23 12 L38 15 Z" fill="url(#pgLionG)"/><path d="M50 22 L66 29 L72 44 L67 60 L58 72 L50 78 L42 72 L33 60 L28 44 L34 29 Z" fill="#0f0f12"/><path d="M24 23 L35 27 L29 36 Z" fill="#0f0f12"/><path d="M76 23 L65 27 L71 36 Z" fill="#0f0f12"/><path d="M50 26 L55 34 L50 40 L45 34 Z" fill="url(#pgLionG)"/><path d="M33 41 L46 45 L43 50 L34 46 Z" fill="url(#pgLionG)"/><path d="M67 41 L54 45 L57 50 L66 46 Z" fill="url(#pgLionG)"/><path d="M47 45 L53 45 L52 55 L57 59 L50 65 L43 59 L48 55 Z" fill="url(#pgLionG)"/><path d="M33 54 L41 56 L39 59 L34 57 Z" fill="url(#pgLionG)"/><path d="M67 54 L59 56 L61 59 L66 57 Z" fill="url(#pgLionG)"/><path d="M41 67 L50 72 L59 67 L56 73 L50 76.5 L44 73 Z" fill="url(#pgLionG)"/></svg></span><h1 style="margin:0">${lang === "fa" ? "\u062F\u0627\u0634\u0628\u0648\u0631\u062F \u06A9\u0627\u0631\u0628\u0631\u06CC" : "User Dashboard"}</h1></div>
      <div class="user-line">
        <span>@${escapeHtml(user.username)}</span>
        <span class="dot ${online ? "" : "off"}"></span>
        <span>${online ? lang === "fa" ? "\u0622\u0646\u0644\u0627\u06CC\u0646" : "Online" : lang === "fa" ? "\u0622\u0641\u0644\u0627\u06CC\u0646" : "Offline"}</span>
        <button class="icon-btn" id="refresh" title="Refresh" style="width:26px;height:26px;margin-inline-start:4px">
          <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-3-6.7L21 8"></path><path d="M21 3v5h-5"></path></svg>
        </button>
      </div>
    </div>
    <div class="tools">
      <button class="icon-btn" id="langBtn" title="Language" style="font-size:12px;font-weight:600">${lang === "fa" ? "EN" : "FA"}</button>
      <button class="icon-btn" id="themeBtn" title="Theme">
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z"></path></svg>
      </button>
    </div>
  </header>

  <div class="grid">
    <section class="hero status-${status}">
      <div class="hero-left">
        <div class="hero-status">
          <div class="status-title">${statusLabels[status] || "ACTIVE"}<span class="dot ${status === "active" ? "" : "off"}" style="width:10px;height:10px"></span></div>
          <div class="status-sub">${lang === "fa" ? "\u0648\u0636\u0639\u06CC\u062A \u062D\u0633\u0627\u0628" : "Account Status"}</div>
        </div>
        <div class="gauge">
          ${ring(percent)}
          <div class="gauge-center">
            <div class="gauge-value">${percent.toFixed(percent < 10 && percent > 0 ? 1 : 0)}%</div>
            <div class="gauge-label">${lang === "fa" ? "\u0645\u0635\u0631\u0641 \u0634\u062F\u0647" : "Used"}</div>
          </div>
        </div>
      </div>
      <div class="hero-right">
        <div class="expires">
          <div class="num" data-expire="${user.expire || 0}">${user.expire ? `${expireDays} ${lang === "fa" ? "\u0631\u0648\u0632" : "days"}` : lang === "fa" ? "\u0646\u0627\u0645\u062D\u062F\u0648\u062F" : "Unlimited"}</div>
          <div class="lbl">${lang === "fa" ? "\u0627\u0646\u0642\u0636\u0627 \u062F\u0631" : "Expires in"}</div>
        </div>
        <div class="usage-rows">
          <div class="usage-row"><span class="k">${lang === "fa" ? "\u062A\u0631\u0627\u0641\u06CC\u06A9 \u0645\u0635\u0631\u0641\u06CC" : "Used Traffic"}</span><span class="v">${bdi(formatBytes(used))}</span></div>
          <div class="usage-row"><span class="k">${lang === "fa" ? "\u062D\u062F \u06A9\u0644" : "Total Limit"}</span><span class="v">${limit > 0 ? bdi(formatBytes(limit)) : lang === "fa" ? "\u0646\u0627\u0645\u062D\u062F\u0648\u062F" : "Unlimited"}</span></div>
          <div class="usage-row"><span class="k">${lang === "fa" ? "\u0628\u0627\u0642\u06CC\u200C\u0645\u0627\u0646\u062F\u0647" : "Remaining"}</span><span class="v green">${limit > 0 ? bdi(formatBytes(remaining)) : "\u221E"}</span></div>
        </div>
      </div>
    </section>

    <aside class="side">
      <div class="stat-card">
        <div class="k">${lang === "fa" ? "\u062A\u0631\u0627\u0641\u06CC\u06A9 \u06A9\u0644" : "Lifetime Traffic"}</div>
        <div class="v">${bdi(formatBytes(user.lifetimeUsed || used))}</div>
      </div>
      <div class="stat-card">
        <div class="k">${lang === "fa" ? "\u062A\u0627\u0631\u06CC\u062E \u0627\u0646\u0642\u0636\u0627" : "Expiry Date"}</div>
        <div class="v small" data-date="${user.expire || 0}">${user.expire ? new Date(user.expire * 1e3).toLocaleString(lang === "fa" ? "fa-IR" : "en-US", { month: "short", day: "numeric", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "\u2014"}</div>
      </div>
      <div class="stat-card">
        <div class="k">${lang === "fa" ? "\u0622\u062E\u0631\u06CC\u0646 \u0627\u062A\u0635\u0627\u0644" : "Last Online"}</div>
        <div class="v small"><span class="online"><span class="dot ${online ? "" : "off"}"></span>${user.lastOnline ? new Date(user.lastOnline * 1e3).toLocaleString(lang === "fa" ? "fa-IR" : "en-US", { month: "short", day: "numeric", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "\u2014"}</span></div>
      </div>
    </aside>

    <section class="card links-card">
      <div class="card-head">
        <div class="card-title">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"></path><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"></path></svg>
          <span>${lang === "fa" ? "\u0644\u06CC\u0646\u06A9\u200C\u0647\u0627\u06CC \u067E\u06CC\u06A9\u0631\u0628\u0646\u062F\u06CC" : "Configuration Links"}</span>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <button class="icon-btn" style="width:auto;padding:0 10px;font-size:12px;gap:6px;display:inline-flex" data-copy="${escapeHtml(subUrl || "")}">${lang === "fa" ? "\u06A9\u067E\u06CC \u0644\u06CC\u0646\u06A9 \u0627\u0634\u062A\u0631\u0627\u06A9" : "Copy Sub"}</button>
          <button class="icon-btn" style="width:auto;padding:0 10px;font-size:12px;gap:6px;display:inline-flex" data-qr="${escapeHtml(subUrl || "")}" data-qr-title="Subscription URL">QR</button>
        </div>
      </div>
      ${settings.subNotice ? `<div style="margin:0 0 12px;padding:11px 14px;border-radius:10px;border:1px solid var(--border);background:var(--card-2);color:var(--fg);font-size:13px;line-height:1.6">📢 ${escapeHtml(settings.subNotice)}</div>` : ""}
      <div style="display:flex;flex-wrap:wrap;gap:7px;margin:0 0 14px">
        <a class="icon-btn" style="width:auto;padding:0 11px;font-size:12px;text-decoration:none" href="v2rayng://install-config?url=${encodeURIComponent(subUrl)}">v2rayNG</a>
        <a class="icon-btn" style="width:auto;padding:0 11px;font-size:12px;text-decoration:none" href="hiddify://import/${encodeURIComponent(subUrl)}#${encodeURIComponent(user.username)}">Hiddify</a>
        <a class="icon-btn" style="width:auto;padding:0 11px;font-size:12px;text-decoration:none" href="streisand://import/${encodeURIComponent(subUrl)}">Streisand</a>
        <a class="icon-btn" style="width:auto;padding:0 11px;font-size:12px;text-decoration:none" href="clash://install-config?url=${encodeURIComponent(subUrl + "/clash")}">Clash</a>
        <button class="icon-btn" style="width:auto;padding:0 11px;font-size:12px" data-copy="${escapeHtml(subUrl + "/singbox")}">Sing-box</button>
        <button class="icon-btn" style="width:auto;padding:0 11px;font-size:12px" data-copy="${escapeHtml(subUrl + "/fragment")}">Fragment</button>
        <button class="icon-btn" style="width:auto;padding:0 11px;font-size:12px" data-copy="${escapeHtml(subUrl + "/warp")}">WARP</button>
      </div>
      ${linkRows || `<div style="color:var(--muted);font-size:13px">${lang === "fa" ? "\u0647\u06CC\u0686 \u0644\u06CC\u0646\u06A9\u06CC \u0645\u0648\u062C\u0648\u062F \u0646\u06CC\u0633\u062A" : "No configuration links available"}</div>`}
    </section>

    <section class="card chart-card">
      <div class="card-head">
        <div class="card-title">${lang === "fa" ? "\u0622\u0645\u0627\u0631 \u0645\u0635\u0631\u0641" : "Usage Statistics"}</div>
        <div class="range-tabs" id="rangeTabs">
          <button class="active" data-range="12h">${lang === "fa" ? "\u06F1\u06F2 \u0633\u0627\u0639\u062A \u0627\u062E\u06CC\u0631" : "Last 12h"}</button>
          <button data-range="24h">${lang === "fa" ? "\u06F2\u06F4 \u0633\u0627\u0639\u062A \u0627\u062E\u06CC\u0631" : "Last 24h"}</button>
          <button data-range="7d">${lang === "fa" ? "\u06F7 \u0631\u0648\u0632 \u0627\u062E\u06CC\u0631" : "Last 7 days"}</button>
          <button data-range="30d">${lang === "fa" ? "\u06F3\u06F0 \u0631\u0648\u0632 \u0627\u062E\u06CC\u0631" : "Last 30 days"}</button>
        </div>
      </div>
      <div class="chart-wrap"><svg id="chart" viewBox="0 0 800 240" preserveAspectRatio="none"></svg></div>
    </section>
  </div>

  <footer>
    <div>Made with <span style="color:#f43f5e">\u2764</span> in <a href="https://github.com/PasarGuard/panel" target="_blank" rel="noopener">PasarGuard</a> Team</div>
    <a class="channel" href="${escapeHtml(channelUrl)}" target="_blank" rel="noopener">
      <svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor"><path d="M21.9 4.3 18.7 19c-.2 1-.9 1.3-1.8.8l-4.9-3.6-2.4 2.3c-.3.3-.5.5-1 .5l.4-5 9.1-8.2c.4-.4-.1-.6-.6-.2L6.3 12.4l-4.8-1.5c-1-.3-1-1 .2-1.5l18.7-7.2c.9-.3 1.6.2 1.5 1.1Z"></path></svg>
      <span>${escapeHtml(channelHandle)}</span>
    </a>
  </footer>
</div>

<div class="toast" id="toast"></div>
<div id="qrModal" style="display:none;position:fixed;inset:0;background:rgba(0,0,0,.72);backdrop-filter:blur(4px);z-index:80;place-items:center;padding:20px">
  <div style="background:#121216;border:1px solid #2a2a32;border-radius:18px;padding:24px;max-width:340px;width:100%;text-align:center">
    <div id="qrTitle" style="font-weight:700;font-size:15px;margin-bottom:14px;color:#f4f4f5">QR Code</div>
    <div id="qrBox" style="padding:10px;background:#fff;border-radius:14px;display:inline-block"></div>
    <div style="margin-top:16px;display:flex;gap:8px;justify-content:center">
      <button id="qrCopyBtn" class="icon-btn" style="width:auto;padding:0 14px;font-size:13px;background:#1d4ed8;border-color:#1d4ed8;color:#fff">${lang === "fa" ? "\u06A9\u067E\u06CC \u0644\u06CC\u0646\u06A9" : "Copy Link"}</button>
      <button id="qrCloseBtn" class="icon-btn" style="width:auto;padding:0 14px;font-size:13px">${lang === "fa" ? "\u0628\u0633\u062A\u0646" : "Close"}</button>
    </div>
  </div>
</div>

<script>

const QR = (() => {
  const EXP = new Uint8Array(512), LOG = new Uint8Array(256);
  let x = 1;
  for (let i = 0; i < 255; i++) { EXP[i] = x; LOG[x] = i; x <<= 1; if (x & 256) x ^= 0x11d; }
  for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255];
  const mul = (a, b) => (a && b ? EXP[LOG[a] + LOG[b]] : 0);
  const rsGen = (deg) => {
    let p = [1];
    for (let i = 0; i < deg; i++) {
      const n = new Array(p.length + 1).fill(0);
      for (let j = 0; j < p.length; j++) { n[j] ^= p[j]; n[j + 1] ^= mul(p[j], EXP[i]); }
      p = n;
    }
    return p;
  };
  const rsEnc = (data, ecLen) => {
    const g = rsGen(ecLen), r = data.concat(new Array(ecLen).fill(0));
    for (let i = 0; i < data.length; i++) { const c = r[i]; if (c) for (let j = 1; j < g.length; j++) r[i + j] ^= mul(g[j], c); }
    return r.slice(data.length);
  };
  const SPEC = [
    null,
    [7,1,19,0,0,[]],[10,1,34,0,0,[6,18]],[15,1,55,0,0,[6,22]],[20,1,80,0,0,[6,26]],
    [26,1,108,0,0,[6,30]],[18,2,68,0,0,[6,34]],[20,2,78,0,0,[6,22,38]],[24,2,97,0,0,[6,24,42]],
    [30,2,116,0,0,[6,26,46]],[18,2,68,2,69,[6,28,50]],[20,4,81,0,0,[6,30,54]],[24,2,92,2,93,[6,32,58]],
    [26,4,107,0,0,[6,34,62]],[30,3,115,1,116,[6,26,46,66]],[22,5,87,1,88,[6,26,48,70]]
  ];
  const fmtBits = (mask) => {
    const data = (1 << 3) | mask; let r = data << 10;
    for (let i = 14; i >= 10; i--) if ((r >> i) & 1) r ^= 0x537 << (i - 10);
    return ((data << 10) | r) ^ 0x5412;
  };
  const verBits = (v) => {
    let r = v << 12;
    for (let i = 17; i >= 12; i--) if ((r >> i) & 1) r ^= 0x1f25 << (i - 12);
    return (v << 12) | r;
  };
  function toSvg(text, sizePx = 220) {
    const bytes = Array.from(new TextEncoder().encode(String(text || "")));
    let ver = 0;
    for (let v = 1; v < SPEC.length; v++) {
      const [, b1, d1, b2, d2] = SPEC[v];
      if (bytes.length + (v < 10 ? 2 : 3) <= b1 * d1 + b2 * d2) { ver = v; break; }
    }
    if (!ver) return "<div style='color:#9b9ba3;font-size:12px'>URI too long for QR</div>";
    const [ecLen, b1, d1, b2, d2, align] = SPEC[ver];
    const totalData = b1 * d1 + b2 * d2;
    const bits = [];
    const pushBits = (val, len) => { for (let i = len - 1; i >= 0; i--) bits.push((val >> i) & 1); };
    pushBits(4, 4); pushBits(bytes.length, ver < 10 ? 8 : 16);
    for (const b of bytes) pushBits(b, 8);
    for (let i = 0; i < 4 && bits.length < totalData * 8; i++) bits.push(0);
    while (bits.length % 8) bits.push(0);
    const cw = [];
    for (let i = 0; i < bits.length; i += 8) { let b = 0; for (let j = 0; j < 8; j++) b = (b << 1) | bits[i + j]; cw.push(b); }
    const pad = [0xec, 0x11]; let pi = 0;
    while (cw.length < totalData) cw.push(pad[pi++ & 1]);
    const dataBlocks = [], ecBlocks = []; let pos = 0;
    for (let i = 0; i < b1; i++) { const blk = cw.slice(pos, pos + d1); pos += d1; dataBlocks.push(blk); ecBlocks.push(rsEnc(blk, ecLen)); }
    for (let i = 0; i < b2; i++) { const blk = cw.slice(pos, pos + d2); pos += d2; dataBlocks.push(blk); ecBlocks.push(rsEnc(blk, ecLen)); }
    const finalBytes = [], maxD = Math.max(d1, d2);
    for (let i = 0; i < maxD; i++) for (const blk of dataBlocks) if (i < blk.length) finalBytes.push(blk[i]);
    for (let i = 0; i < ecLen; i++) for (const blk of ecBlocks) finalBytes.push(blk[i]);
    const n = 17 + 4 * ver;
    const grid = Array.from({ length: n }, () => new Int8Array(n).fill(-1));
    const func = Array.from({ length: n }, () => new Uint8Array(n));
    const set = (r, c, v) => { if (r >= 0 && r < n && c >= 0 && c < n) { grid[r][c] = v ? 1 : 0; func[r][c] = 1; } };
    const finder = (r0, c0) => {
      for (let r = -1; r <= 7; r++) for (let c = -1; c <= 7; c++) {
        const on = (r >= 0 && r <= 6 && (c === 0 || c === 6)) || (c >= 0 && c <= 6 && (r === 0 || r === 6)) || (r >= 2 && r <= 4 && c >= 2 && c <= 4);
        set(r0 + r, c0 + c, on);
      }
    };
    finder(0, 0); finder(0, n - 7); finder(n - 7, 0);
    for (let i = 8; i < n - 8; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
    for (const r0 of align) for (const c0 of align) {
      if (func[r0][c0]) continue;
      for (let r = -2; r <= 2; r++) for (let c = -2; c <= 2; c++) set(r0 + r, c0 + c, Math.max(Math.abs(r), Math.abs(c)) !== 1);
    }
    set(n - 8, 8, 1);
    for (let i = 0; i < 9; i++) { if (i !== 6) { set(8, i, 0); set(i, 8, 0); } }
    for (let i = 0; i < 8; i++) { set(8, n - 1 - i, 0); set(n - 1 - i, 8, 0); }
    if (ver >= 7) {
      const vb = verBits(ver);
      for (let i = 0; i < 18; i++) {
        const bit = (vb >> i) & 1, r = Math.floor(i / 3), c = n - 11 + (i % 3);
        set(r, c, bit); set(c, r, bit);
      }
    }
    const stream = [];
    for (const b of finalBytes) for (let i = 7; i >= 0; i--) stream.push((b >> i) & 1);
    let bi = 0;
    for (let right = n - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5;
      const up = ((right + 1) & 2) === 0;
      for (let vert = 0; vert < n; vert++) {
        const r = up ? n - 1 - vert : vert;
        for (let j = 0; j < 2; j++) {
          const c = right - j;
          if (!func[r][c]) {
            let bit = bi < stream.length ? stream[bi++] : 0;
            if ((r + c) % 2 === 0) bit ^= 1;
            grid[r][c] = bit;
          }
        }
      }
    }
    const fb = fmtBits(0);
    for (let i = 0; i <= 5; i++) set(8, i, (fb >> (14 - i)) & 1);
    set(8, 7, (fb >> 8) & 1); set(8, 8, (fb >> 7) & 1); set(7, 8, (fb >> 6) & 1);
    for (let i = 9; i < 15; i++) set(14 - i, 8, (fb >> (14 - i)) & 1);
    for (let i = 0; i < 8; i++) set(8, n - 1 - i, (fb >> i) & 1);
    for (let i = 0; i < 7; i++) set(n - 7 + i, 8, (fb >> (14 - i)) & 1);
    const q = 3, dim = n + q * 2;
    let rects = "";
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (grid[r][c] === 1) rects += "M" + (c + q) + "," + (r + q) + "h1v1h-1z";
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + dim + ' ' + dim + '" width="' + sizePx + '" height="' + sizePx + '" style="background:#ffffff;border-radius:14px;display:block;margin:0 auto"><rect width="' + dim + '" height="' + dim + '" fill="#ffffff"/><path d="' + rects + '" fill="#09090b"/></svg>';
  }
  return { toSvg };
})();

const SERIES = ${JSON.stringify(chartPoints.map((p) => ({ t: p.t, v: p.v })))};
const TOTAL = ${JSON.stringify(used)};
const LOCALE = ${JSON.stringify(lang)};

function fmtB(bytes) {
  const n = Number(bytes) || 0;
  const units = ["B", "KB", "MB", "GB", "TB"];
  let i = 0;
  let value = n;
  while (value >= 1024 && i < units.length - 1) { value /= 1024; i++; }
  return (i === 0 ? value.toFixed(0) : value.toFixed(2)) + " " + units[i];
}

const chart = document.getElementById("chart");
const NS = "http://www.w3.org/2000/svg";
let activeRange = "12h";

function drawChart(range) {
  const now = Math.floor(Date.now() / 1000);
  const spans = { "12h": 12 * 3600, "24h": 24 * 3600, "7d": 7 * 86400, "30d": 30 * 86400 };
  const span = spans[range] || spans["12h"];
  const from = now - span;
  let points = SERIES.filter((p) => p.t >= from);
  if (points.length < 2) points = SERIES.slice(-2);
  const buckets = range === "12h" ? 12 : range === "24h" ? 24 : 7;
  const map = new Map();
  for (const p of points) {
    const size = span / buckets;
    const key = Math.floor(p.t / size) * size;
    map.set(key, (map.get(key) || 0) + p.v);
  }
  const values = [...map.entries()].sort((a, b) => a[0] - b[0]);
  const max = Math.max(1, ...values.map((v) => v[1]));
  const W = 800, H = 220, PAD = 8;
  const stepX = values.length > 1 ? (W - PAD * 2) / (values.length - 1) : W;
  const coords = values.map((v, i) => [PAD + i * stepX, H - PAD - (v[1] / max) * (H - PAD * 2 - 10)]);
  chart.innerHTML = "";
  const defs = document.createElementNS(NS, "defs");
  defs.innerHTML = '<linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#3b82f6" stop-opacity="0.45"/><stop offset="100%" stop-color="#3b82f6" stop-opacity="0.02"/></linearGradient>';
  chart.appendChild(defs);
  if (coords.length > 1) {
    let lineD = "M " + coords[0][0] + " " + coords[0][1];
    for (let i = 1; i < coords.length; i++) {
      const [x0, y0] = coords[i - 1];
      const [x1, y1] = coords[i];
      const cx = (x0 + x1) / 2;
      lineD += " C " + cx + " " + y0 + ", " + cx + " " + y1 + ", " + x1 + " " + y1;
    }
    const areaD = "M " + coords[0][0] + " " + H + " L " + coords[0][0] + " " + coords[0][1] + lineD.slice(lineD.indexOf(" C")) + " L " + coords[coords.length - 1][0] + " " + H + " Z";
    const area = document.createElementNS(NS, "path");
    area.setAttribute("d", areaD);
    area.setAttribute("fill", "url(#g)");
    chart.appendChild(area);
    const line = document.createElementNS(NS, "path");
    line.setAttribute("d", lineD);
    line.setAttribute("fill", "none");
    line.setAttribute("stroke", "#3b82f6");
    line.setAttribute("stroke-width", "2.5");
    line.setAttribute("stroke-linejoin", "round");
    chart.appendChild(line);
  }
  values.forEach((v, i) => {
    if (i % Math.ceil(values.length / 6) !== 0 && i !== values.length - 1) return;
    const label = document.createElementNS(NS, "text");
    label.setAttribute("x", coords[i][0]);
    label.setAttribute("y", H + 16);
    label.setAttribute("text-anchor", "middle");
    label.setAttribute("fill", "#6b6b75");
    label.setAttribute("font-size", "11");
    label.textContent = new Date(v[0] * 1000).toLocaleTimeString(LOCALE === "fa" ? "fa-IR" : "en-US", { hour: "2-digit", minute: "2-digit", hour12: false });
    chart.appendChild(label);
  });
}

function toast(message) {
  const el = document.getElementById("toast");
  el.textContent = message;
  el.classList.add("show");
  clearTimeout(window.__toastT);
  window.__toastT = setTimeout(() => el.classList.remove("show"), 1800);
}

document.addEventListener("click", (event) => {
  const qrBtn = event.target.closest("[data-qr]");
  if (qrBtn) {
    const val = qrBtn.getAttribute("data-qr");
    const ttl = qrBtn.getAttribute("data-qr-title") || "QR Code";
    document.getElementById("qrTitle").textContent = ttl;
    document.getElementById("qrBox").innerHTML = QR.toSvg(val, 220);
    document.getElementById("qrCopyBtn").setAttribute("data-copy", val);
    document.getElementById("qrModal").style.display = "grid";
    return;
  }
  if (event.target.id === "qrModal" || event.target.closest("#qrCloseBtn")) {
    document.getElementById("qrModal").style.display = "none";
    return;
  }
  const copyBtn = event.target.closest("[data-copy]");
  if (copyBtn) {
    const value = copyBtn.getAttribute("data-copy");
    navigator.clipboard.writeText(value).then(
      () => toast(LOCALE === "fa" ? "\u06A9\u067E\u06CC \u0634\u062F" : "Copied to clipboard"),
      () => toast(LOCALE === "fa" ? "\u06A9\u067E\u06CC \u0646\u0634\u062F" : "Copy failed")
    );
    return;
  }
  const tab = event.target.closest("#rangeTabs button");
  if (tab) {
    document.querySelectorAll("#rangeTabs button").forEach((b) => b.classList.remove("active"));
    tab.classList.add("active");
    activeRange = tab.dataset.range;
    try { const savedTheme = localStorage.getItem("pg_sub_theme"); if (savedTheme) document.documentElement.dataset.theme = savedTheme; } catch {}
drawChart(activeRange);
    return;
  }
  if (event.target.closest("#refresh")) {
    location.reload();
    return;
  }
  if (event.target.closest("#themeBtn")) {
    const next = document.documentElement.dataset.theme === "light" ? "dark" : "light";
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem("pg_sub_theme", next); } catch {}
    return;
  }
  if (event.target.closest("#langBtn")) {
    document.cookie = "pg_lang=" + (LOCALE === "fa" ? "en" : "fa") + "; path=/; max-age=31536000";
    location.reload();
  }
});

drawChart(activeRange);
</script>
</body>
</html>`;
}
function renderSubError(settings, message) {
  return `<!doctype html>
<html lang="en" data-theme="dark"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Subscription not found \xB7 ${escapeHtml(settings.panelName || "PasarGuard")}</title>
<style>
body{margin:0;min-height:100vh;display:grid;place-items:center;background:#0b0b0d;color:#f4f4f5;
font-family:"Vazirmatn","Inter","Segoe UI",system-ui,sans-serif;background-image:linear-gradient(to right,rgba(255,255,255,.03) 1px,transparent 1px),linear-gradient(to bottom,rgba(255,255,255,.03) 1px,transparent 1px);background-size:56px 56px}
.card{border:1px solid #242429;background:#121216;border-radius:18px;padding:44px;max-width:440px;text-align:center}
h1{font-size:22px;margin:0 0 10px}
p{color:#9b9ba3;font-size:14px;line-height:1.7;margin:0 0 22px}
a{color:#93c5fd;text-decoration:none;font-size:13px}
</style></head>
<body><div class="card">
<h1>Subscription not found</h1>
<p>${escapeHtml(message || "This subscription link is invalid or has been revoked.")}</p>
<a href="${escapeHtml(settings.channelUrl || "https://t.me/tuunnel_net")}" target="_blank" rel="noopener">${escapeHtml(settings.channelHandle || "@tuunnel_net")}</a>
</div></body></html>`;
}

// src/ui/app.client.js
var app_client_default = [
  "(() => {",
  "  const boot = window.__PG_BOOT__ || {};",
  "  const root = document.getElementById(\"app\");",
  "  const toasts = document.getElementById(\"toasts\");",
  "",
  "  const state = {",
  "    admin: boot.admin || { username: \"admin\", role: \"owner\" },",
  "    settings: boot.settings || {},",
  "    page: \"dashboard\",",
  "    lang: boot.settings && boot.settings.language === \"fa\" ? \"fa\" : \"en\",",
  "    theme: localStorage.getItem(\"pg_theme\") || (boot.settings && boot.settings.theme) || \"dark\",",
  "    range: \"7d\",",
  "    statsRange: \"7d\",",
  "    userQuery: { search: \"\", status: \"\", sort: \"created_desc\", page: 1, limit: 10 },",
  "    cache: {},",
  "  };",
  "  const isFa = () => state.lang === \"fa\";",
  "",
  "const QR = (() => {",
  "  const EXP = new Uint8Array(512), LOG = new Uint8Array(256);",
  "  let x = 1;",
  "  for (let i = 0; i < 255; i++) { EXP[i] = x; LOG[x] = i; x <<= 1; if (x & 256) x ^= 0x11d; }",
  "  for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255];",
  "  const mul = (a, b) => (a && b ? EXP[LOG[a] + LOG[b]] : 0);",
  "  const rsGen = (deg) => {",
  "    let p = [1];",
  "    for (let i = 0; i < deg; i++) {",
  "      const n = new Array(p.length + 1).fill(0);",
  "      for (let j = 0; j < p.length; j++) { n[j] ^= p[j]; n[j + 1] ^= mul(p[j], EXP[i]); }",
  "      p = n;",
  "    }",
  "    return p;",
  "  };",
  "  const rsEnc = (data, ecLen) => {",
  "    const g = rsGen(ecLen), r = data.concat(new Array(ecLen).fill(0));",
  "    for (let i = 0; i < data.length; i++) { const c = r[i]; if (c) for (let j = 1; j < g.length; j++) r[i + j] ^= mul(g[j], c); }",
  "    return r.slice(data.length);",
  "  };",
  "  const SPEC = [",
  "    null,",
  "    [7,1,19,0,0,[]],[10,1,34,0,0,[6,18]],[15,1,55,0,0,[6,22]],[20,1,80,0,0,[6,26]],",
  "    [26,1,108,0,0,[6,30]],[18,2,68,0,0,[6,34]],[20,2,78,0,0,[6,22,38]],[24,2,97,0,0,[6,24,42]],",
  "    [30,2,116,0,0,[6,26,46]],[18,2,68,2,69,[6,28,50]],[20,4,81,0,0,[6,30,54]],[24,2,92,2,93,[6,32,58]],",
  "    [26,4,107,0,0,[6,34,62]],[30,3,115,1,116,[6,26,46,66]],[22,5,87,1,88,[6,26,48,70]]",
  "  ];",
  "  const fmtBits = (mask) => {",
  "    const data = (1 << 3) | mask; let r = data << 10;",
  "    for (let i = 14; i >= 10; i--) if ((r >> i) & 1) r ^= 0x537 << (i - 10);",
  "    return ((data << 10) | r) ^ 0x5412;",
  "  };",
  "  const verBits = (v) => {",
  "    let r = v << 12;",
  "    for (let i = 17; i >= 12; i--) if ((r >> i) & 1) r ^= 0x1f25 << (i - 12);",
  "    return (v << 12) | r;",
  "  };",
  "  function toSvg(text, sizePx = 220) {",
  "    const bytes = Array.from(new TextEncoder().encode(String(text || \"\")));",
  "    let ver = 0;",
  "    for (let v = 1; v < SPEC.length; v++) {",
  "      const [, b1, d1, b2, d2] = SPEC[v];",
  "      if (bytes.length + (v < 10 ? 2 : 3) <= b1 * d1 + b2 * d2) { ver = v; break; }",
  "    }",
  "    if (!ver) return \"<div style='color:#9b9ba3;font-size:12px'>URI too long for QR</div>\";",
  "    const [ecLen, b1, d1, b2, d2, align] = SPEC[ver];",
  "    const totalData = b1 * d1 + b2 * d2;",
  "    const bits = [];",
  "    const pushBits = (val, len) => { for (let i = len - 1; i >= 0; i--) bits.push((val >> i) & 1); };",
  "    pushBits(4, 4); pushBits(bytes.length, ver < 10 ? 8 : 16);",
  "    for (const b of bytes) pushBits(b, 8);",
  "    for (let i = 0; i < 4 && bits.length < totalData * 8; i++) bits.push(0);",
  "    while (bits.length % 8) bits.push(0);",
  "    const cw = [];",
  "    for (let i = 0; i < bits.length; i += 8) { let b = 0; for (let j = 0; j < 8; j++) b = (b << 1) | bits[i + j]; cw.push(b); }",
  "    const pad = [0xec, 0x11]; let pi = 0;",
  "    while (cw.length < totalData) cw.push(pad[pi++ & 1]);",
  "    const dataBlocks = [], ecBlocks = []; let pos = 0;",
  "    for (let i = 0; i < b1; i++) { const blk = cw.slice(pos, pos + d1); pos += d1; dataBlocks.push(blk); ecBlocks.push(rsEnc(blk, ecLen)); }",
  "    for (let i = 0; i < b2; i++) { const blk = cw.slice(pos, pos + d2); pos += d2; dataBlocks.push(blk); ecBlocks.push(rsEnc(blk, ecLen)); }",
  "    const finalBytes = [], maxD = Math.max(d1, d2);",
  "    for (let i = 0; i < maxD; i++) for (const blk of dataBlocks) if (i < blk.length) finalBytes.push(blk[i]);",
  "    for (let i = 0; i < ecLen; i++) for (const blk of ecBlocks) finalBytes.push(blk[i]);",
  "    const n = 17 + 4 * ver;",
  "    const grid = Array.from({ length: n }, () => new Int8Array(n).fill(-1));",
  "    const func = Array.from({ length: n }, () => new Uint8Array(n));",
  "    const set = (r, c, v) => { if (r >= 0 && r < n && c >= 0 && c < n) { grid[r][c] = v ? 1 : 0; func[r][c] = 1; } };",
  "    const finder = (r0, c0) => {",
  "      for (let r = -1; r <= 7; r++) for (let c = -1; c <= 7; c++) {",
  "        const on = (r >= 0 && r <= 6 && (c === 0 || c === 6)) || (c >= 0 && c <= 6 && (r === 0 || r === 6)) || (r >= 2 && r <= 4 && c >= 2 && c <= 4);",
  "        set(r0 + r, c0 + c, on);",
  "      }",
  "    };",
  "    finder(0, 0); finder(0, n - 7); finder(n - 7, 0);",
  "    for (let i = 8; i < n - 8; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }",
  "    for (const r0 of align) for (const c0 of align) {",
  "      if (func[r0][c0]) continue;",
  "      for (let r = -2; r <= 2; r++) for (let c = -2; c <= 2; c++) set(r0 + r, c0 + c, Math.max(Math.abs(r), Math.abs(c)) !== 1);",
  "    }",
  "    set(n - 8, 8, 1);",
  "    for (let i = 0; i < 9; i++) { if (i !== 6) { set(8, i, 0); set(i, 8, 0); } }",
  "    for (let i = 0; i < 8; i++) { set(8, n - 1 - i, 0); set(n - 1 - i, 8, 0); }",
  "    if (ver >= 7) {",
  "      const vb = verBits(ver);",
  "      for (let i = 0; i < 18; i++) {",
  "        const bit = (vb >> i) & 1, r = Math.floor(i / 3), c = n - 11 + (i % 3);",
  "        set(r, c, bit); set(c, r, bit);",
  "      }",
  "    }",
  "    const stream = [];",
  "    for (const b of finalBytes) for (let i = 7; i >= 0; i--) stream.push((b >> i) & 1);",
  "    let bi = 0;",
  "    for (let right = n - 1; right >= 1; right -= 2) {",
  "      if (right === 6) right = 5;",
  "      const up = ((right + 1) & 2) === 0;",
  "      for (let vert = 0; vert < n; vert++) {",
  "        const r = up ? n - 1 - vert : vert;",
  "        for (let j = 0; j < 2; j++) {",
  "          const c = right - j;",
  "          if (!func[r][c]) {",
  "            let bit = bi < stream.length ? stream[bi++] : 0;",
  "            if ((r + c) % 2 === 0) bit ^= 1;",
  "            grid[r][c] = bit;",
  "          }",
  "        }",
  "      }",
  "    }",
  "    const fb = fmtBits(0);",
  "    for (let i = 0; i <= 5; i++) set(8, i, (fb >> (14 - i)) & 1);",
  "    set(8, 7, (fb >> 8) & 1); set(8, 8, (fb >> 7) & 1); set(7, 8, (fb >> 6) & 1);",
  "    for (let i = 9; i < 15; i++) set(14 - i, 8, (fb >> (14 - i)) & 1);",
  "    for (let i = 0; i < 8; i++) set(8, n - 1 - i, (fb >> i) & 1);",
  "    for (let i = 0; i < 7; i++) set(n - 7 + i, 8, (fb >> (14 - i)) & 1);",
  "    const q = 3, dim = n + q * 2;",
  "    let rects = \"\";",
  "    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (grid[r][c] === 1) rects += \"M\" + (c + q) + \",\" + (r + q) + \"h1v1h-1z\";",
  "    return `<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 ${dim} ${dim}\" width=\"${sizePx}\" height=\"${sizePx}\" style=\"background:#ffffff;border-radius:14px;display:block;margin:0 auto\"><rect width=\"${dim}\" height=\"${dim}\" fill=\"#ffffff\"/><path d=\"${rects}\" fill=\"#09090b\"/></svg>`;",
  "  }",
  "  return { toSvg };",
  "})();",
  "",
  "  const L = (en, fa) => (isFa() ? fa : en);",
  "",
  "  document.documentElement.dataset.theme = state.theme;",
  "  document.documentElement.lang = state.lang;",
  "  document.documentElement.dir = isFa() ? \"rtl\" : \"ltr\";",
  "",
  "  const ICONS = {",
  "    dashboard: '<rect x=\"3\" y=\"3\" width=\"7\" height=\"7\" rx=\"1.5\"/><rect x=\"14\" y=\"3\" width=\"7\" height=\"7\" rx=\"1.5\"/><rect x=\"3\" y=\"14\" width=\"7\" height=\"7\" rx=\"1.5\"/><rect x=\"14\" y=\"14\" width=\"7\" height=\"7\" rx=\"1.5\"/>',",
  "    users: '<path d=\"M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2\"/><circle cx=\"9\" cy=\"7\" r=\"4\"/><path d=\"M22 21v-2a4 4 0 0 0-3-3.87\"/><path d=\"M16 3.13a4 4 0 0 1 0 7.75\"/>',",
  "    stats: '<path d=\"M3 3v18h18\"/><path d=\"m7 14 3-4 3 3 4-6\"/>',",
  "    hosts: '<rect x=\"2\" y=\"3\" width=\"20\" height=\"7\" rx=\"2\"/><rect x=\"2\" y=\"14\" width=\"20\" height=\"7\" rx=\"2\"/><path d=\"M6 6.5h.01M6 17.5h.01\"/>',",
  "    groups: '<path d=\"M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2\"/><circle cx=\"9\" cy=\"7\" r=\"4\"/><path d=\"M23 21v-2a4 4 0 0 0-3-3.87\"/><path d=\"M16 3.13a4 4 0 0 1 0 7.75\"/>',",
  "    admins: '<path d=\"M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z\"/><path d=\"m9 12 2 2 4-4\"/>',",
  "    nodes: '<circle cx=\"5\" cy=\"5\" r=\"2.5\"/><circle cx=\"19\" cy=\"5\" r=\"2.5\"/><circle cx=\"12\" cy=\"19\" r=\"2.5\"/><path d=\"M7.5 5h9M6 7.3l4.2 9.4M18 7.3l-4.2 9.4\"/>',",
  "    templates: '<rect x=\"3\" y=\"3\" width=\"18\" height=\"18\" rx=\"2\"/><path d=\"M3 9h18M9 21V9\"/>',",
  "    bulk: '<path d=\"m12 2 9 5-9 5-9-5 9-5Z\"/><path d=\"m3 12 9 5 9-5\"/><path d=\"m3 17 9 5 9-5\"/>',",
  "    settings: '<circle cx=\"12\" cy=\"12\" r=\"3\"/><path d=\"M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.6 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09c.7 0 1.31-.42 1.51-1a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.6a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9c.16.66.71 1.14 1.38 1.14H21a2 2 0 1 1 0 4h-.09c-.67 0-1.22.48-1.51 1Z\"/>',",
  "    cpu: '<rect x=\"4\" y=\"4\" width=\"16\" height=\"16\" rx=\"2\"/><rect x=\"9\" y=\"9\" width=\"6\" height=\"6\"/><path d=\"M9 2v2M15 2v2M9 20v2M15 20v2M2 9h2M2 15h2M20 9h2M20 15h2\"/>',",
  "    ram: '<rect x=\"2\" y=\"6\" width=\"20\" height=\"12\" rx=\"2\"/><path d=\"M6 18v3M10 18v3M14 18v3M18 18v3M6 10h12\"/>',",
  "    traffic: '<ellipse cx=\"12\" cy=\"5\" rx=\"8\" ry=\"3\"/><path d=\"M4 5v6c0 1.7 3.6 3 8 3s8-1.3 8-3V5\"/><path d=\"M4 11v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6\"/>',",
  "    online: '<circle cx=\"12\" cy=\"8\" r=\"4\"/><path d=\"M5 21v-1a6 6 0 0 1 6-6h2a6 6 0 0 1 6 6v1\"/>',",
  "    plus: '<path d=\"M12 5v14M5 12h14\"/>',",
  "    search: '<circle cx=\"11\" cy=\"11\" r=\"7\"/><path d=\"m21 21-4.3-4.3\"/>',",
  "    filter: '<path d=\"M22 3H2l8 9.46V19l4 2v-8.54L22 3Z\"/>',",
  "    sort: '<path d=\"m7 4v16M7 4l-3 3M7 4l3 3\"/><path d=\"M17 20V4M17 20l-3-3M17 20l3-3\"/>',",
  "    columns: '<rect x=\"3\" y=\"4\" width=\"18\" height=\"16\" rx=\"2\"/><path d=\"M9 4v16M15 4v16\"/>',",
  "    refresh: '<path d=\"M21 12a9 9 0 1 1-3-6.7L21 8\"/><path d=\"M21 3v5h-5\"/>',",
  "    more: '<circle cx=\"12\" cy=\"5\" r=\"1\"/><circle cx=\"12\" cy=\"12\" r=\"1\"/><circle cx=\"12\" cy=\"19\" r=\"1\"/>',",
  "    link: '<path d=\"M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7\"/><path d=\"M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7\"/>',",
  "    copy: '<rect x=\"9\" y=\"9\" width=\"12\" height=\"12\" rx=\"2\"/><path d=\"M5 15V5a2 2 0 0 1 2-2h10\"/>',",
  "    qr: '<rect x=\"3\" y=\"3\" width=\"7\" height=\"7\" rx=\"1\"/><rect x=\"14\" y=\"3\" width=\"7\" height=\"7\" rx=\"1\"/><rect x=\"3\" y=\"14\" width=\"7\" height=\"7\" rx=\"1\"/><path d=\"M14 14h3v3h-3zM18 18h3v3h-3zM14 20h2M20 14v2\"/>',",
  "    trash: '<path d=\"M3 6h18M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6\"/>',",
  "    edit: '<path d=\"M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7\"/><path d=\"M18.5 2.5a2.1 2.1 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5Z\"/>',",
  "    check: '<path d=\"M20 6 9 17l-5-5\"/>',",
  "    x: '<path d=\"M18 6 6 18M6 6l12 12\"/>',",
  "    chevron: '<path d=\"m6 9 6 6 6-6\"/>',",
  "    chevronLeft: '<path d=\"m15 18-6-6 6-6\"/>',",
  "    chevronRight: '<path d=\"m9 18 6-6-6-6\"/>',",
  "    moon: '<path d=\"M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z\"/>',",
  "    sun: '<circle cx=\"12\" cy=\"12\" r=\"4\"/><path d=\"M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4\"/>',",
  "    logout: '<path d=\"M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4\"/><path d=\"m16 17 5-5-5-5\"/><path d=\"M21 12H9\"/>',",
  "    zap: '<path d=\"M13 2 3 14h9l-1 8 10-12h-9l1-8Z\"/>',",
  "    globe: '<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M3 12h18M12 3a15 15 0 0 1 0 18 15 15 0 0 1 0-18Z\"/>',",
  "    telegram: '<path d=\"M21.9 4.3 18.7 19c-.2 1-.9 1.3-1.8.8l-4.9-3.6-2.4 2.3c-.3.3-.5.5-1 .5l.4-5 9.1-8.2c.4-.4-.1-.6-.6-.2L6.3 12.4l-4.8-1.5c-1-.3-1-1 .2-1.5l18.7-7.2c.9-.3 1.6.2 1.5 1.1Z\"/>',",
  "    shield: '<path d=\"M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z\"/>',",
  "    key: '<circle cx=\"7.5\" cy=\"15.5\" r=\"4.5\"/><path d=\"m10.5 12.5 8-8M15 5l3 3M18 2l3 3\"/>',",
  "    arrowDown: '<path d=\"M12 5v14M19 12l-7 7-7-7\"/>',",
  "    arrowUp: '<path d=\"M12 19V5M5 12l7-7 7 7\"/>',",
  "    calendar: '<rect x=\"3\" y=\"4\" width=\"18\" height=\"18\" rx=\"2\"/><path d=\"M16 2v4M8 2v4M3 10h18\"/>',",
  "    clock: '<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M12 7v5l3 2\"/>',",
  "    alert: '<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M12 8v4M12 16h.01\"/>',",
  "    info: '<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M12 16v-4M12 8h.01\"/>',",
  "    external: '<path d=\"M15 3h6v6M10 14 21 3M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6\"/>',",
  "    menu: '<path d=\"M4 6h16M4 12h16M4 18h16\"/>',",
  "    database: '<ellipse cx=\"12\" cy=\"5\" rx=\"8\" ry=\"3\"/><path d=\"M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5\"/><path d=\"M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3\"/>',",
  "    activity: '<path d=\"M22 12h-4l-3 9L9 3l-3 9H2\"/>',",
  "    wifi: '<path d=\"M5 12.55a11 11 0 0 1 14.08 0M8.53 16.11a6 6 0 0 1 6.95 0M12 20h.01\"/>',",
  "    download: '<path d=\"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4\"/><path d=\"m7 10 5 5 5-5M12 15V3\"/>',",
  "    upload: '<path d=\"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4\"/><path d=\"m17 8-5-5-5 5M12 3v12\"/>',",
  "    send: '<path d=\"m22 2-7 20-4-9-9-4 20-7Z\"/><path d=\"M22 2 11 13\"/>',",
  "    lock: '<rect x=\"3\" y=\"11\" width=\"18\" height=\"11\" rx=\"2\"/><path d=\"M7 11V7a5 5 0 0 1 10 0v4\"/>',",
  "    eye: '<path d=\"M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z\"/><circle cx=\"12\" cy=\"12\" r=\"3\"/>',",
  "    server: '<rect x=\"2\" y=\"3\" width=\"20\" height=\"8\" rx=\"2\"/><rect x=\"2\" y=\"13\" width=\"20\" height=\"8\" rx=\"2\"/><path d=\"M6 7h.01M6 17h.01\"/>',",
  "    power: '<path d=\"M12 2v10M18.4 6.6a9 9 0 1 1-12.8 0\"/>',",
  "    reset: '<path d=\"M3 12a9 9 0 1 0 9-9 9 9 0 0 0-6.4 2.6L3 8\"/><path d=\"M3 3v5h5\"/>',",
  "    wifiOff: '<path d=\"M1 1l22 22M16.72 11.06A10.94 10.94 0 0 1 19 12.55M5 12.55a10.94 10.94 0 0 1 5.17-2.39M10.71 5.05A16 16 0 0 1 22.58 9M1.42 9a15.91 15.91 0 0 1 4.7-2.88M8.53 16.11a6 6 0 0 1 6.95 0M12 20h.01\"/>',",
  "    radar: '<circle cx=\"12\" cy=\"12\" r=\"9\"/><circle cx=\"12\" cy=\"12\" r=\"5\"/><circle cx=\"12\" cy=\"12\" r=\"1\"/><path d=\"M12 3v4M12 12l6.3-6.3\"/>',",
  "    compass: '<circle cx=\"12\" cy=\"12\" r=\"10\"/><polygon points=\"16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76\"/>',",
  "    shieldCheck: '<path d=\"M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z\"/><path d=\"m9 12 2 2 4-4\"/>',",
  "    flame: '<path d=\"M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z\"/>',",
  "    terminal: '<polyline points=\"4 17 10 11 4 5\"/><line x1=\"12\" y1=\"19\" x2=\"20\" y2=\"19\"/>',",
  "    sparkles: '<path d=\"m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3Z\"/>',",
  "    megaphone: '<path d=\"m3 11 18-5v12L3 14v-3z\"/><path d=\"M11.6 16.8a3 3 0 1 1-5.8-1.6\"/>',",
  "    bookmark: '<path d=\"m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z\"/>',",
  "    rocket: '<path d=\"M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z\"/><path d=\"m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z\"/><path d=\"M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0\"/><path d=\"M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5\"/>',",
  "  };",
  "",
  "  const icon = (name, size = 16) =>",
  "    `<svg viewBox=\"0 0 24 24\" width=\"${size}\" height=\"${size}\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\">${ICONS[name] || \"\"}</svg>`;",
  "",
  "  const esc = (value) =>",
  "    String(value ?? \"\")",
  "      .replace(/&/g, \"&amp;\")",
  "      .replace(/</g, \"&lt;\")",
  "      .replace(/>/g, \"&gt;\")",
  "      .replace(/\"/g, \"&quot;\")",
  "      .replace(/'/g, \"&#39;\");",
  "",
  "  const fmt = (bytes, digits = 2) => {",
  "    const n = Number(bytes) || 0;",
  "    const units = [\"B\", \"KB\", \"MB\", \"GB\", \"TB\"];",
  "    let i = 0;",
  "    let v = n;",
  "    while (v >= 1024 && i < units.length - 1) {",
  "      v /= 1024;",
  "      i++;",
  "    }",
  "    return `${i === 0 ? v.toFixed(0) : v.toFixed(digits)} ${units[i]}`;",
  "  };",
  "  const bytesParts = (bytes) => {",
  "    const text = fmt(bytes);",
  "    const [value, unit] = text.split(\" \");",
  "    return { value, unit };",
  "  };",
  "  const fmtDate = (ts) => {",
  "    if (!ts) return \"\u2014\";",
  "    return new Date(ts * 1000).toLocaleString(isFa() ? \"fa-IR\" : \"en-US\", {",
  "      month: \"short\",",
  "      day: \"numeric\",",
  "      year: \"numeric\",",
  "      hour: \"2-digit\",",
  "      minute: \"2-digit\",",
  "    });",
  "  };",
  "  const fmtDay = (ts) => {",
  "    if (!ts) return \"\u2014\";",
  "    return new Date(ts * 1000).toLocaleDateString(isFa() ? \"fa-IR\" : \"en-US\", { month: \"short\", day: \"numeric\", year: \"numeric\" });",
  "  };",
  "  const timeAgo = (ts) => {",
  "    if (!ts) return L(\"Never\", \"\u0647\u0631\u06af\u0632\");",
  "    const diff = Math.floor(Date.now() / 1000) - ts;",
  "    if (diff < 60) return L(\"just now\", \"\u0647\u0645\u06cc\u0646 \u062d\u0627\u0644\u0627\");",
  "    if (diff < 3600) return L(`${Math.floor(diff / 60)}m ago`, `${Math.floor(diff / 60)} \u062f\u0642\u06cc\u0642\u0647 \u067e\u06cc\u0634`);",
  "    if (diff < 86400) return L(`${Math.floor(diff / 3600)}h ago`, `${Math.floor(diff / 3600)} \u0633\u0627\u0639\u062a \u067e\u06cc\u0634`);",
  "    return L(`${Math.floor(diff / 86400)}d ago`, `${Math.floor(diff / 86400)} \u0631\u0648\u0632 \u067e\u06cc\u0634`);",
  "  };",
  "  const pct = (used, limit) => (limit > 0 ? Math.min(100, (used / limit) * 100) : 0);",
  "  const num = (value) => `<bdi dir=\"ltr\" style=\"unicode-bidi:isolate\">${value}</bdi>`;",
  "",
  "  async function api(path, options = {}) {",
  "    const res = await fetch(path, {",
  "      credentials: \"same-origin\",",
  "      headers: { \"content-type\": \"application/json\", ...(options.headers || {}) },",
  "      ...options,",
  "    });",
  "    let data = {};",
  "    try {",
  "      data = await res.json();",
  "    } catch {",
  "      data = {};",
  "    }",
  "    if (res.status === 401) {",
  "      location.href = \"/login\";",
  "      throw new Error(\"unauthorized\");",
  "    }",
  "    if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);",
  "    return data;",
  "  }",
  "",
  "  function toast(message, type = \"success\") {",
  "    const item = document.createElement(\"div\");",
  "    item.className = `toast ${type}`;",
  "    item.innerHTML = `${icon(type === \"error\" ? \"alert\" : \"check\", 15)}<span>${esc(message)}</span>`;",
  "    toasts.appendChild(item);",
  "    setTimeout(() => {",
  "      item.style.opacity = \"0\";",
  "      item.style.transform = \"translateY(6px)\";",
  "      item.style.transition = \"0.2s ease\";",
  "      setTimeout(() => item.remove(), 220);",
  "    }, 2600);",
  "  }",
  "",
  "  async function copyText(text) {",
  "    try {",
  "      await navigator.clipboard.writeText(text);",
  "      toast(L(\"Copied to clipboard\", \"\u062f\u0631 \u06a9\u0644\u06cc\u067e\u200c\u0628\u0648\u0631\u062f \u06a9\u067e\u06cc \u0634\u062f\"));",
  "    } catch {",
  "      toast(L(\"Copy failed\", \"\u06a9\u067e\u06cc \u0627\u0646\u062c\u0627\u0645 \u0646\u0634\u062f\"), \"error\");",
  "    }",
  "  }",
  "",
  "  function statusBadge(status) {",
  "    const labels = {",
  "      active: L(\"Active\", \"\u0641\u0639\u0627\u0644\"),",
  "      limited: L(\"Limited\", \"\u0645\u062d\u062f\u0648\u062f\"),",
  "      expired: L(\"Expired\", \"\u0645\u0646\u0642\u0636\u06cc\"),",
  "      on_hold: L(\"On hold\", \"\u062f\u0631 \u0627\u0646\u062a\u0638\u0627\u0631\"),",
  "      disabled: L(\"Disabled\", \"\u063a\u06cc\u0631\u0641\u0639\u0627\u0644\"),",
  "    };",
  "    return `<span class=\"badge badge-${status}\">${labels[status] || status}</span>`;",
  "  }",
  "",
  "  function drawArea(container, points, opts = {}) {",
  "    if (!container) return;",
  "    const NS = \"http://www.w3.org/2000/svg\";",
  "    const W = 800;",
  "    const H = opts.height || 230;",
  "    const PAD = 10;",
  "    container.innerHTML = \"\";",
  "    if (!points || points.length === 0) {",
  "      container.innerHTML = `<div class=\"empty\" style=\"padding:60px 10px\">${icon(\"activity\", 30)}<span>${L(\"No data for this period\", \"\u062f\u0627\u062f\u0647\u200c\u0627\u06cc \u0628\u0631\u0627\u06cc \u0627\u06cc\u0646 \u0628\u0627\u0632\u0647 \u0646\u06cc\u0633\u062a\")}</span></div>`;",
  "      return;",
  "    }",
  "    const max = Math.max(1, ...points.map((p) => p.v));",
  "    const stepX = points.length > 1 ? (W - PAD * 2) / (points.length - 1) : W;",
  "    const coords = points.map((p, i) => [PAD + i * stepX, H - 26 - (p.v / max) * (H - 46)]);",
  "    const svg = document.createElementNS(NS, \"svg\");",
  "    svg.setAttribute(\"viewBox\", `0 0 ${W} ${H}`);",
  "    svg.setAttribute(\"preserveAspectRatio\", \"none\");",
  "    const defs = document.createElementNS(NS, \"defs\");",
  "    const gid = `grad${Math.random().toString(36).slice(2, 7)}`;",
  "    defs.innerHTML = `<linearGradient id=\"${gid}\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0%\" stop-color=\"#3b82f6\" stop-opacity=\"0.38\"/><stop offset=\"100%\" stop-color=\"#3b82f6\" stop-opacity=\"0.01\"/></linearGradient>`;",
  "    svg.appendChild(defs);",
  "    for (let g = 0; g <= 3; g++) {",
  "      const line = document.createElementNS(NS, \"line\");",
  "      const y = PAD + (g * (H - 46)) / 3 + 10;",
  "      line.setAttribute(\"x1\", PAD);",
  "      line.setAttribute(\"x2\", W - PAD);",
  "      line.setAttribute(\"y1\", y);",
  "      line.setAttribute(\"y2\", y);",
  "      line.setAttribute(\"stroke\", \"rgba(255,255,255,0.05)\");",
  "      line.setAttribute(\"stroke-dasharray\", \"3 5\");",
  "      svg.appendChild(line);",
  "    }",
  "    let d = `M ${coords[0][0]} ${H - 26} L ${coords[0][0]} ${coords[0][1]}`;",
  "    for (let i = 1; i < coords.length; i++) {",
  "      const [x0, y0] = coords[i - 1];",
  "      const [x1, y1] = coords[i];",
  "      const cx = (x0 + x1) / 2;",
  "      d += ` C ${cx} ${y0}, ${cx} ${y1}, ${x1} ${y1}`;",
  "    }",
  "    const area = document.createElementNS(NS, \"path\");",
  "    area.setAttribute(\"d\", `${d} L ${coords[coords.length - 1][0]} ${H - 26} Z`);",
  "    area.setAttribute(\"fill\", `url(#${gid})`);",
  "    svg.appendChild(area);",
  "    const line = document.createElementNS(NS, \"path\");",
  "    line.setAttribute(\"d\", d);",
  "    line.setAttribute(\"fill\", \"none\");",
  "    line.setAttribute(\"stroke\", \"#3b82f6\");",
  "    line.setAttribute(\"stroke-width\", \"2.2\");",
  "    line.setAttribute(\"stroke-linejoin\", \"round\");",
  "    svg.appendChild(line);",
  "    const labelEvery = Math.max(1, Math.ceil(points.length / 7));",
  "    if (opts.labels !== false) points.forEach((p, i) => {",
  "      if (i % labelEvery !== 0 && i !== points.length - 1) return;",
  "      const text = document.createElementNS(NS, \"text\");",
  "      text.setAttribute(\"x\", coords[i][0]);",
  "      text.setAttribute(\"y\", H - 6);",
  "      text.setAttribute(\"text-anchor\", \"middle\");",
  "      text.setAttribute(\"fill\", \"var(--muted-2)\");",
  "      text.setAttribute(\"font-size\", \"11\");",
  "      text.textContent = new Date(p.t * 1000).toLocaleDateString(isFa() ? \"fa-IR\" : \"en-US\", { month: \"short\", day: \"numeric\" });",
  "      svg.appendChild(text);",
  "    });",
  "    container.appendChild(svg);",
  "  }",
  "",
  "  function dialog({ title, body, footer, wide, narrow, onClose }) {",
  "    const backdrop = document.createElement(\"div\");",
  "    backdrop.className = \"dialog-backdrop\";",
  "    backdrop.innerHTML = `<div class=\"dialog ${wide ? \"wide\" : \"\"} ${narrow ? \"narrow\" : \"\"}\" role=\"dialog\" aria-modal=\"true\">",
  "      <div class=\"dialog-head\"><h2>${title}</h2><button class=\"icon-btn\" data-close>${icon(\"x\")}</button></div>",
  "      <div class=\"dialog-body\">${body}</div>",
  "      ${footer ? `<div class=\"dialog-foot\">${footer}</div>` : \"\"}",
  "    </div>`;",
  "    document.body.appendChild(backdrop);",
  "    const close = () => {",
  "      backdrop.remove();",
  "      document.removeEventListener(\"keydown\", onKey);",
  "      if (onClose) onClose();",
  "    };",
  "    const onKey = (e) => {",
  "      if (e.key === \"Escape\") close();",
  "    };",
  "    document.addEventListener(\"keydown\", onKey);",
  "    backdrop.addEventListener(\"click\", (e) => {",
  "      if (e.target === backdrop || e.target.closest(\"[data-close]\")) close();",
  "    });",
  "    return { root: backdrop, close };",
  "  }",
  "",
  "  function confirmDialog(title, message, confirmLabel, danger = true) {",
  "    return new Promise((resolve) => {",
  "      const d = dialog({",
  "        title: esc(title),",
  "        narrow: true,",
  "        body: `<p style=\"margin:0;color:var(--muted);line-height:1.7\">${message}</p>`,",
  "        footer: `<button class=\"btn\" data-close>${L(\"Cancel\", \"\u0627\u0646\u0635\u0631\u0627\u0641\")}</button>",
  "          <button class=\"btn ${danger ? \"btn-danger\" : \"btn-primary\"}\" data-confirm>${esc(confirmLabel || L(\"Confirm\", \"\u062a\u0627\u06cc\u06cc\u062f\"))}</button>`,",
  "        onClose: () => resolve(false),",
  "      });",
  "      d.root.querySelector(\"[data-confirm]\").addEventListener(\"click\", () => {",
  "        resolve(true);",
  "        d.close();",
  "      });",
  "    });",
  "  }",
  "",
  "  const NAV = [",
  "    { key: \"dashboard\", labelEn: \"Dashboard\", labelFa: \"\u062f\u0627\u0634\u0628\u0648\u0631\u062f\", icon: \"dashboard\" },",
  "    { key: \"users\", labelEn: \"Users\", labelFa: \"\u06a9\u0627\u0631\u0628\u0631\u0627\u0646\", icon: \"users\" },",
  "    { key: \"statistics\", labelEn: \"Statistics\", labelFa: \"\u0622\u0645\u0627\u0631\", icon: \"stats\" },",
  "    { key: \"hosts\", labelEn: \"Hosts\", labelFa: \"\u0647\u0627\u0633\u062a\u200c\u0647\u0627\", icon: \"hosts\" },",
  "    { key: \"scanner\", labelEn: \"IP Scanner\", labelFa: \"\u0627\u0633\u06a9\u0646\u0631 \u0622\u06cc\u200c\u067e\u06cc\", icon: \"radar\" },",
  "    { key: \"proxies\", labelEn: \"External Proxy\", labelFa: \"\u067e\u0631\u0648\u06a9\u0633\u06cc \u062e\u0627\u0631\u062c\u06cc\", icon: \"compass\" },",
  "    { key: \"suggest\", labelEn: \"Suggest Hub\", labelFa: \"\u0645\u0646\u0627\u0628\u0639 \u0648 \u067e\u06cc\u0634\u0646\u0647\u0627\u062f\u0647\u0627\", icon: \"bookmark\" },",
  "    { key: \"channelbot\", labelEn: \"Channel Bot\", labelFa: \"\u0631\u0628\u0627\u062a \u06a9\u0627\u0646\u0627\u0644\", icon: \"megaphone\" },",
  "    { key: \"routing\", labelEn: \"Routing & Shield\", labelFa: \"\u0645\u0633\u06cc\u0631\u06cc\u0627\u0628\u06cc \u0648 \u0636\u062f\u062a\u0628\u0644\u06cc\u063a\", icon: \"shieldCheck\" },",
  "    { key: \"warp\", labelEn: \"WARP Pro\", labelFa: \"\u0648\u0627\u0631\u067e \u067e\u0631\u0648\", icon: \"flame\" },",
  "    { key: \"tools\", labelEn: \"Edge Toolkit\", labelFa: \"\u0627\u0628\u0632\u0627\u0631\u0647\u0627 \u0648 \u0639\u06cc\u0628\u200c\u06cc\u0627\u0628\u06cc\", icon: \"terminal\" },",
  "    { key: \"groups\", labelEn: \"Groups\", labelFa: \"\u06af\u0631\u0648\u0647\u200c\u0647\u0627\", icon: \"groups\" },",
  "    { key: \"admins\", labelEn: \"Admins\", labelFa: \"\u0645\u062f\u06cc\u0631\u0627\u0646\", icon: \"admins\" },",
  "    { key: \"nodes\", labelEn: \"Nodes\", labelFa: \"\u0646\u0648\u062f\u0647\u0627\", icon: \"nodes\" },",
  "    { key: \"templates\", labelEn: \"Templates\", labelFa: \"\u0642\u0627\u0644\u0628\u200c\u0647\u0627\", icon: \"templates\" },",
  "    { key: \"bulk\", labelEn: \"Bulk\", labelFa: \"\u0639\u0645\u0644\u06cc\u0627\u062a \u06af\u0631\u0648\u0647\u06cc\", icon: \"bulk\" },",
  "    { key: \"settings\", labelEn: \"Settings\", labelFa: \"\u062a\u0646\u0638\u06cc\u0645\u0627\u062a\", icon: \"settings\" },",
  "  ];",
  "",
  "  const LOGO = `<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 100 100\" fill=\"none\" class=\"brand-mark\" aria-hidden=\"true\"><defs><linearGradient id=\"pgLionG\" x1=\"15%\" y1=\"5%\" x2=\"85%\" y2=\"95%\"><stop offset=\"0%\" stop-color=\"#fbbf24\"/><stop offset=\"50%\" stop-color=\"#f59e0b\"/><stop offset=\"100%\" stop-color=\"#d97706\"/></linearGradient></defs><path d=\"M50 4 L62 15 L77 12 L82 26 L94 37 L87 52 L91 67 L77 75 L68 89 L50 96 L32 89 L23 75 L9 67 L13 52 L6 37 L18 26 L23 12 L38 15 Z\" fill=\"url(#pgLionG)\"/><path d=\"M50 22 L66 29 L72 44 L67 60 L58 72 L50 78 L42 72 L33 60 L28 44 L34 29 Z\" fill=\"#0f0f12\"/><path d=\"M24 23 L35 27 L29 36 Z\" fill=\"#0f0f12\"/><path d=\"M76 23 L65 27 L71 36 Z\" fill=\"#0f0f12\"/><path d=\"M50 26 L55 34 L50 40 L45 34 Z\" fill=\"url(#pgLionG)\"/><path d=\"M33 41 L46 45 L43 50 L34 46 Z\" fill=\"url(#pgLionG)\"/><path d=\"M67 41 L54 45 L57 50 L66 46 Z\" fill=\"url(#pgLionG)\"/><path d=\"M47 45 L53 45 L52 55 L57 59 L50 65 L43 59 L48 55 Z\" fill=\"url(#pgLionG)\"/><path d=\"M33 54 L41 56 L39 59 L34 57 Z\" fill=\"url(#pgLionG)\"/><path d=\"M67 54 L59 56 L61 59 L66 57 Z\" fill=\"url(#pgLionG)\"/><path d=\"M41 67 L50 72 L59 67 L56 73 L50 76.5 L44 73 Z\" fill=\"url(#pgLionG)\"/></svg>`;",
  "",
  "  function sidebar() {",
  "    const counts = state.cache.counts || {};",
  "    const items = NAV.map(",
  "      (item) => `<div class=\"nav-item ${state.page === item.key ? \"active\" : \"\"}\" data-act=\"nav\" data-page=\"${item.key}\">",
  "        ${icon(item.icon)}",
  "        <span>${isFa() ? item.labelFa : item.labelEn}</span>",
  "        ${item.key === \"users\" && counts.total ? `<span class=\"nav-count\">${counts.total}</span>` : \"\"}",
  "      </div>`",
  "    ).join(\"\");",
  "    return `<aside class=\"sidebar\" id=\"sidebar\">",
  "      <div class=\"brand\">",
  "        <span style=\"color:var(--fg)\">${LOGO}</span>",
  "        <div class=\"brand-text\">",
  "          <span class=\"brand-name\">${esc(state.settings.panelName || \"PasarGuard\")}</span>",
  "          <span class=\"brand-version\">v${esc(state.settings.panelVersion || \"5.6.0-cf\")}</span>",
  "        </div>",
  "      </div>",
  "      <nav class=\"nav\">",
  "        <div class=\"nav-section\">${L(\"Platform\", \"\u067e\u0644\u062a\u0641\u0631\u0645\")}</div>",
  "        ${items}",
  "      </nav>",
  "      <div class=\"sidebar-footer\">",
  "        <a class=\"channel-card\" href=\"${esc(state.settings.channelUrl || \"https://t.me/tuunnel_net\")}\" target=\"_blank\" rel=\"noopener\">",
  "          <span class=\"tg\">${icon(\"telegram\", 18)}</span>",
  "          <span class=\"meta\"><strong>${L(\"Creator Channel\", \"\u06a9\u0627\u0646\u0627\u0644 \u0633\u0627\u0632\u0646\u062f\u0647\")}</strong><span>${esc(state.settings.channelHandle || \"@tuunnel_net\")}</span></span>",
  "        </a>",
  "        <div class=\"user-chip\" data-act=\"user-menu\">",
  "          <span class=\"avatar\">${esc((state.admin.username || \"A\").slice(0, 1))}</span>",
  "          <span class=\"meta\">",
  "            <strong>${esc(state.admin.username)}</strong>",
  "            <span>${esc(state.admin.role)}</span>",
  "          </span>",
  "          ${icon(\"chevron\", 15)}",
  "        </div>",
  "      </div>",
  "    </aside>`;",
  "  }",
  "",
  "  function topbar(title, sub, actions) {",
  "    return `<header class=\"topbar\" id=\"topbar\">",
  "      <div class=\"row\" style=\"min-width:0\">",
  "        <button class=\"icon-btn menu-btn\" data-act=\"toggle-nav\">${icon(\"menu\", 18)}</button>",
  "        <div style=\"min-width:0\">",
  "          <h1 class=\"page-title\">${title}</h1>",
  "          <p class=\"page-sub\">${sub}</p>",
  "        </div>",
  "      </div>",
  "      <div class=\"page-actions\">${actions || \"\"}</div>",
  "    </header>`;",
  "  }",
  "",
  "  function themeActions() {",
  "    return `<button class=\"btn btn-icon btn-ghost\" data-act=\"theme\" title=\"Theme\">${icon(state.theme === \"dark\" ? \"sun\" : \"moon\")}</button>",
  "      <button class=\"btn btn-sm btn-ghost\" data-act=\"lang\" title=\"Language\">${isFa() ? \"EN\" : \"FA\"}</button>`;",
  "  }",
  "",
  "  function statCard({ label, iconName, value, unit, foot, accent }) {",
  "    return `<div class=\"stat-card\">",
  "      <div class=\"stat-top\">${icon(iconName, 17)}<span>${label}</span></div>",
  "      <div class=\"stat-value\"><bdi dir=\"ltr\" style=\"unicode-bidi:isolate\">${value}${unit ? `<span class=\"unit\">${unit}</span>` : \"\"}</bdi></div>",
  "      <div class=\"stat-bottom\">${foot || \"\"}</div>",
  "    </div>`;",
  "  }",
  "",
  "  async function loadDashboard() {",
  "    const data = await api(\"/api/overview\");",
  "    state.cache.counts = data.users;",
  "    state.cache.overview = data;",
  "    return data;",
  "  }",
  "",
  "  function dashboardChart() {",
  "    const ov = state.cache.overview;",
  "    if (!ov) return \"\";",
  "    return `<div class=\"chart-box\" id=\"dashChart\"></div>`;",
  "  }",
  "",
  "  function dashboardPage(data) {",
  "    const traffic = bytesParts(data.traffic.total);",
  "    const ramUsed = bytesParts(data.ram.used);",
  "    const ramTotal = bytesParts(data.ram.total);",
  "    const series = (data.series || []).map((p) => ({ t: p.bucket, v: p.upload + p.download }));",
  "    const admins = data.admins || [];",
  "    const online = data.online;",
  "    setTimeout(() => drawArea(document.getElementById(\"dashChart\"), series), 0);",
  "    const hasCleanIps = state.settings && state.settings.scanner && Array.isArray(state.settings.scanner.cleanIps) && state.settings.scanner.cleanIps.length > 0;",
  "    const isFreshStart = !state.settings.onboardingDone && !hasCleanIps && data.users.total === 0;",
  "    const emptyBanner = isFreshStart ? `<div class=\"card card-pad\" style=\"border-color:rgba(245,158,11,.45);background:linear-gradient(135deg,rgba(245,158,11,.10),rgba(59,130,246,.08));display:flex;align-items:center;justify-content:space-between;gap:16px;flex-wrap:wrap\">",
  "        <div class=\"row\" style=\"gap:14px\">",
  "          <span style=\"width:40px;height:40px;flex-shrink:0\">${LOGO}</span>",
  "          <div>",
  "            <div style=\"font-weight:700;font-size:15px\">${L(\"Start Here: Scan a Clean IP to Activate High-Speed Configs\", \"\u0634\u0631\u0648\u0639 \u06a9\u0627\u0631: \u0627\u0628\u062a\u062f\u0627 \u0622\u06cc\u200c\u067e\u06cc \u062a\u0645\u06cc\u0632 \u0627\u0633\u06a9\u0646 \u06a9\u0646\u06cc\u062f \u062a\u0627 \u06a9\u0627\u0646\u0641\u06cc\u06af\u200c\u0647\u0627 \u0648\u0635\u0644 \u0634\u0648\u0646\u062f\")}</div>",
  "            <div class=\"tiny muted\" style=\"margin-top:3px\">${L(\"Run the built-in Clean IP Scanner once and inject the fastest IPs into your configs.\", \"\u0641\u0642\u0637 \u06cc\u06a9 \u0628\u0627\u0631 \u0627\u0633\u06a9\u0646\u0631 \u0622\u06cc\u200c\u067e\u06cc \u0631\u0627 \u0627\u062c\u0631\u0627 \u06a9\u0646\u06cc\u062f \u0648 \u0628\u0647\u062a\u0631\u06cc\u0646 \u0622\u06cc\u200c\u067e\u06cc \u0631\u0627 \u0628\u0647 \u06a9\u0627\u0646\u0641\u06cc\u06af \u0627\u0636\u0627\u0641\u0647 \u06a9\u0646\u06cc\u062f.\")}</div>",
  "          </div>",
  "        </div>",
  "        <div class=\"row\" style=\"gap:8px;flex-wrap:wrap\">",
  "          <button class=\"btn btn-primary\" data-act=\"open-wizard\">${icon(\"radar\", 14)} ${L(\"Open IP Scanner\", \"\u0628\u0627\u0632 \u06a9\u0631\u062f\u0646 \u0627\u0633\u06a9\u0646\u0631 \u0622\u06cc\u200c\u067e\u06cc\")}</button>",
  "          <button class=\"btn\" data-act=\"quick-add-clean-ip\">${icon(\"plus\", 14)} ${L(\"Add Clean IP\", \"\u0627\u0641\u0632\u0648\u062f\u0646 \u062f\u0633\u062a\u06cc \u0622\u06cc\u200c\u067e\u06cc\")}</button>",
  "        </div>",
  "      </div>` : \"\";",
  "    return `<div class=\"stack\" style=\"gap:16px\">",
  "      ${emptyBanner}",
  "      <div class=\"stats-grid\">",
  "        ${statCard({",
  "          label: L(\"CPU Usage\", \"\u0645\u0635\u0631\u0641 \u067e\u0631\u062f\u0627\u0632\u0646\u062f\u0647\"),",
  "          iconName: \"cpu\",",
  "          value: `${data.cpu.usage}%`,",
  "          foot: `<span class=\"chip\">${icon(\"server\", 12)} ${data.cpu.cores} ${data.cpu.cores === 1 ? L(\"core\", \"\u0647\u0633\u062a\u0647\") : L(\"cores\", \"\u0647\u0633\u062a\u0647\")}</span><span class=\"tiny muted\">${esc(data.cpu.model)}</span>`,",
  "        })}",
  "        ${statCard({",
  "          label: L(\"RAM Usage\", \"\u0645\u0635\u0631\u0641 \u062d\u0627\u0641\u0638\u0647\"),",
  "          iconName: \"ram\",",
  "          value: `${Math.round(data.ram.used / 1024 ** 2)}<span class=\"unit\">MB / ${(data.ram.total / 1024 ** 3).toFixed(0)} GB</span>`,",
  "          foot: `<span class=\"chip\">${data.ram.percent}%</span><div class=\"progress\" style=\"max-width:120px\"><span style=\"width:${data.ram.percent}%\"></span></div>`,",
  "        })}",
  "        ${statCard({",
  "          label: L(\"Total Traffic\", \"\u062a\u0631\u0627\u0641\u06cc\u06a9 \u06a9\u0644\"),",
  "          iconName: \"traffic\",",
  "          value: traffic.value,",
  "          unit: traffic.unit,",
  "          foot: `<span class=\"chip green\">${icon(\"arrowDown\", 12)} ${num(fmt(data.traffic.download))}</span><span class=\"chip blue\">${icon(\"arrowUp\", 12)} ${num(fmt(data.traffic.upload))}</span>`,",
  "        })}",
  "        ${statCard({",
  "          label: L(\"Online Users\", \"\u06a9\u0627\u0631\u0628\u0631\u0627\u0646 \u0622\u0646\u0644\u0627\u06cc\u0646\"),",
  "          iconName: \"online\",",
  "          value: online,",
  "          foot: `<span class=\"chip green\">${icon(\"activity\", 12)} ${L(\"live sessions\", \"\u0646\u0634\u0633\u062a \u0641\u0639\u0627\u0644\")}</span><span class=\"tiny muted\">${data.users.total} ${L(\"total users\", \"\u06a9\u0627\u0631\u0628\u0631 \u06a9\u0644\")}</span>`,",
  "        })}",
  "      </div>",
  "",
  "      <div class=\"two-col\">",
  "        <div class=\"card\">",
  "          <div class=\"card-head\">",
  "            <h3 style=\"display:flex;align-items:center;gap:8px\">${icon(\"admins\", 16)} ${L(\"Total Admins\", \"\u0645\u062f\u06cc\u0631\u0627\u0646\")}</h3>",
  "            <div class=\"select\" style=\"width:190px;height:32px;font-size:12.5px;display:flex;align-items:center;justify-content:space-between\">",
  "              <span>${num(admins.length)} ${L(\"admins\", \"\u0645\u062f\u06cc\u0631\")}</span>",
  "            </div>",
  "          </div>",
  "          <div class=\"card-body\">",
  "            <div class=\"two-col\" style=\"gap:14px\">",
  "              <div class=\"card card-pad\" style=\"background:var(--elevated)\">",
  "                <div class=\"row between\">",
  "                  <div>",
  "                    <div class=\"tiny muted\">${L(\"Users\", \"\u06a9\u0627\u0631\u0628\u0631\u0627\u0646\")}</div>",
  "                    <div class=\"tiny muted\">${L(\"Monitor Users\", \"\u067e\u0627\u06cc\u0634 \u06a9\u0627\u0631\u0628\u0631\u0627\u0646\")}</div>",
  "                  </div>",
  "                  ${icon(\"users\", 17)}",
  "                </div>",
  "                <div class=\"stat-value\" style=\"font-size:26px;margin-top:16px\">${data.users.total}</div>",
  "              </div>",
  "              <div class=\"card card-pad\" style=\"background:var(--elevated)\">",
  "                <div class=\"row between\" style=\"margin-bottom:8px\">",
  "                  <div>",
  "                    <div class=\"tiny\" style=\"font-weight:600\">${L(\"Traffic Usage\", \"\u0645\u0635\u0631\u0641 \u062a\u0631\u0627\u0641\u06cc\u06a9\")}</div>",
  "                    <div class=\"tiny muted\">${L(\"Monitor admin traffic usage over time\", \"\u067e\u0627\u06cc\u0634 \u062a\u0631\u0627\u0641\u06cc\u06a9 \u0645\u062f\u06cc\u0631\u0627\u0646\")}</div>",
  "                  </div>",
  "                  <span class=\"chip\">${L(\"7 days\", \"\u06f7 \u0631\u0648\u0632\")}</span>",
  "                </div>",
  "                <div class=\"chart-box\" style=\"height:96px\" id=\"miniChart\"></div>",
  "              </div>",
  "            </div>",
  "            <div class=\"divider\" style=\"margin:16px 0\"></div>",
  "            <div class=\"kv\" style=\"grid-template-columns:1fr auto\">",
  "              <span class=\"k\">${L(\"Active\", \"\u0641\u0639\u0627\u0644\")}</span><span class=\"v\">${data.users.active}</span>",
  "              <span class=\"k\">${L(\"Limited\", \"\u0645\u062d\u062f\u0648\u062f\")}</span><span class=\"v\">${data.users.limited}</span>",
  "              <span class=\"k\">${L(\"Expired\", \"\u0645\u0646\u0642\u0636\u06cc\")}</span><span class=\"v\">${data.users.expired}</span>",
  "              <span class=\"k\">${L(\"On hold\", \"\u062f\u0631 \u0627\u0646\u062a\u0638\u0627\u0631\")}</span><span class=\"v\">${data.users.on_hold}</span>",
  "              <span class=\"k\">${L(\"Disabled\", \"\u063a\u06cc\u0631\u0641\u0639\u0627\u0644\")}</span><span class=\"v\">${data.users.disabled}</span>",
  "            </div>",
  "          </div>",
  "        </div>",
  "        <div class=\"card\">",
  "          <div class=\"card-head\"><h3 style=\"display:flex;align-items:center;gap:8px\">${icon(\"activity\", 16)} ${L(\"Recent activity\", \"\u0641\u0639\u0627\u0644\u06cc\u062a \u0627\u062e\u06cc\u0631\")}</h3><button class=\"btn btn-sm\" data-act=\"nav\" data-page=\"statistics\">${L(\"View all\", \"\u0645\u0634\u0627\u0647\u062f\u0647\")}</button></div>",
  "          <div class=\"card-body\" style=\"padding:8px 10px\">",
  "            ${(data.recent || [])",
  "              .slice(0, 6)",
  "              .map(",
  "                (event) => `<div class=\"row\" style=\"padding:9px 10px;border-radius:8px;gap:10px\">",
  "                  <span class=\"avatar\" style=\"width:26px;height:26px;font-size:10px\">${esc((event.actor || \"S\").slice(0, 1))}</span>",
  "                  <div style=\"min-width:0;flex:1\">",
  "                    <div class=\"tiny\" style=\"font-weight:550\">${esc(event.action)}</div>",
  "                    <div class=\"tiny muted truncate\">${esc(event.target || \"\")}</div>",
  "                  </div>",
  "                  <span class=\"tiny muted\" style=\"white-space:nowrap\">${timeAgo(event.at)}</span>",
  "                </div>`",
  "              )",
  "              .join(\"\") || `<div class=\"empty\">${icon(\"activity\", 28)}<span>${L(\"No activity yet\", \"\u0641\u0639\u0627\u0644\u06cc\u062a\u06cc \u062b\u0628\u062a \u0646\u0634\u062f\u0647\")}</span></div>`}",
  "          </div>",
  "        </div>",
  "      </div>",
  "    </div>`;",
  "  }",
  "",
  "  async function loadUsers() {",
  "    const q = state.userQuery;",
  "    const params = new URLSearchParams({ search: q.search, status: q.status, sort: q.sort, page: String(q.page), limit: String(q.limit) });",
  "    const data = await api(`/api/users?${params.toString()}`);",
  "    state.cache.users = data;",
  "    state.cache.counts = data.summary;",
  "    return data;",
  "  }",
  "",
  "  function userRow(user) {",
  "    const percent = pct(user.usedTraffic, user.dataLimit);",
  "    const progressClass = percent >= 95 ? \"danger\" : percent >= 75 ? \"warn\" : \"\";",
  "    const groups = (user.groups || []).map((g) => `<span class=\"chip tiny\">${esc(g)}</span>`).join(\"\");",
  "    return `<tr>",
  "      <td>",
  "        <div class=\"user-cell\">",
  "          <span class=\"avatar v2\">${esc(user.username.slice(0, 1))}</span>",
  "          <div class=\"meta\">",
  "            <span class=\"name\">${esc(user.username)}</span>",
  "            <span class=\"note\">${esc(user.note || (user.label ? user.label : user.uuid.slice(0, 8)))}</span>",
  "          </div>",
  "        </div>",
  "      </td>",
  "      <td>${statusBadge(user.status)}</td>",
  "      <td>",
  "        <div class=\"usage-cell\">",
  "          <div class=\"progress ${progressClass}\"><span style=\"width:${percent}%\"></span></div>",
  "          <div class=\"usage-text\"><b>${num(fmt(user.usedTraffic))}</b><span>${user.dataLimit > 0 ? num(fmt(user.dataLimit)) : L(\"Unlimited\", \"\u0646\u0627\u0645\u062d\u062f\u0648\u062f\")}</span></div>",
  "        </div>",
  "      </td>",
  "      <td><span class=\"tiny\" style=\"white-space:nowrap\">${user.expire ? fmtDay(user.expire) : \"\u2014\"}</span></td>",
  "      <td><div class=\"row\" style=\"gap:4px;flex-wrap:wrap\">${groups}</div></td>",
  "      <td>",
  "        <div class=\"actions\">",
  "          <button class=\"icon-btn\" data-act=\"user-links\" data-id=\"${user.id}\" title=\"Links\">${icon(\"link\")}</button>",
  "          <button class=\"icon-btn\" data-act=\"copy-sub\" data-id=\"${user.id}\" title=\"Copy subscription\">${icon(\"copy\")}</button>",
  "          <div class=\"dropdown\">",
  "            <button class=\"icon-btn\" data-act=\"row-menu\" data-id=\"${user.id}\">${icon(\"more\")}</button>",
  "            <div class=\"menu\" hidden>",
  "              <button class=\"menu-item\" data-act=\"edit-user\" data-id=\"${user.id}\">${icon(\"edit\")} ${L(\"Modify user\", \"\u0648\u06cc\u0631\u0627\u06cc\u0634 \u06a9\u0627\u0631\u0628\u0631\")}</button>",
  "              <button class=\"menu-item\" data-act=\"clone-user\" data-id=\"${user.id}\">${icon(\"copy\")} ${L(\"Clone user\", \"\u06a9\u067e\u06cc \u06a9\u0627\u0631\u0628\u0631\")}</button>",
  "              <button class=\"menu-item\" data-act=\"reset-user\" data-id=\"${user.id}\">${icon(\"reset\")} ${L(\"Reset usage\", \"\u0631\u06cc\u0633\u062a \u0645\u0635\u0631\u0641\")}</button>",
  "              <button class=\"menu-item\" data-act=\"revoke-user\" data-id=\"${user.id}\">${icon(\"key\")} ${L(\"Revoke credentials\", \"\u0627\u0628\u0637\u0627\u0644 \u062f\u0633\u062a\u0631\u0633\u06cc\")}</button>",
  "              <div class=\"menu-sep\"></div>",
  "              <button class=\"menu-item\" data-act=\"toggle-user\" data-id=\"${user.id}\" data-status=\"${user.rawStatus === \"disabled\" ? \"active\" : \"disabled\"}\">${icon(user.rawStatus === \"disabled\" ? \"power\" : \"wifiOff\")} ${user.rawStatus === \"disabled\" ? L(\"Enable\", \"\u0641\u0639\u0627\u0644\u200c\u0633\u0627\u0632\u06cc\") : L(\"Disable\", \"\u063a\u06cc\u0631\u0641\u0639\u0627\u0644\u200c\u0633\u0627\u0632\u06cc\")}</button>",
  "              <button class=\"menu-item danger\" data-act=\"delete-user\" data-id=\"${user.id}\">${icon(\"trash\")} ${L(\"Delete\", \"\u062d\u0630\u0641\")}</button>",
  "            </div>",
  "          </div>",
  "        </div>",
  "      </td>",
  "    </tr>`;",
  "  }",
  "",
  "  function usersPage(data) {",
  "    const users = data.users || [];",
  "    const summary = data.summary || {};",
  "    const pageNumbers = [];",
  "    const totalPages = data.pages || 1;",
  "    const current = data.page || 1;",
  "    for (let p = Math.max(1, current - 2); p <= Math.min(totalPages, current + 2); p++) pageNumbers.push(p);",
  "    return `<div class=\"card\">",
  "      <div class=\"toolbar\">",
  "        <div class=\"search\">",
  "          ${icon(\"search\")}",
  "          <input class=\"input\" id=\"userSearch\" placeholder=\"${L(\"Search username, note or UUID\", \"\u062c\u0633\u062a\u062c\u0648\u06cc \u0646\u0627\u0645 \u06a9\u0627\u0631\u0628\u0631\u06cc\u060c \u06cc\u0627\u062f\u062f\u0627\u0634\u062a \u06cc\u0627 UUID\")}\" value=\"${esc(state.userQuery.search)}\">",
  "        </div>",
  "        <div class=\"toolbar-actions\">",
  "          <select class=\"select\" id=\"statusFilter\" style=\"width:132px\">",
  "            <option value=\"\">${L(\"All statuses\", \"\u0647\u0645\u0647 \u0648\u0636\u0639\u06cc\u062a\u200c\u0647\u0627\")}</option>",
  "            <option value=\"active\" ${state.userQuery.status === \"active\" ? \"selected\" : \"\"}>${L(\"Active\", \"\u0641\u0639\u0627\u0644\")}</option>",
  "            <option value=\"limited\" ${state.userQuery.status === \"limited\" ? \"selected\" : \"\"}>${L(\"Limited\", \"\u0645\u062d\u062f\u0648\u062f\")}</option>",
  "            <option value=\"expired\" ${state.userQuery.status === \"expired\" ? \"selected\" : \"\"}>${L(\"Expired\", \"\u0645\u0646\u0642\u0636\u06cc\")}</option>",
  "            <option value=\"on_hold\" ${state.userQuery.status === \"on_hold\" ? \"selected\" : \"\"}>${L(\"On hold\", \"\u062f\u0631 \u0627\u0646\u062a\u0638\u0627\u0631\")}</option>",
  "            <option value=\"disabled\" ${state.userQuery.status === \"disabled\" ? \"selected\" : \"\"}>${L(\"Disabled\", \"\u063a\u06cc\u0631\u0641\u0639\u0627\u0644\")}</option>",
  "          </select>",
  "          <select class=\"select\" id=\"sortFilter\" style=\"width:150px\">",
  "            <option value=\"created_desc\" ${state.userQuery.sort === \"created_desc\" ? \"selected\" : \"\"}>${L(\"Newest first\", \"\u062c\u062f\u06cc\u062f\u062a\u0631\u06cc\u0646\")}</option>",
  "            <option value=\"usage_desc\" ${state.userQuery.sort === \"usage_desc\" ? \"selected\" : \"\"}>${L(\"Most usage\", \"\u0628\u06cc\u0634\u062a\u0631\u06cc\u0646 \u0645\u0635\u0631\u0641\")}</option>",
  "            <option value=\"expire_asc\" ${state.userQuery.sort === \"expire_asc\" ? \"selected\" : \"\"}>${L(\"Expiring soon\", \"\u0646\u0632\u062f\u06cc\u06a9 \u0628\u0647 \u0627\u0646\u0642\u0636\u0627\")}</option>",
  "            <option value=\"username_asc\" ${state.userQuery.sort === \"username_asc\" ? \"selected\" : \"\"}>${L(\"Username A-Z\", \"\u0646\u0627\u0645 \u06a9\u0627\u0631\u0628\u0631\u06cc\")}</option>",
  "          </select>",
  "          <button class=\"btn btn-icon\" data-act=\"refresh\" title=\"Refresh\">${icon(\"refresh\")}</button>",
  "        </div>",
  "      </div>",
  "      <div class=\"table-wrap\">",
  "        <table class=\"table\">",
  "          <thead><tr>",
  "            <th>${L(\"User\", \"\u06a9\u0627\u0631\u0628\u0631\")}</th>",
  "            <th>${L(\"Status\", \"\u0648\u0636\u0639\u06cc\u062a\")}</th>",
  "            <th>${L(\"Data usage\", \"\u0645\u0635\u0631\u0641 \u062f\u0627\u062f\u0647\")}</th>",
  "            <th>${L(\"Expire\", \"\u0627\u0646\u0642\u0636\u0627\")}</th>",
  "            <th>${L(\"Groups\", \"\u06af\u0631\u0648\u0647\u200c\u0647\u0627\")}</th>",
  "            <th style=\"text-align:end\">${L(\"Actions\", \"\u0639\u0645\u0644\u06cc\u0627\u062a\")}</th>",
  "          </tr></thead>",
  "          <tbody>",
  "            ${users.length ? users.map(userRow).join(\"\") : `<tr><td colspan=\"6\"><div class=\"empty\">${icon(\"users\", 34)}<strong>${L(\"No users found\", \"\u06a9\u0627\u0631\u0628\u0631\u06cc \u067e\u06cc\u062f\u0627 \u0646\u0634\u062f\")}</strong><span>${L(\"Try adjusting the search or filters.\", \"\u062c\u0633\u062a\u062c\u0648 \u06cc\u0627 \u0641\u06cc\u0644\u062a\u0631\u0647\u0627 \u0631\u0627 \u062a\u063a\u06cc\u06cc\u0631 \u062f\u0647\u06cc\u062f.\")}</span></div></td></tr>`}",
  "          </tbody>",
  "        </table>",
  "      </div>",
  "      <div class=\"pagination\">",
  "        <span>${data.total || 0} ${L(\"users\", \"\u06a9\u0627\u0631\u0628\u0631\")} \u00b7 ${L(\"showing\", \"\u0646\u0645\u0627\u06cc\u0634\")} ${users.length}</span>",
  "        <div class=\"pages\">",
  "          <button class=\"page-btn\" data-act=\"page\" data-page=\"${current - 1}\" ${current <= 1 ? \"disabled\" : \"\"}>${icon(\"chevronLeft\")}</button>",
  "          ${pageNumbers.map((p) => `<button class=\"page-btn ${p === current ? \"active\" : \"\"}\" data-act=\"page\" data-page=\"${p}\">${p}</button>`).join(\"\")}",
  "          <button class=\"page-btn\" data-act=\"page\" data-page=\"${current + 1}\" ${current >= totalPages ? \"disabled\" : \"\"}>${icon(\"chevronRight\")}</button>",
  "        </div>",
  "      </div>",
  "    </div>`;",
  "  }",
  "",
  "  async function loadUser(id) {",
  "    const data = await api(`/api/users/${id}`);",
  "    return data.user;",
  "  }",
  "",
  "  function dialDateValue(ts) {",
  "    if (!ts) return \"\";",
  "    const d = new Date(ts * 1000);",
  "    return d.toISOString().slice(0, 10);",
  "  }",
  "",
  "  async function openUserDialog(user) {",
  "    const isEdit = !!user;",
  "    let groups = state.cache.groups || [];",
  "    if (!groups.length) {",
  "      try {",
  "        groups = (await api(\"/api/groups\")).groups;",
  "        state.cache.groups = groups;",
  "      } catch {",
  "        groups = [];",
  "      }",
  "    }",
  "    let proxies = state.cache.proxies || [];",
  "    if (!proxies.length) {",
  "      try {",
  "        proxies = (await api(\"/api/proxies\")).proxies || [];",
  "        state.cache.proxies = proxies;",
  "      } catch {",
  "        proxies = [];",
  "      }",
  "    }",
  "    const selectedGroups = isEdit ? user.groups || [] : [\"standard\"];",
  "    const selectedProtocols = isEdit ? user.protocols || [\"vless\", \"trojan\"] : [\"vless\", \"trojan\"];",
  "    const selectedProxies = isEdit && Array.isArray(user.proxyIds) ? user.proxyIds : [];",
  "    const expireDays = isEdit && user.expire ? Math.max(1, Math.round((user.expire - Date.now() / 1000) / 86400)) : 30;",
  "    const limits = isEdit ? (user.dataLimit ? (user.dataLimit / 1024 ** 3).toFixed(0) : \"\") : \"30\";",
  "",
  "    const body = `<div class=\"two-col\" style=\"gap:22px\">",
  "      <div class=\"form-grid\">",
  "        <div class=\"form-row\">",
  "          <div class=\"field\"><label class=\"label\">${L(\"Username\", \"\u0646\u0627\u0645 \u06a9\u0627\u0631\u0628\u0631\u06cc\")}</label><input class=\"input\" id=\"fUsername\" value=\"${esc(isEdit ? user.username : \"\")}\" placeholder=\"alex-demo\"></div>",
  "          <div class=\"field\"><label class=\"label\">${L(\"Status\", \"\u0648\u0636\u0639\u06cc\u062a\")}</label>",
  "            <select class=\"select\" id=\"fStatus\">",
  "              <option value=\"active\" ${isEdit && user.rawStatus === \"active\" ? \"selected\" : \"\"}>${L(\"Active\", \"\u0641\u0639\u0627\u0644\")}</option>",
  "              <option value=\"on_hold\" ${isEdit && user.rawStatus === \"on_hold\" ? \"selected\" : \"\"}>${L(\"On hold\", \"\u062f\u0631 \u0627\u0646\u062a\u0638\u0627\u0631\")}</option>",
  "              <option value=\"disabled\" ${isEdit && user.rawStatus === \"disabled\" ? \"selected\" : \"\"}>${L(\"Disabled\", \"\u063a\u06cc\u0631\u0641\u0639\u0627\u0644\")}</option>",
  "            </select>",
  "          </div>",
  "        </div>",
  "        <div class=\"form-row\">",
  "          <div class=\"field\"><label class=\"label\">${L(\"Data Limit (GB)\", \"\u0645\u062d\u062f\u0648\u062f\u06cc\u062a \u062f\u0627\u062f\u0647 (\u06af\u06cc\u06af\u0627\u0628\u0627\u06cc\u062a)\")}</label><input class=\"input\" id=\"fDataLimit\" value=\"${limits}\" placeholder=\"${L(\"Empty = unlimited\", \"\u062e\u0627\u0644\u06cc = \u0646\u0627\u0645\u062d\u062f\u0648\u062f\")}\" inputmode=\"decimal\"></div>",
  "          <div class=\"field\"><label class=\"label\">${L(\"Expire duration\", \"\u0645\u062f\u062a \u0627\u0639\u062a\u0628\u0627\u0631\")}</label>",
  "            <div class=\"row\" style=\"gap:8px\"><input class=\"input\" id=\"fExpireDays\" value=\"${expireDays}\" inputmode=\"numeric\"><select class=\"select\" style=\"width:100px\"><option>${L(\"Days\", \"\u0631\u0648\u0632\")}</option></select></div>",
  "          </div>",
  "        </div>",
  "        <div class=\"form-row\">",
  "          <div class=\"field\"><label class=\"label\">${L(\"HWID Limit\", \"\u0645\u062d\u062f\u0648\u062f\u06cc\u062a \u062f\u0633\u062a\u06af\u0627\u0647\")}</label><input class=\"input\" id=\"fHwid\" value=\"${isEdit ? user.hwidLimit ?? 0 : 3}\" inputmode=\"numeric\"><span class=\"hint\">${L(\"Empty = default policy. 0 = unlimited and exempt from HWID.\", \"\u062e\u0627\u0644\u06cc = \u0633\u06cc\u0627\u0633\u062a \u067e\u06cc\u0634\u200c\u0641\u0631\u0636. \u06f0 = \u0646\u0627\u0645\u062d\u062f\u0648\u062f.\")}</span></div>",
  "          <div class=\"field\"><label class=\"label\">${L(\"Hold Until\", \"\u0646\u06af\u0647\u200c\u062f\u0627\u0631\u06cc \u062a\u0627\")}</label><input class=\"input\" id=\"fHold\" value=\"${isEdit && user.expire ? dialDateValue(user.expire) : \"\"}\" placeholder=\"${L(\"Expire date\", \"\u062a\u0627\u0631\u06cc\u062e \u0627\u0646\u0642\u0636\u0627\")}\"></div>",
  "        </div>",
  "        <div class=\"form-row\">",
  "          <div class=\"field\"><label class=\"label\">${L(\"Auto Traffic Reset Cycle\", \"\u0631\u06cc\u0633\u062a \u062e\u0648\u062f\u06a9\u0627\u0631 \u062d\u062c\u0645\")}</label>",
  "            <select class=\"select\" id=\"fTrafficReset\">",
  "              <option value=\"never\" ${!isEdit || (user.trafficReset || \"never\") === \"never\" ? \"selected\" : \"\"}>${L(\"Never\", \"\u063a\u06cc\u0631\u0641\u0639\u0627\u0644\")}</option>",
  "              <option value=\"daily\" ${isEdit && user.trafficReset === \"daily\" ? \"selected\" : \"\"}>${L(\"Daily (Every 24h)\", \"\u0631\u0648\u0632\u0627\u0646\u0647\")}</option>",
  "              <option value=\"weekly\" ${isEdit && user.trafficReset === \"weekly\" ? \"selected\" : \"\"}>${L(\"Weekly (Every 7d)\", \"\u0647\u0641\u062a\u06af\u06cc\")}</option>",
  "              <option value=\"monthly\" ${isEdit && user.trafficReset === \"monthly\" ? \"selected\" : \"\"}>${L(\"Monthly (Every 30d)\", \"\u0645\u0627\u0647\u0627\u0646\u0647\")}</option>",
  "            </select>",
  "          </div>",
  "          <div class=\"field\"><label class=\"label\">${L(\"Cron Auto-Reset\", \"\u0648\u0636\u0639\u06cc\u062a \u062e\u0648\u062f\u06a9\u0627\u0631\")}</label><div class=\"hint\" style=\"padding-top:6px\">${L(\"Resets user quota automatically via Cloudflare Cron.\", \"\u062d\u062c\u0645 \u06a9\u0627\u0631\u0628\u0631 \u062f\u0631 \u0633\u0631\u0631\u0633\u06cc\u062f \u0628\u0647\u200c\u0635\u0648\u0631\u062a \u062e\u0648\u062f\u06a9\u0627\u0631 \u0631\u06cc\u0633\u062a \u0645\u06cc\u200c\u0634\u0648\u062f.\")}</div></div>",
  "        </div>",
  "        <div class=\"field\"><label class=\"label\">${L(\"Note\", \"\u06cc\u0627\u062f\u062f\u0627\u0634\u062a\")}</label><textarea class=\"textarea\" id=\"fNote\" placeholder=\"${L(\"Note...\", \"\u06cc\u0627\u062f\u062f\u0627\u0634\u062a...\")}\">${esc(isEdit ? user.note : \"\")}</textarea></div>",
  "        <div class=\"collapse\" id=\"proxySettings\">",
  "          <div class=\"collapse-head\" data-act=\"collapse\">${icon(\"lock\")}<span>${L(\"Proxy Settings\", \"\u062a\u0646\u0638\u06cc\u0645\u0627\u062a \u067e\u0631\u0648\u06a9\u0633\u06cc\")}</span><span class=\"chev\">${icon(\"chevron\")}</span></div>",
  "          <div class=\"collapse-body\">",
  "            <div class=\"field\" style=\"gap:10px\">",
  "              <label class=\"label\">${L(\"Protocols\", \"\u067e\u0631\u0648\u062a\u06a9\u0644\u200c\u0647\u0627\")}</label>",
  "              <div class=\"row\" style=\"gap:16px\">",
  "                <label class=\"row\" style=\"gap:7px;cursor:pointer\"><span class=\"checkbox ${selectedProtocols.includes(\"vless\") ? \"on\" : \"\"}\" data-act=\"toggle-protocol\" data-proto=\"vless\">${icon(\"check\", 11)}</span> VLESS</label>",
  "                <label class=\"row\" style=\"gap:7px;cursor:pointer\"><span class=\"checkbox ${selectedProtocols.includes(\"trojan\") ? \"on\" : \"\"}\" data-act=\"toggle-protocol\" data-proto=\"trojan\">${icon(\"check\", 11)}</span> Trojan</label>",
  "                <label class=\"row\" style=\"gap:7px;cursor:pointer\"><span class=\"checkbox ${selectedProtocols.includes(\"shadowsocks\") ? \"on\" : \"\"}\" data-act=\"toggle-protocol\" data-proto=\"shadowsocks\">${icon(\"check\", 11)}</span> Shadowsocks</label>",
  "              </div>",
  "            </div>",
  "          </div>",
  "        </div>",
  "        <div class=\"collapse\">",
  "          <div class=\"collapse-head\" data-act=\"collapse\">${icon(\"activity\")}<span>${L(\"Next Plan\", \"\u067e\u0644\u0646 \u0628\u0639\u062f\u06cc\")}</span><span class=\"chev\">${icon(\"chevron\")}</span></div>",
  "          <div class=\"collapse-body\">",
  "            <div class=\"form-row\">",
  "              <div class=\"field\"><label class=\"label\">${L(\"Data Limit (GB)\", \"\u0645\u062d\u062f\u0648\u062f\u06cc\u062a \u062f\u0627\u062f\u0647 (GB)\")}</label><input class=\"input\" id=\"fNextLimit\" value=\"${isEdit && user.nextPlan && user.nextPlan.dataLimit ? (user.nextPlan.dataLimit / 1024 ** 3).toFixed(0) : \"\"}\"></div>",
  "              <div class=\"field\"><label class=\"label\">${L(\"Duration (days)\", \"\u0645\u062f\u062a (\u0631\u0648\u0632)\")}</label><input class=\"input\" id=\"fNextDays\" value=\"${isEdit && user.nextPlan && user.nextPlan.expireDuration ? Math.round(user.nextPlan.expireDuration / 86400) : \"\"}\"></div>",
  "            </div>",
  "          </div>",
  "        </div>",
  "        ${isEdit ? `<div class=\"collapse\"><div class=\"collapse-head\" data-act=\"collapse\">${icon(\"info\")}<span>${L(\"DETAILS\", \"\u062c\u0632\u0626\u06cc\u0627\u062a\")}</span><span class=\"chev\">${icon(\"chevron\")}</span></div><div class=\"collapse-body\"><div class=\"kv\" style=\"grid-template-columns:110px 1fr;font-size:12px\">",
  "          <span class=\"k\">UUID</span><span class=\"v mono truncate\">${esc(user.uuid)}</span>",
  "          <span class=\"k\">${L(\"Password\", \"\u0631\u0645\u0632\")}</span><span class=\"v mono\">${esc(user.password)}</span>",
  "          <span class=\"k\">${L(\"Created\", \"\u0627\u06cc\u062c\u0627\u062f\")}</span><span class=\"v\">${fmtDate(user.createdAt)}</span>",
  "          <span class=\"k\">${L(\"Last online\", \"\u0622\u062e\u0631\u06cc\u0646 \u0627\u062a\u0635\u0627\u0644\")}</span><span class=\"v\">${user.lastOnline ? fmtDate(user.lastOnline) : \"\u2014\"}</span>",
  "        </div></div></div>` : \"\"}",
  "      </div>",
  "      <div>",
  "        <div class=\"tabs\" style=\"margin-bottom:14px\">",
  "          <div class=\"tab active\">${icon(\"groups\", 14)} ${L(\"Groups\", \"\u06af\u0631\u0648\u0647\u200c\u0647\u0627\")}</div>",
  "        </div>",
  "        <div class=\"search\" style=\"max-width:none;margin-bottom:12px\">${icon(\"search\")}<input class=\"input\" id=\"groupSearch\" placeholder=\"${L(\"Search Groups\", \"\u062c\u0633\u062a\u062c\u0648\u06cc \u06af\u0631\u0648\u0647\u200c\u0647\u0627\")}\"></div>",
  "        <div class=\"group-list\" id=\"groupList\">",
  "          <div class=\"group-row\" data-group=\"__all\"><span class=\"checkbox\" data-role=\"all\">${icon(\"check\", 11)}</span><span class=\"g-name\">${L(\"Select All\", \"\u0627\u0646\u062a\u062e\u0627\u0628 \u0647\u0645\u0647\")}</span></div>",
  "          <div style=\"height:4px\"></div>",
  "          ${groups",
  "            .map(",
  "              (g) => `<div class=\"group-row ${selectedGroups.includes(g.id) ? \"selected\" : \"\"}\" data-group=\"${g.id}\">",
  "                <span class=\"checkbox ${selectedGroups.includes(g.id) ? \"on\" : \"\"}\">${icon(\"check\", 11)}</span>",
  "                <span class=\"g-name\">${esc(g.name)}</span>",
  "              </div>`",
  "            )",
  "            .join(\"\")}",
  "        </div>",
  "        <div class=\"hint\" id=\"groupCount\" style=\"margin-top:10px\">${selectedGroups.length} ${L(\"Group(s) selected\", \"\u06af\u0631\u0648\u0647 \u0627\u0646\u062a\u062e\u0627\u0628 \u0634\u062f\u0647\")}</div>",
  "",
  "        <div class=\"tabs\" style=\"margin-top:18px;margin-bottom:12px\">",
  "          <div class=\"tab active\">${icon(\"compass\", 14)} ${L(\"Exit Proxy / Locations\", \"\u067e\u0631\u0648\u06a9\u0633\u06cc \u0648 \u0644\u0648\u06a9\u06cc\u0634\u0646 \u062e\u0631\u0648\u062c\u06cc\")}</div>",
  "        </div>",
  "        <div class=\"group-list\" id=\"proxyPickList\" style=\"max-height:210px;overflow-y:auto\">",
  "          ${proxies.filter((p) => p.enabled !== false).map((p) => `",
  "            <div class=\"group-row ${selectedProxies.includes(p.id) ? \"selected\" : \"\"}\" data-proxy=\"${esc(p.id)}\">",
  "              <span class=\"checkbox ${selectedProxies.includes(p.id) ? \"on\" : \"\"}\">${icon(\"check\", 11)}</span>",
  "              <span class=\"g-name\">${esc(p.flag || \"\")} ${esc(p.name)}</span>",
  "              <span class=\"chip tiny\">${esc(String(p.protocol || p.type || \"proxyip\").toUpperCase())}${p.latency ? ` \u00b7 ${p.latency}ms` : \"\"}</span>",
  "            </div>",
  "          `).join(\"\") || `<div class=\"tiny muted\" style=\"padding:8px\">${L(\"No proxies saved yet. Add locations in Proxy Hub.\", \"\u067e\u0631\u0648\u06a9\u0633\u06cc \u062b\u0628\u062a \u0646\u0634\u062f\u0647\u061b \u0627\u0632 \u0628\u062e\u0634 \u067e\u0631\u0648\u06a9\u0633\u06cc \u0648 \u0644\u0648\u06a9\u06cc\u0634\u0646 \u0627\u0636\u0627\u0641\u0647 \u06a9\u0646\u06cc\u062f.\")}</div>`}",
  "        </div>",
  "        <div class=\"hint\" id=\"proxyCount\" style=\"margin-top:8px\">${selectedProxies.length ? `${selectedProxies.length} ${L(\"Location(s) assigned\", \"\u0644\u0648\u06a9\u06cc\u0634\u0646 \u0627\u0646\u062a\u062e\u0627\u0628 \u0634\u062f\u0647\")}` : L(\"None selected = Auto Global Default\", \"\u062e\u0627\u0644\u06cc = \u0645\u0633\u06cc\u0631 \u062e\u0648\u062f\u06a9\u0627\u0631 \u067e\u06cc\u0634\u200c\u0641\u0631\u0636\")}</div>",
  "      </div>",
  "    </div>`;",
  "",
  "    const d = dialog({",
  "      title: `${isEdit ? icon(\"edit\", 15) : icon(\"plus\", 15)} ${isEdit ? L(\"Modify user\", \"\u0648\u06cc\u0631\u0627\u06cc\u0634 \u06a9\u0627\u0631\u0628\u0631\") : L(\"Create user\", \"\u0627\u06cc\u062c\u0627\u062f \u06a9\u0627\u0631\u0628\u0631\")}`,",
  "      body,",
  "      wide: true,",
  "      footer: `<div class=\"spacer\"></div>",
  "        <button class=\"btn\" data-close>${L(\"Cancel\", \"\u0627\u0646\u0635\u0631\u0627\u0641\")}</button>",
  "        <button class=\"btn btn-primary\" id=\"saveUser\">${isEdit ? L(\"Modify\", \"\u0630\u062e\u06cc\u0631\u0647\") : L(\"Create\", \"\u0627\u06cc\u062c\u0627\u062f\")}</button>`,",
  "    });",
  "",
  "    const rootEl = d.root;",
  "    const chosen = new Set(selectedGroups);",
  "    const chosenProxies = new Set(selectedProxies);",
  "    const protocols = new Set(selectedProtocols);",
  "    const allBox = rootEl.querySelector('[data-group=\"__all\"]');",
  "",
  "    function refreshGroups() {",
  "      const term = (rootEl.querySelector(\"#groupSearch\").value || \"\").toLowerCase();",
  "      rootEl.querySelectorAll(\".group-row[data-group]\").forEach((row) => {",
  "        if (row.dataset.group === \"__all\") return;",
  "        row.style.display = row.querySelector(\".g-name\").textContent.toLowerCase().includes(term) ? \"\" : \"none\";",
  "      });",
  "      const total = [...rootEl.querySelectorAll(\".group-row[data-group]\")].filter((r) => r.dataset.group !== \"__all\").length;",
  "      const visible = [...rootEl.querySelectorAll(\".group-row[data-group]\")].filter((r) => r.dataset.group !== \"__all\" && r.style.display !== \"none\");",
  "      allBox.querySelector(\".checkbox\").classList.toggle(\"on\", visible.length > 0 && visible.every((r) => chosen.has(r.dataset.group)));",
  "      rootEl.querySelector(\"#groupCount\").textContent = `${chosen.size} ${L(\"Group(s) selected\", \"\u06af\u0631\u0648\u0647 \u0627\u0646\u062a\u062e\u0627\u0628 \u0634\u062f\u0647\")}`;",
  "      void total;",
  "    }",
  "",
  "    rootEl.querySelector(\"#groupSearch\").addEventListener(\"input\", refreshGroups);",
  "    rootEl.querySelectorAll(\".group-row[data-group]\").forEach((row) => {",
  "      row.addEventListener(\"click\", (e) => {",
  "        if (e.target.closest(\".checkbox\") || e.target.closest(\".g-name\")) {",
  "          if (row.dataset.group === \"__all\") {",
  "            const box = allBox.querySelector(\".checkbox\");",
  "            const turnOn = !box.classList.contains(\"on\");",
  "            box.classList.toggle(\"on\", turnOn);",
  "            rootEl.querySelectorAll(\".group-row[data-group]\").forEach((r) => {",
  "              if (r.dataset.group === \"__all\" || r.style.display === \"none\") return;",
  "              r.classList.toggle(\"selected\", turnOn);",
  "              r.querySelector(\".checkbox\").classList.toggle(\"on\", turnOn);",
  "              if (turnOn) chosen.add(r.dataset.group);",
  "              else chosen.delete(r.dataset.group);",
  "            });",
  "          } else {",
  "            const id = row.dataset.group;",
  "            if (chosen.has(id)) chosen.delete(id);",
  "            else chosen.add(id);",
  "            row.classList.toggle(\"selected\", chosen.has(id));",
  "            row.querySelector(\".checkbox\").classList.toggle(\"on\", chosen.has(id));",
  "          }",
  "          refreshGroups();",
  "        }",
  "      });",
  "    });",
  "",
  "    rootEl.querySelectorAll(\".group-row[data-proxy]\").forEach((row) => {",
  "      row.addEventListener(\"click\", () => {",
  "        const pid = row.dataset.proxy;",
  "        if (chosenProxies.has(pid)) chosenProxies.delete(pid);",
  "        else chosenProxies.add(pid);",
  "        row.classList.toggle(\"selected\", chosenProxies.has(pid));",
  "        row.querySelector(\".checkbox\").classList.toggle(\"on\", chosenProxies.has(pid));",
  "        const pc = rootEl.querySelector(\"#proxyCount\");",
  "        if (pc) pc.textContent = chosenProxies.size",
  "          ? `${chosenProxies.size} ${L(\"Location(s) assigned\", \"\u0644\u0648\u06a9\u06cc\u0634\u0646 \u0627\u0646\u062a\u062e\u0627\u0628 \u0634\u062f\u0647\")}`",
  "          : L(\"None selected = Auto Global Default\", \"\u062e\u0627\u0644\u06cc = \u0645\u0633\u06cc\u0631 \u062e\u0648\u062f\u06a9\u0627\u0631 \u067e\u06cc\u0634\u200c\u0641\u0631\u0636\");",
  "      });",
  "    });",
  "    rootEl.querySelectorAll('[data-act=\"toggle-protocol\"]').forEach((box) => {",
  "      box.addEventListener(\"click\", () => {",
  "        const proto = box.dataset.proto;",
  "        if (protocols.has(proto)) protocols.delete(proto);",
  "        else protocols.add(proto);",
  "        box.classList.toggle(\"on\", protocols.has(proto));",
  "      });",
  "    });",
  "    rootEl.querySelectorAll('[data-act=\"collapse\"]').forEach((head) => {",
  "      head.addEventListener(\"click\", () => head.parentElement.classList.toggle(\"open\"));",
  "    });",
  "",
  "    rootEl.querySelector(\"#saveUser\").addEventListener(\"click\", async () => {",
  "      const payload = {",
  "        username: rootEl.querySelector(\"#fUsername\").value.trim(),",
  "        status: rootEl.querySelector(\"#fStatus\").value,",
  "        dataLimit: rootEl.querySelector(\"#fDataLimit\").value ? `${rootEl.querySelector(\"#fDataLimit\").value} GB` : \"0\",",
  "        expireDays: Number(rootEl.querySelector(\"#fExpireDays\").value) || 0,",
  "        hwidLimit: Number(rootEl.querySelector(\"#fHwid\").value) || 0,",
  "        note: rootEl.querySelector(\"#fNote\").value,",
  "        groups: [...chosen],",
  "        protocols: [...protocols],",
  "        proxyIds: [...chosenProxies],",
  "        trafficReset: (rootEl.querySelector(\"#fTrafficReset\") || {}).value || \"never\",",
  "        nextPlan: {",
  "          enabled: !!(rootEl.querySelector(\"#fNextLimit\").value || rootEl.querySelector(\"#fNextDays\").value),",
  "          dataLimit: rootEl.querySelector(\"#fNextLimit\").value ? `${rootEl.querySelector(\"#fNextLimit\").value} GB` : 0,",
  "          expireDuration: (Number(rootEl.querySelector(\"#fNextDays\").value) || 0) * 86400,",
  "        },",
  "      };",
  "      if (!payload.username) return toast(L(\"Username is required\", \"\u0646\u0627\u0645 \u06a9\u0627\u0631\u0628\u0631\u06cc \u0627\u0644\u0632\u0627\u0645\u06cc \u0627\u0633\u062a\"), \"error\");",
  "      if (isEdit && payload.nextPlan.dataLimit) payload.nextPlan.dataLimit = Number(payload.nextPlan.dataLimit.split(\" \")[0]) * 1024 ** 3;",
  "      try {",
  "        if (isEdit) await api(`/api/users/${user.id}`, { method: \"PATCH\", body: JSON.stringify(payload) });",
  "        else await api(\"/api/users\", { method: \"POST\", body: JSON.stringify(payload) });",
  "        d.close();",
  "        toast(isEdit ? L(\"User updated\", \"\u06a9\u0627\u0631\u0628\u0631 \u0628\u0647\u200c\u0631\u0648\u0632\u0631\u0633\u0627\u0646\u06cc \u0634\u062f\") : L(\"User created\", \"\u06a9\u0627\u0631\u0628\u0631 \u0627\u06cc\u062c\u0627\u062f \u0634\u062f\"));",
  "        render();",
  "      } catch (error) {",
  "        toast(error.message, \"error\");",
  "      }",
  "    });",
  "  }",
  "",
  "  function openUserLinks(user) {",
  "    api(`/api/users/${user.id}/links`)",
  "      .then((data) => {",
  "        const body = `<div class=\"two-col\" style=\"gap:20px;align-items:center\">",
  "          <div class=\"stack\" style=\"gap:14px\">",
  "            <div class=\"field\"><label class=\"label\">${L(\"Subscription URL (v2rayNG / Hiddify / Clash)\", \"\u0644\u06cc\u0646\u06a9 \u0627\u0634\u062a\u0631\u0627\u06a9 (\u0647\u0645\u0647 \u06a9\u0644\u0627\u06cc\u0646\u062a\u200c\u0647\u0627)\")}</label>",
  "              <div class=\"row\" style=\"gap:8px\">",
  "                <input class=\"input mono\" readonly value=\"${esc(data.subUrl)}\">",
  "                <button class=\"btn\" data-copy=\"${esc(data.subUrl)}\" title=\"Copy\">${icon(\"copy\")}</button>",
  "                <button class=\"btn\" data-qr-show=\"${esc(data.subUrl)}\" data-qr-label=\"${L(\"Subscription URL\", \"\u0644\u06cc\u0646\u06a9 \u0627\u0634\u062a\u0631\u0627\u06a9\")}\" title=\"QR\">${icon(\"qr\")}</button>",
  "              </div>",
  "              <div class=\"row\" style=\"gap:6px;margin-top:6px;flex-wrap:wrap\">",
  "                <button class=\"btn btn-sm\" data-copy=\"${esc(data.clashUrl || (data.subUrl + \"/clash\"))}\">${icon(\"copy\", 12)} Clash YAML</button>",
  "                <button class=\"btn btn-sm\" data-copy=\"${esc(data.fragmentUrl || (data.subUrl + \"/fragment\"))}\">${icon(\"shield\", 12)} Fragment JSON</button>",
  "                <button class=\"btn btn-sm\" data-copy=\"${esc(data.singboxUrl || (data.subUrl + \"/singbox\"))}\">${icon(\"copy\", 12)} Sing-box JSON</button>",
  "                <button class=\"btn btn-sm\" data-copy=\"${esc(data.warpUrl || (data.subUrl + \"/warp\"))}\">${icon(\"flame\", 12)} WARP Conf</button>",
  "                <button class=\"btn btn-sm btn-primary\" data-act=\"download-vip-card\" data-id=\"${esc(user.id)}\">${icon(\"sparkles\", 12)} ${L(\"VIP Card\", \"\u06a9\u0627\u0631\u062a VIP \u0627\u0634\u062a\u0631\u0627\u06a9\")}</button>",
  "                <a class=\"btn btn-sm\" href=\"${esc(data.subUrl)}\" target=\"_blank\" rel=\"noopener\">${icon(\"external\", 12)} ${L(\"Open Portal\", \"\u0635\u0641\u062d\u0647 \u0627\u0634\u062a\u0631\u0627\u06a9\")}</a>",
  "              </div>",
  "            </div>",
  "            <div class=\"stack\" style=\"gap:8px\">",
  "              ${(data.links || [])",
  "                .map(",
  "                  (link) => `<div class=\"row\" style=\"gap:8px;border:1px solid var(--border);padding:8px 10px;border-radius:9px;background:var(--elevated)\">",
  "                    <span class=\"badge badge-${link.protocol === \"vless\" ? \"on_hold\" : \"active\"}\">${link.protocol.toUpperCase()}</span>",
  "                    <span class=\"tiny truncate\" style=\"flex:1\">${esc(link.remark)}</span>",
  "                    <button class=\"icon-btn\" data-qr-show=\"${esc(link.uri)}\" data-qr-label=\"${esc(link.remark)}\" title=\"QR\">${icon(\"qr\")}</button>",
  "                    <button class=\"icon-btn\" data-copy=\"${esc(link.uri)}\" title=\"Copy\">${icon(\"copy\")}</button>",
  "                  </div>`",
  "                )",
  "                .join(\"\")}",
  "            </div>",
  "          </div>",
  "          <div class=\"card card-pad\" style=\"text-align:center;background:var(--elevated)\">",
  "            <div id=\"modalQrBox\" style=\"padding:10px;background:#fff;border-radius:14px;display:inline-block\">${QR.toSvg(data.subUrl, 190)}</div>",
  "            <div id=\"modalQrLabel\" class=\"tiny muted\" style=\"margin-top:10px;font-weight:600\">${L(\"Subscription URL\", \"\u0644\u06cc\u0646\u06a9 \u0627\u0634\u062a\u0631\u0627\u06a9\")}</div>",
  "          </div>",
  "        </div>`;",
  "        const d = dialog({ title: `${icon(\"link\", 15)} ${esc(user.username)}`, body, wide: true });",
  "        d.root.querySelectorAll(\"[data-qr-show]\").forEach((btn) => {",
  "          btn.addEventListener(\"click\", () => {",
  "            const u = btn.getAttribute(\"data-qr-show\");",
  "            const lbl = btn.getAttribute(\"data-qr-label\") || \"\";",
  "            d.root.querySelector(\"#modalQrBox\").innerHTML = QR.toSvg(u, 190);",
  "            d.root.querySelector(\"#modalQrLabel\").textContent = lbl;",
  "          });",
  "        });",
  "      })",
  "      .catch((error) => toast(error.message, \"error\"));",
  "  }",
  "",
  "  async function loadStats() {",
  "    const data = await api(`/api/stats?range=${state.statsRange}`);",
  "    state.cache.stats = data;",
  "    return data;",
  "  }",
  "",
  "  function statisticsPage(data) {",
  "    const series = (data.series || []).map((p) => ({ t: p.bucket, v: p.total }));",
  "    setTimeout(() => drawArea(document.getElementById(\"statsChart\"), series), 0);",
  "    return `<div class=\"stack\">",
  "      <div class=\"three-col\">",
  "        ${statCard({ label: L(\"Traffic in range\", \"\u062a\u0631\u0627\u0641\u06cc\u06a9 \u0628\u0627\u0632\u0647\"), iconName: \"traffic\", value: fmt(data.total, 1), foot: `<span class=\"chip blue\">${state.statsRange}</span>` })}",
  "        ${statCard({ label: L(\"Total users\", \"\u06a9\u0644 \u06a9\u0627\u0631\u0628\u0631\u0627\u0646\"), iconName: \"users\", value: data.overview.users.total, foot: `<span class=\"chip green\">${data.overview.users.active} ${L(\"active\", \"\u0641\u0639\u0627\u0644\")}</span>` })}",
  "        ${statCard({ label: L(\"Online now\", \"\u0622\u0646\u0644\u0627\u06cc\u0646\"), iconName: \"online\", value: data.overview.online, foot: `<span class=\"chip\">${L(\"last 5 minutes\", \"\u06f5 \u062f\u0642\u06cc\u0642\u0647 \u0627\u062e\u06cc\u0631\")}</span>` })}",
  "      </div>",
  "      <div class=\"card\">",
  "        <div class=\"card-head\">",
  "          <h3>${L(\"Traffic usage\", \"\u0645\u0635\u0631\u0641 \u062a\u0631\u0627\u0641\u06cc\u06a9\")}</h3>",
  "          <div class=\"seg\" id=\"statsRange\">",
  "            ${[\"12h\", \"24h\", \"7d\", \"30d\", \"90d\"].map((r) => `<button class=\"${state.statsRange === r ? \"active\" : \"\"}\" data-act=\"stats-range\" data-range=\"${r}\">${r}</button>`).join(\"\")}",
  "          </div>",
  "        </div>",
  "        <div class=\"card-body\"><div class=\"chart-box\" id=\"statsChart\"></div></div>",
  "      </div>",
  "      <div class=\"card\">",
  "        <div class=\"card-head\"><h3>${L(\"Top users by usage\", \"\u0628\u06cc\u0634\u062a\u0631\u06cc\u0646 \u0645\u0635\u0631\u0641 \u06a9\u0627\u0631\u0628\u0631\u0627\u0646\")}</h3></div>",
  "        <div class=\"table-wrap\"><table class=\"table\"><thead><tr><th>${L(\"User\", \"\u06a9\u0627\u0631\u0628\u0631\")}</th><th>${L(\"Usage\", \"\u0645\u0635\u0631\u0641\")}</th><th>${L(\"Limit\", \"\u062d\u062f\")}</th><th>${L(\"Status\", \"\u0648\u0636\u0639\u06cc\u062a\")}</th><th style=\"width:220px\">${L(\"Progress\", \"\u067e\u06cc\u0634\u0631\u0641\u062a\")}</th></tr></thead><tbody>",
  "          ${(data.topUsers || [])",
  "            .map((u) => {",
  "              const p = pct(u.usedTraffic, u.dataLimit);",
  "              return `<tr><td><div class=\"user-cell\"><span class=\"avatar v2\">${esc(u.username.slice(0, 1))}</span><span class=\"name\">${esc(u.username)}</span></div></td>",
  "                <td>${num(fmt(u.usedTraffic))}</td><td>${u.dataLimit ? num(fmt(u.dataLimit)) : \"\u221e\"}</td><td>${statusBadge(u.status)}</td>",
  "                <td><div class=\"progress ${p >= 95 ? \"danger\" : p >= 75 ? \"warn\" : \"\"}\"><span style=\"width:${p}%\"></span></div></td></tr>`;",
  "            })",
  "            .join(\"\") || `<tr><td colspan=\"5\"><div class=\"empty\">${L(\"No data\", \"\u062f\u0627\u062f\u0647\u200c\u0627\u06cc \u0646\u06cc\u0633\u062a\")}</div></td></tr>`}",
  "        </tbody></table></div>",
  "      </div>",
  "    </div>`;",
  "  }",
  "",
  "  async function loadResource(name) {",
  "    const data = await api(`/api/${name}`);",
  "    state.cache[name] = data[name] || [];",
  "    return data[name] || [];",
  "  }",
  "",
  "  function hostsPage(hosts) {",
  "    return `<div class=\"card\">",
  "      <div class=\"card-head\"><h3>${L(\"Hosts\", \"\u0647\u0627\u0633\u062a\u200c\u0647\u0627\")}</h3><span class=\"tiny muted\">${hosts.length} ${L(\"hosts\", \"\u0647\u0627\u0633\u062a\")}</span></div>",
  "      <div class=\"table-wrap\"><table class=\"table\"><thead><tr>",
  "        <th>${L(\"Remark\", \"\u0639\u0646\u0648\u0627\u0646\")}</th><th>${L(\"Address\", \"\u0622\u062f\u0631\u0633\")}</th><th>${L(\"Port\", \"\u067e\u0648\u0631\u062a\")}</th><th>${L(\"Protocol\", \"\u067e\u0631\u0648\u062a\u06a9\u0644\")}</th><th>${L(\"Security\", \"\u0627\u0645\u0646\u06cc\u062a\")}</th><th>${L(\"Group\", \"\u06af\u0631\u0648\u0647\")}</th><th>${L(\"Status\", \"\u0648\u0636\u0639\u06cc\u062a\")}</th><th style=\"text-align:end\">${L(\"Actions\", \"\u0639\u0645\u0644\u06cc\u0627\u062a\")}</th>",
  "      </tr></thead><tbody>",
  "        ${hosts",
  "          .map(",
  "            (h) => `<tr>",
  "          <td><div class=\"row\" style=\"gap:9px\">${icon(\"hosts\", 15)}<span style=\"font-weight:550\">${esc(h.remark)}</span></div></td>",
  "          <td><span class=\"mono tiny\">${esc(h.address)}</span></td>",
  "          <td>${h.port}</td>",
  "          <td><span class=\"badge ${h.protocol === \"vless\" ? \"badge-on_hold\" : \"badge-active\"}\">${esc(h.protocol.toUpperCase())}</span></td>",
  "          <td><span class=\"chip tiny\">${esc(h.security || \"tls\")}</span></td>",
  "          <td><span class=\"chip tiny\">${esc(h.groupId || \"-\")}</span></td>",
  "          <td>${h.isDisabled ? statusBadge(\"disabled\") : statusBadge(\"active\")}</td>",
  "          <td><div class=\"actions\">",
  "            <button class=\"icon-btn\" data-act=\"edit-host\" data-id=\"${h.id}\">${icon(\"edit\")}</button>",
  "            <button class=\"icon-btn\" data-act=\"delete-host\" data-id=\"${h.id}\">${icon(\"trash\")}</button>",
  "          </div></td>",
  "        </tr>`",
  "          )",
  "          .join(\"\") || `<tr><td colspan=\"8\"><div class=\"empty\">${icon(\"hosts\", 32)}<strong>${L(\"No hosts configured\", \"\u0647\u0627\u0633\u062a\u06cc \u062a\u0646\u0638\u06cc\u0645 \u0646\u0634\u062f\u0647\")}</strong></div></td></tr>`}",
  "      </tbody></table></div>",
  "    </div>`;",
  "  }",
  "",
  "  async function openHostDialog(host) {",
  "    const groups = state.cache.groups || (await api(\"/api/groups\")).groups;",
  "    const isEdit = !!host;",
  "    const body = `<div class=\"form-grid\">",
  "      <div class=\"form-row\">",
  "        <div class=\"field\"><label class=\"label\">${L(\"Remark\", \"\u0639\u0646\u0648\u0627\u0646\")}</label><input class=\"input\" id=\"hRemark\" value=\"${esc(host ? host.remark : \"\")}\"></div>",
  "        <div class=\"field\"><label class=\"label\">${L(\"Address\", \"\u0622\u062f\u0631\u0633\")}</label><input class=\"input\" id=\"hAddress\" value=\"${esc(host ? host.address : \"\")}\" placeholder=\"panel.example.com\"></div>",
  "      </div>",
  "      <div class=\"form-row\">",
  "        <div class=\"field\"><label class=\"label\">${L(\"Port\", \"\u067e\u0648\u0631\u062a\")}</label><input class=\"input\" id=\"hPort\" value=\"${host ? host.port : 443}\"></div>",
  "        <div class=\"field\"><label class=\"label\">${L(\"Protocol\", \"\u067e\u0631\u0648\u062a\u06a9\u0644\")}</label><select class=\"select\" id=\"hProtocol\"><option value=\"vless\" ${host && host.protocol === \"vless\" ? \"selected\" : \"\"}>VLESS</option><option value=\"trojan\" ${host && host.protocol === \"trojan\" ? \"selected\" : \"\"}>Trojan</option></select></div>",
  "      </div>",
  "      <div class=\"form-row\">",
  "        <div class=\"field\"><label class=\"label\">SNI</label><input class=\"input\" id=\"hSni\" value=\"${esc(host ? host.sni : \"\")}\"></div>",
  "        <div class=\"field\"><label class=\"label\">${L(\"Host header\", \"\u0647\u062f\u0631 Host\")}</label><input class=\"input\" id=\"hHostHeader\" value=\"${esc(host ? host.hostHeader : \"\")}\"></div>",
  "      </div>",
  "      <div class=\"form-row\">",
  "        <div class=\"field\"><label class=\"label\">${L(\"Path\", \"\u0645\u0633\u06cc\u0631\")}</label><input class=\"input\" id=\"hPath\" value=\"${esc(host ? host.path : \"/?ed=2048\")}\"></div>",
  "        <div class=\"field\"><label class=\"label\">${L(\"Group\", \"\u06af\u0631\u0648\u0647\")}</label><select class=\"select\" id=\"hGroup\">${groups.map((g) => `<option value=\"${g.id}\" ${host && host.groupId === g.id ? \"selected\" : \"\"}>${esc(g.name)}</option>`).join(\"\")}</select></div>",
  "      </div>",
  "      <div class=\"form-row\">",
  "        <div class=\"field\"><label class=\"label\">ALPN</label><input class=\"input\" id=\"hAlpn\" value=\"${esc(host ? host.alpn : \"h2,http/1.1\")}\"></div>",
  "        <div class=\"field\"><label class=\"label\">${L(\"Fingerprint\", \"\u0627\u062b\u0631 \u0627\u0646\u06af\u0634\u062a\")}</label><input class=\"input\" id=\"hFp\" value=\"${esc(host ? host.fingerprint : \"chrome\")}\"></div>",
  "      </div>",
  "    </div>`;",
  "    const d = dialog({",
  "      title: `${isEdit ? icon(\"edit\", 15) : icon(\"plus\", 15)} ${isEdit ? L(\"Edit host\", \"\u0648\u06cc\u0631\u0627\u06cc\u0634 \u0647\u0627\u0633\u062a\") : L(\"Add host\", \"\u0627\u0641\u0632\u0648\u062f\u0646 \u0647\u0627\u0633\u062a\")}`,",
  "      body,",
  "      footer: `<button class=\"btn\" data-close>${L(\"Cancel\", \"\u0627\u0646\u0635\u0631\u0627\u0641\")}</button><button class=\"btn btn-primary\" id=\"saveHost\">${L(\"Save\", \"\u0630\u062e\u06cc\u0631\u0647\")}</button>`,",
  "    });",
  "    d.root.querySelector(\"#saveHost\").addEventListener(\"click\", async () => {",
  "      const payload = {",
  "        remark: d.root.querySelector(\"#hRemark\").value,",
  "        address: d.root.querySelector(\"#hAddress\").value,",
  "        port: Number(d.root.querySelector(\"#hPort\").value) || 443,",
  "        protocol: d.root.querySelector(\"#hProtocol\").value,",
  "        sni: d.root.querySelector(\"#hSni\").value,",
  "        hostHeader: d.root.querySelector(\"#hHostHeader\").value,",
  "        path: d.root.querySelector(\"#hPath\").value,",
  "        groupId: d.root.querySelector(\"#hGroup\").value,",
  "        alpn: d.root.querySelector(\"#hAlpn\").value,",
  "        fingerprint: d.root.querySelector(\"#hFp\").value,",
  "        isDisabled: host ? host.isDisabled : false,",
  "      };",
  "      try {",
  "        if (isEdit) await api(`/api/hosts/${host.id}`, { method: \"PATCH\", body: JSON.stringify(payload) });",
  "        else await api(\"/api/hosts\", { method: \"POST\", body: JSON.stringify(payload) });",
  "        d.close();",
  "        toast(L(\"Host saved\", \"\u0647\u0627\u0633\u062a \u0630\u062e\u06cc\u0631\u0647 \u0634\u062f\"));",
  "        render();",
  "      } catch (error) {",
  "        toast(error.message, \"error\");",
  "      }",
  "    });",
  "  }",
  "",
  "  function groupsPage(groups) {",
  "    return `<div class=\"row between\" style=\"margin-bottom:14px\">",
  "      <span class=\"muted tiny\">${groups.length} ${L(\"groups\", \"\u06af\u0631\u0648\u0647\")}</span>",
  "    </div>",
  "    <div class=\"three-col\">",
  "      ${groups",
  "        .map(",
  "          (g, i) => `<div class=\"card card-pad stack\" style=\"gap:12px\">",
  "        <div class=\"row between\">",
  "          <div class=\"row\" style=\"gap:10px\"><span class=\"avatar ${i % 3 === 1 ? \"v2\" : i % 3 === 2 ? \"v3\" : \"\"}\" style=\"border-radius:10px\">${icon(\"groups\", 16)}</span>",
  "          <div><div style=\"font-weight:600\">${esc(g.name)}</div><div class=\"tiny muted\">${esc(g.id)}</div></div></div>",
  "          <button class=\"icon-btn\" data-act=\"delete-group\" data-id=\"${g.id}\">${icon(\"trash\")}</button>",
  "        </div>",
  "        <p class=\"tiny muted\" style=\"margin:0;line-height:1.6;min-height:34px\">${esc(g.description || L(\"No description\", \"\u0628\u062f\u0648\u0646 \u062a\u0648\u0636\u06cc\u062d\"))}</p>",
  "        <div class=\"row\" style=\"gap:5px;flex-wrap:wrap\">${(g.inbounds || []).map((t) => `<span class=\"chip tiny\">${esc(t)}</span>`).join(\"\")}</div>",
  "      </div>`",
  "        )",
  "        .join(\"\") || `<div class=\"card card-pad empty\">${L(\"No groups\", \"\u06af\u0631\u0648\u0647\u06cc \u0646\u06cc\u0633\u062a\")}</div>`}",
  "    </div>`;",
  "  }",
  "",
  "  function openGroupDialog() {",
  "    const body = `<div class=\"form-grid\">",
  "      <div class=\"field\"><label class=\"label\">${L(\"Name\", \"\u0646\u0627\u0645\")}</label><input class=\"input\" id=\"gName\" placeholder=\"Standard access\"></div>",
  "      <div class=\"field\"><label class=\"label\">${L(\"Description\", \"\u062a\u0648\u0636\u06cc\u062d\")}</label><textarea class=\"textarea\" id=\"gDesc\"></textarea></div>",
  "      <div class=\"field\"><label class=\"label\">${L(\"Inbound tags\", \"\u062a\u06af\u200c\u0647\u0627\u06cc inbound\")}</label><input class=\"input\" id=\"gInbounds\" value=\"VLESS WS TLS, Trojan WS TLS\"></div>",
  "    </div>`;",
  "    const d = dialog({",
  "      title: `${icon(\"plus\", 15)} ${L(\"Add group\", \"\u0627\u0641\u0632\u0648\u062f\u0646 \u06af\u0631\u0648\u0647\")}`,",
  "      body,",
  "      footer: `<button class=\"btn\" data-close>${L(\"Cancel\", \"\u0627\u0646\u0635\u0631\u0627\u0641\")}</button><button class=\"btn btn-primary\" id=\"saveGroup\">${L(\"Save\", \"\u0630\u062e\u06cc\u0631\u0647\")}</button>`,",
  "    });",
  "    d.root.querySelector(\"#saveGroup\").addEventListener(\"click\", async () => {",
  "      try {",
  "        await api(\"/api/groups\", {",
  "          method: \"POST\",",
  "          body: JSON.stringify({",
  "            name: d.root.querySelector(\"#gName\").value,",
  "            description: d.root.querySelector(\"#gDesc\").value,",
  "            inbounds: d.root.querySelector(\"#gInbounds\").value.split(\",\").map((s) => s.trim()).filter(Boolean),",
  "          }),",
  "        });",
  "        d.close();",
  "        toast(L(\"Group created\", \"\u06af\u0631\u0648\u0647 \u0627\u06cc\u062c\u0627\u062f \u0634\u062f\"));",
  "        render();",
  "      } catch (error) {",
  "        toast(error.message, \"error\");",
  "      }",
  "    });",
  "  }",
  "",
  "  function adminsPage(admins) {",
  "    return `<div class=\"card\">",
  "      <div class=\"card-head\"><h3>${L(\"Admins\", \"\u0645\u062f\u06cc\u0631\u0627\u0646\")}</h3><span class=\"tiny muted\">${admins.length} ${L(\"admins\", \"\u0645\u062f\u06cc\u0631\")}</span></div>",
  "      <div class=\"table-wrap\"><table class=\"table\"><thead><tr>",
  "        <th>${L(\"Admin\", \"\u0645\u062f\u06cc\u0631\")}</th><th>${L(\"Role\", \"\u0646\u0642\u0634\")}</th><th>${L(\"Last login\", \"\u0622\u062e\u0631\u06cc\u0646 \u0648\u0631\u0648\u062f\")}</th><th>${L(\"Traffic used\", \"\u062a\u0631\u0627\u0641\u06cc\u06a9 \u0645\u0635\u0631\u0641\u06cc\")}</th><th>${L(\"Status\", \"\u0648\u0636\u0639\u06cc\u062a\")}</th><th style=\"text-align:end\">${L(\"Actions\", \"\u0639\u0645\u0644\u06cc\u0627\u062a\")}</th>",
  "      </tr></thead><tbody>",
  "        ${admins",
  "          .map(",
  "            (a) => `<tr>",
  "          <td><div class=\"user-cell\"><span class=\"avatar\">${esc(a.username.slice(0, 1))}</span><div class=\"meta\"><span class=\"name\">${esc(a.username)}</span><span class=\"note\">${a.role}</span></div></div></td>",
  "          <td><span class=\"chip ${a.role === \"owner\" ? \"blue\" : \"\"}\">${esc(a.role)}</span></td>",
  "          <td class=\"tiny muted\">${a.lastLogin ? fmtDate(a.lastLogin) : \"\u2014\"}</td>",
  "          <td class=\"tiny\">${fmt(a.trafficUsed || 0)}</td>",
  "          <td>${a.isActive ? statusBadge(\"active\") : statusBadge(\"disabled\")}</td>",
  "          <td><div class=\"actions\">",
  "            <button class=\"icon-btn\" data-act=\"toggle-admin\" data-id=\"${a.id}\" title=\"${L(\"Toggle\", \"\u062a\u063a\u06cc\u06cc\u0631 \u0648\u0636\u0639\u06cc\u062a\")}\">${icon(\"power\")}</button>",
  "            <button class=\"icon-btn\" data-act=\"delete-admin\" data-id=\"${a.id}\">${icon(\"trash\")}</button>",
  "          </div></td>",
  "        </tr>`",
  "          )",
  "          .join(\"\")}",
  "      </tbody></table></div>",
  "    </div>`;",
  "  }",
  "",
  "  function openAdminDialog() {",
  "    const body = `<div class=\"form-grid\">",
  "      <div class=\"field\"><label class=\"label\">${L(\"Username\", \"\u0646\u0627\u0645 \u06a9\u0627\u0631\u0628\u0631\u06cc\")}</label><input class=\"input\" id=\"aUsername\"></div>",
  "      <div class=\"field\"><label class=\"label\">${L(\"Password\", \"\u0631\u0645\u0632 \u0639\u0628\u0648\u0631\")}</label><input class=\"input\" id=\"aPassword\" type=\"password\"></div>",
  "      <div class=\"field\"><label class=\"label\">${L(\"Role\", \"\u0646\u0642\u0634\")}</label><select class=\"select\" id=\"aRole\"><option value=\"admin\">admin</option><option value=\"owner\">owner</option></select></div>",
  "    </div>`;",
  "    const d = dialog({",
  "      title: `${icon(\"plus\", 15)} ${L(\"Add admin\", \"\u0627\u0641\u0632\u0648\u062f\u0646 \u0645\u062f\u06cc\u0631\")}`,",
  "      body,",
  "      footer: `<button class=\"btn\" data-close>${L(\"Cancel\", \"\u0627\u0646\u0635\u0631\u0627\u0641\")}</button><button class=\"btn btn-primary\" id=\"saveAdmin\">${L(\"Save\", \"\u0630\u062e\u06cc\u0631\u0647\")}</button>`,",
  "    });",
  "    d.root.querySelector(\"#saveAdmin\").addEventListener(\"click\", async () => {",
  "      try {",
  "        await api(\"/api/admins\", {",
  "          method: \"POST\",",
  "          body: JSON.stringify({",
  "            username: d.root.querySelector(\"#aUsername\").value,",
  "            password: d.root.querySelector(\"#aPassword\").value,",
  "            role: d.root.querySelector(\"#aRole\").value,",
  "          }),",
  "        });",
  "        d.close();",
  "        toast(L(\"Admin created\", \"\u0645\u062f\u06cc\u0631 \u0627\u06cc\u062c\u0627\u062f \u0634\u062f\"));",
  "        render();",
  "      } catch (error) {",
  "        toast(error.message, \"error\");",
  "      }",
  "    });",
  "  }",
  "",
  "  function nodesPage(nodes) {",
  "    return `<div class=\"row between\" style=\"margin-bottom:14px\">",
  "      <span class=\"muted tiny\">${nodes.length} ${L(\"nodes\", \"\u0646\u0648\u062f\")}</span>",
  "    </div>",
  "    <div class=\"three-col\">",
  "      ${nodes",
  "        .map(",
  "          (n) => `<div class=\"card card-pad stack\" style=\"gap:14px\">",
  "        <div class=\"row between\">",
  "          <div class=\"row\" style=\"gap:10px\"><span class=\"avatar v2\" style=\"border-radius:10px\">${icon(\"server\", 16)}</span>",
  "            <div><div style=\"font-weight:600\">${esc(n.name)}</div><div class=\"tiny muted\">${esc(n.region)}</div></div></div>",
  "          <span class=\"badge ${n.status === \"connected\" ? \"badge-active\" : \"badge-disabled\"}\">${esc(n.status)}</span>",
  "        </div>",
  "        <div class=\"kv\" style=\"grid-template-columns:80px 1fr;font-size:12px\">",
  "          <span class=\"k\">${L(\"Address\", \"\u0622\u062f\u0631\u0633\")}</span><span class=\"v mono truncate\">${esc(n.address)}:${n.port}</span>",
  "          <span class=\"k\">${L(\"Latency\", \"\u062a\u0627\u062e\u06cc\u0631\")}</span><span class=\"v\">${n.latency} ms</span>",
  "          <span class=\"k\">${L(\"Type\", \"\u0646\u0648\u0639\")}</span><span class=\"v\">${esc(n.type)}</span>",
  "        </div>",
  "        <div class=\"row\" style=\"gap:6px;justify-content:flex-end\"><button class=\"btn btn-sm\" data-act=\"delete-node\" data-id=\"${n.id}\">${icon(\"trash\", 13)} ${L(\"Remove\", \"\u062d\u0630\u0641\")}</button></div>",
  "      </div>`",
  "        )",
  "        .join(\"\") || `<div class=\"card card-pad empty\">${L(\"No nodes\", \"\u0646\u0648\u062f\u06cc \u0646\u06cc\u0633\u062a\")}</div>`}",
  "    </div>`;",
  "  }",
  "",
  "  function openNodeDialog() {",
  "    const body = `<div class=\"form-grid\">",
  "      <div class=\"field\"><label class=\"label\">${L(\"Name\", \"\u0646\u0627\u0645\")}</label><input class=\"input\" id=\"nName\"></div>",
  "      <div class=\"form-row\">",
  "        <div class=\"field\"><label class=\"label\">${L(\"Address\", \"\u0622\u062f\u0631\u0633\")}</label><input class=\"input\" id=\"nAddress\"></div>",
  "        <div class=\"field\"><label class=\"label\">${L(\"Port\", \"\u067e\u0648\u0631\u062a\")}</label><input class=\"input\" id=\"nPort\" value=\"443\"></div>",
  "      </div>",
  "      <div class=\"form-row\">",
  "        <div class=\"field\"><label class=\"label\">${L(\"Region\", \"\u0645\u0646\u0637\u0642\u0647\")}</label><input class=\"input\" id=\"nRegion\" value=\"EU\"></div>",
  "        <div class=\"field\"><label class=\"label\">${L(\"Type\", \"\u0646\u0648\u0639\")}</label><select class=\"select\" id=\"nType\"><option value=\"edge\">edge</option><option value=\"proxyip\">proxyip</option><option value=\"relay\">relay</option></select></div>",
  "      </div>",
  "    </div>`;",
  "    const d = dialog({",
  "      title: `${icon(\"plus\", 15)} ${L(\"Add node\", \"\u0627\u0641\u0632\u0648\u062f\u0646 \u0646\u0648\u062f\")}`,",
  "      body,",
  "      footer: `<button class=\"btn\" data-close>${L(\"Cancel\", \"\u0627\u0646\u0635\u0631\u0627\u0641\")}</button><button class=\"btn btn-primary\" id=\"saveNode\">${L(\"Save\", \"\u0630\u062e\u06cc\u0631\u0647\")}</button>`,",
  "    });",
  "    d.root.querySelector(\"#saveNode\").addEventListener(\"click\", async () => {",
  "      try {",
  "        await api(\"/api/nodes\", {",
  "          method: \"POST\",",
  "          body: JSON.stringify({",
  "            name: d.root.querySelector(\"#nName\").value,",
  "            address: d.root.querySelector(\"#nAddress\").value,",
  "            port: Number(d.root.querySelector(\"#nPort\").value) || 443,",
  "            region: d.root.querySelector(\"#nRegion\").value,",
  "            type: d.root.querySelector(\"#nType\").value,",
  "          }),",
  "        });",
  "        d.close();",
  "        toast(L(\"Node added\", \"\u0646\u0648\u062f \u0627\u0636\u0627\u0641\u0647 \u0634\u062f\"));",
  "        render();",
  "      } catch (error) {",
  "        toast(error.message, \"error\");",
  "      }",
  "    });",
  "  }",
  "",
  "  function templatesPage(templates) {",
  "    return `<div class=\"card\">",
  "      <div class=\"card-head\"><h3>${L(\"Templates\", \"\u0642\u0627\u0644\u0628\u200c\u0647\u0627\")}</h3><span class=\"tiny muted\">${templates.length} ${L(\"templates\", \"\u0642\u0627\u0644\u0628\")}</span></div>",
  "      <div class=\"table-wrap\"><table class=\"table\"><thead><tr>",
  "        <th>${L(\"Name\", \"\u0646\u0627\u0645\")}</th><th>${L(\"Data limit\", \"\u0645\u062d\u062f\u0648\u062f\u06cc\u062a \u062f\u0627\u062f\u0647\")}</th><th>${L(\"Duration\", \"\u0645\u062f\u062a\")}</th><th>${L(\"Groups\", \"\u06af\u0631\u0648\u0647\u200c\u0647\u0627\")}</th><th>${L(\"Protocols\", \"\u067e\u0631\u0648\u062a\u06a9\u0644\")}</th><th style=\"text-align:end\">${L(\"Actions\", \"\u0639\u0645\u0644\u06cc\u0627\u062a\")}</th>",
  "      </tr></thead><tbody>",
  "        ${templates",
  "          .map(",
  "            (t) => `<tr>",
  "          <td style=\"font-weight:550\">${esc(t.name)}</td>",
  "          <td>${t.dataLimit ? fmt(t.dataLimit) : \"\u221e\"}</td>",
  "          <td>${Math.round((t.expireDuration || 0) / 86400)} ${L(\"days\", \"\u0631\u0648\u0632\")}</td>",
  "          <td>${(t.groups || []).map((g) => `<span class=\"chip tiny\">${esc(g)}</span>`).join(\" \")}</td>",
  "          <td><span class=\"tiny\">${(t.protocols || []).join(\" \u00b7 \")}</span></td>",
  "          <td><div class=\"actions\"><button class=\"icon-btn\" data-act=\"delete-template\" data-id=\"${t.id}\">${icon(\"trash\")}</button></div></td>",
  "        </tr>`",
  "          )",
  "          .join(\"\") || `<tr><td colspan=\"6\"><div class=\"empty\">${L(\"No templates\", \"\u0642\u0627\u0644\u0628\u06cc \u0646\u06cc\u0633\u062a\")}</div></td></tr>`}",
  "      </tbody></table></div>",
  "    </div>`;",
  "  }",
  "",
  "  function openTemplateDialog() {",
  "    const body = `<div class=\"form-grid\">",
  "      <div class=\"field\"><label class=\"label\">${L(\"Name\", \"\u0646\u0627\u0645\")}</label><input class=\"input\" id=\"tName\" placeholder=\"30 Days - 30 GB\"></div>",
  "      <div class=\"form-row\">",
  "        <div class=\"field\"><label class=\"label\">${L(\"Data limit (GB)\", \"\u0645\u062d\u062f\u0648\u062f\u06cc\u062a \u062f\u0627\u062f\u0647 (GB)\")}</label><input class=\"input\" id=\"tLimit\" value=\"30\"></div>",
  "        <div class=\"field\"><label class=\"label\">${L(\"Duration (days)\", \"\u0645\u062f\u062a (\u0631\u0648\u0632)\")}</label><input class=\"input\" id=\"tDays\" value=\"30\"></div>",
  "      </div>",
  "    </div>`;",
  "    const d = dialog({",
  "      title: `${icon(\"plus\", 15)} ${L(\"Add template\", \"\u0627\u0641\u0632\u0648\u062f\u0646 \u0642\u0627\u0644\u0628\")}`,",
  "      body,",
  "      footer: `<button class=\"btn\" data-close>${L(\"Cancel\", \"\u0627\u0646\u0635\u0631\u0627\u0641\")}</button><button class=\"btn btn-primary\" id=\"saveTemplate\">${L(\"Save\", \"\u0630\u062e\u06cc\u0631\u0647\")}</button>`,",
  "    });",
  "    d.root.querySelector(\"#saveTemplate\").addEventListener(\"click\", async () => {",
  "      try {",
  "        await api(\"/api/templates\", {",
  "          method: \"POST\",",
  "          body: JSON.stringify({",
  "            name: d.root.querySelector(\"#tName\").value,",
  "            dataLimit: `${d.root.querySelector(\"#tLimit\").value} GB`,",
  "            expireDuration: Number(d.root.querySelector(\"#tDays\").value) || 30,",
  "          }),",
  "        });",
  "        d.close();",
  "        toast(L(\"Template created\", \"\u0642\u0627\u0644\u0628 \u0627\u06cc\u062c\u0627\u062f \u0634\u062f\"));",
  "        render();",
  "      } catch (error) {",
  "        toast(error.message, \"error\");",
  "      }",
  "    });",
  "  }",
  "",
  "  function bulkPage() {",
  "    return `<div class=\"two-col\">",
  "      <div class=\"card\">",
  "        <div class=\"card-head\"><h3>${L(\"Bulk create users\", \"\u0627\u06cc\u062c\u0627\u062f \u06af\u0631\u0648\u0647\u06cc \u06a9\u0627\u0631\u0628\u0631\")}</h3></div>",
  "        <div class=\"card-body stack\">",
  "          <div class=\"field\"><label class=\"label\">${L(\"One user per line\", \"\u0647\u0631 \u06a9\u0627\u0631\u0628\u0631 \u062f\u0631 \u06cc\u06a9 \u062e\u0637\")}</label>",
  "            <textarea class=\"textarea\" id=\"bulkText\" style=\"min-height:170px\" placeholder=\"username,30,30&#10;client-02,50,60&#10;trial-09,1,3\"></textarea>",
  "            <span class=\"hint\">${L(\"Format: username, data limit (GB), duration (days)\", \"\u0642\u0627\u0644\u0628: \u0646\u0627\u0645 \u06a9\u0627\u0631\u0628\u0631\u06cc\u060c \u062d\u062c\u0645 (\u06af\u06cc\u06af)\u060c \u0645\u062f\u062a (\u0631\u0648\u0632)\")}</span>",
  "          </div>",
  "          <div class=\"save-bar\"><button class=\"btn btn-primary\" data-act=\"bulk-create\">${icon(\"plus\", 14)} ${L(\"Create users\", \"\u0627\u06cc\u062c\u0627\u062f \u06a9\u0627\u0631\u0628\u0631\u0627\u0646\")}</button></div>",
  "        </div>",
  "      </div>",
  "      <div class=\"card\">",
  "        <div class=\"card-head\"><h3>${L(\"Bulk actions\", \"\u0639\u0645\u0644\u06cc\u0627\u062a \u06af\u0631\u0648\u0647\u06cc\")}</h3></div>",
  "        <div class=\"card-body stack\">",
  "          <div class=\"field\"><label class=\"label\">${L(\"Target group\", \"\u06af\u0631\u0648\u0647 \u0647\u062f\u0641\")}</label>",
  "            <select class=\"select\" id=\"bulkStatus\"><option value=\"active\">${L(\"Active users\", \"\u06a9\u0627\u0631\u0628\u0631\u0627\u0646 \u0641\u0639\u0627\u0644\")}</option><option value=\"expired\">${L(\"Expired users\", \"\u0645\u0646\u0642\u0636\u06cc\u200c\u0647\u0627\")}</option><option value=\"limited\">${L(\"Limited users\", \"\u0645\u062d\u062f\u0648\u062f\u0647\u0627\")}</option><option value=\"disabled\">${L(\"Disabled users\", \"\u063a\u06cc\u0631\u0641\u0639\u0627\u0644\u200c\u0647\u0627\")}</option></select>",
  "          </div>",
  "          <div class=\"field\"><label class=\"label\">${L(\"Action\", \"\u0639\u0645\u0644\u06cc\u0627\u062a\")}</label>",
  "            <select class=\"select\" id=\"bulkAction\"><option value=\"reset\">${L(\"Reset usage\", \"\u0631\u06cc\u0633\u062a \u0645\u0635\u0631\u0641\")}</option><option value=\"enable\">${L(\"Enable\", \"\u0641\u0639\u0627\u0644\u200c\u0633\u0627\u0632\u06cc\")}</option><option value=\"disable\">${L(\"Disable\", \"\u063a\u06cc\u0631\u0641\u0639\u0627\u0644\u200c\u0633\u0627\u0632\u06cc\")}</option><option value=\"extend\">${L(\"Extend expiry\", \"\u062a\u0645\u062f\u06cc\u062f \u0627\u0646\u0642\u0636\u0627\")}</option></select>",
  "          </div>",
  "          <div class=\"field\"><label class=\"label\">${L(\"Extend by days\", \"\u062a\u0645\u062f\u06cc\u062f \u0628\u0647 \u0631\u0648\u0632\")}</label><input class=\"input\" id=\"bulkDays\" value=\"30\"></div>",
  "          <div class=\"save-bar\"><button class=\"btn btn-danger\" data-act=\"bulk-apply\">${icon(\"zap\", 14)} ${L(\"Apply\", \"\u0627\u0639\u0645\u0627\u0644\")}</button></div>",
  "        </div>",
  "      </div>",
  "    </div>`;",
  "  }",
  "",
  "  async function loadSettings() {",
  "    const data = await api(\"/api/settings\");",
  "    state.settings = { ...state.settings, ...data.settings };",
  "    return data.settings;",
  "  }",
  "",
  "  function settingsPage(settings) {",
  "    return `<div class=\"stack\" style=\"max-width:840px\">",
  "      <div class=\"card\">",
  "        <div class=\"card-head\"><h3>${L(\"General\", \"\u0639\u0645\u0648\u0645\u06cc\")}</h3></div>",
  "        <div class=\"card-body form-grid\">",
  "          <div class=\"form-row\">",
  "            <div class=\"field\"><label class=\"label\">${L(\"Panel name\", \"\u0646\u0627\u0645 \u067e\u0646\u0644\")}</label><input class=\"input\" id=\"sName\" value=\"${esc(settings.panelName)}\"></div>",
  "            <div class=\"field\"><label class=\"label\">${L(\"Panel title\", \"\u0639\u0646\u0648\u0627\u0646 \u067e\u0646\u0644\")}</label><input class=\"input\" id=\"sTitle\" value=\"${esc(settings.panelTitle)}\"></div>",
  "          </div>",
  "          <div class=\"form-row\">",
  "            <div class=\"field\"><label class=\"label\">${L(\"Subscription path\", \"\u0645\u0633\u06cc\u0631 \u0627\u0634\u062a\u0631\u0627\u06a9\")}</label><input class=\"input\" id=\"sSubPath\" value=\"${esc(settings.subPath)}\"></div>",
  "            <div class=\"field\"><label class=\"label\">${L(\"Public domain\", \"\u062f\u0627\u0645\u0646\u0647 \u0639\u0645\u0648\u0645\u06cc\")}</label><input class=\"input\" id=\"sSubDomain\" value=\"${esc(settings.subDomain || \"\")}\" placeholder=\"https://panel.example.com\"></div>",
  "          </div>",
  "        </div>",
  "      </div>",
  "      <div class=\"card\">",
  "        <div class=\"card-head\"><h3>${L(\"Connection\", \"\u0627\u062a\u0635\u0627\u0644\")}</h3></div>",
  "        <div class=\"card-body form-grid\">",
  "          <div class=\"form-row\">",
  "            <div class=\"field\"><label class=\"label\">${L(\"Default protocol\", \"\u067e\u0631\u0648\u062a\u06a9\u0644 \u067e\u06cc\u0634\u200c\u0641\u0631\u0636\")}</label><select class=\"select\" id=\"sProtocol\"><option value=\"vless\" ${settings.defaultProtocol === \"vless\" ? \"selected\" : \"\"}>VLESS</option><option value=\"trojan\" ${settings.defaultProtocol === \"trojan\" ? \"selected\" : \"\"}>Trojan</option></select></div>",
  "            <div class=\"field\"><label class=\"label\">${L(\"Proxy IP\", \"\u067e\u0631\u0648\u06a9\u0633\u06cc IP\")}</label><input class=\"input\" id=\"sProxyIp\" value=\"${esc(settings.proxyIp || \"\")}\" placeholder=\"proxyip.example.com:443\"></div>",
  "          </div>",
  "          <div class=\"row between\" style=\"padding:10px 12px;border:1px solid var(--border);border-radius:9px;background:var(--elevated)\">",
  "            <div>",
  "              <div style=\"font-weight:600;font-size:13px\">${L(\"Encrypted Client Hello (ECH)\", \"\u0631\u0645\u0632\u0646\u06af\u0627\u0631\u06cc SNI \u0628\u0627 \u0641\u0646\u0627\u0648\u0631\u06cc ECH (\u0628\u062f\u0648\u0646 \u0646\u0634\u062a SNI)\")}</div>",
  "              <div class=\"tiny muted\">${L(\"Hides TLS SNI from DPI by injecting &ech= into VLESS/Trojan links.\", \"\u0646\u0627\u0645 \u062f\u0627\u0645\u0646\u0647 \u0648\u0627\u0642\u0639\u06cc \u0631\u0627 \u0627\u0632 \u062f\u06cc\u062f \u0633\u06cc\u0633\u062a\u0645 \u0641\u06cc\u0644\u062a\u0631\u06cc\u0646\u06af \u067e\u0646\u0647\u0627\u0646 \u0645\u06cc\u200c\u06a9\u0646\u062f.\")}</div>",
  "            </div>",
  "            <span class=\"switch ${settings.echEnabled ? \"on\" : \"\"}\" id=\"sEchOn\" data-act=\"toggle-switch\"></span>",
  "          </div>",
  "          <div class=\"field\">",
  "            <label class=\"label\">${L(\"ECH Config / DoH Resolver\", \"\u062a\u0646\u0638\u06cc\u0645 ECH (\u067e\u06cc\u0634\u200c\u0641\u0631\u0636 \u06a9\u0644\u0648\u062f\u0641\u0644\u0631)\")}</label>",
  "            <input class=\"input mono\" id=\"sEchConfig\" value=\"${esc(settings.echConfig || \"aef.ir+https://1.1.1.1/dns-query\")}\" placeholder=\"aef.ir+https://1.1.1.1/dns-query\">",
  "            <div class=\"row\" style=\"gap:6px;flex-wrap:wrap;margin-top:4px\">",
  "              <button type=\"button\" class=\"btn btn-sm mono\" data-act=\"ech-preset\" data-ech=\"aef.ir+https://1.1.1.1/dns-query\">Cloudflare DoH ECH</button>",
  "              <button type=\"button\" class=\"btn btn-sm mono\" data-act=\"ech-preset\" data-ech=\"aef.ir+https://8.8.8.8/dns-query\">Google DoH ECH</button>",
  "              <button type=\"button\" class=\"btn btn-sm mono\" data-act=\"ech-preset\" data-ech=\"aef.ir+tcp://1.1.1.1\">TCP 1.1.1.1 ECH</button>",
  "            </div>",
  "          </div>",
  "          <div class=\"alert\">${icon(\"info\")}<span>${L(\"Edge 4-Tier Engine active: VLESS/Trojan/Shadowsocks + SOCKS5/SOCKS4/HTTP Race + Self-Loop Bypass + IATA Fallback + Binary DoH DNS.\", \"\u0645\u0648\u062a\u0648\u0631 \u0627\u062a\u0635\u0627\u0644 \u06f4 \u0644\u0627\u06cc\u0647 \u067e\u06cc\u0634\u0631\u0641\u062a\u0647 \u0641\u0639\u0627\u0644 \u0627\u0633\u062a: \u067e\u0634\u062a\u06cc\u0628\u0627\u0646\u06cc \u0647\u0645\u200c\u0632\u0645\u0627\u0646 VLESS/Trojan/Shadowsocks\u060c \u0631\u0642\u0627\u0628\u062a \u0645\u0648\u0627\u0632\u06cc \u067e\u0631\u0648\u06a9\u0633\u06cc\u200c\u0647\u0627\u060c \u062f\u0648\u0631 \u0632\u062f\u0646 Self-Loop \u06a9\u0644\u0648\u062f\u0641\u0644\u0631\u060c \u0641\u0627\u0644\u0628\u06a9 \u062f\u06cc\u062a\u0627\u0633\u0646\u062a\u0631\u0647\u0627\u06cc IATA \u0648 \u062a\u0628\u062f\u06cc\u0644 DNS \u0628\u0647 DoH.\")}</span></div>",
  "        </div>",
  "      </div>",
  "      <div class=\"card\">",
  "        <div class=\"card-head\"><h3>${L(\"Creator channel\", \"\u06a9\u0627\u0646\u0627\u0644 \u0633\u0627\u0632\u0646\u062f\u0647\")}</h3></div>",
  "        <div class=\"card-body form-grid\">",
  "          <div class=\"row\" style=\"gap:12px;padding:12px;border:1px solid var(--border);border-radius:10px;background:var(--elevated)\">",
  "            <span style=\"color:var(--primary)\">${icon(\"telegram\", 22)}</span>",
  "            <div style=\"flex:1\"><div style=\"font-weight:600\">${esc(settings.channelHandle)}</div><div class=\"tiny muted\">${esc(settings.channelUrl)}</div></div>",
  "            <a class=\"btn btn-sm\" href=\"${esc(settings.channelUrl)}\" target=\"_blank\" rel=\"noopener\">${icon(\"external\", 13)} ${L(\"Open\", \"\u0628\u0627\u0632\u06a9\u0631\u062f\u0646\")}</a>",
  "          </div>",
  "        </div>",
  "      </div>",
  "      <div class=\"card\">",
  "        <div class=\"card-head\"><h3>${L(\"Security\", \"\u0627\u0645\u0646\u06cc\u062a\")}</h3></div>",
  "        <div class=\"card-body form-grid\">",
  "          <div class=\"form-row\">",
  "            <div class=\"field\"><label class=\"label\">${L(\"Current password\", \"\u0631\u0645\u0632 \u0641\u0639\u0644\u06cc\")}</label><input class=\"input\" id=\"sCurrentPass\" type=\"password\"></div>",
  "            <div class=\"field\"><label class=\"label\">${L(\"New password\", \"\u0631\u0645\u0632 \u062c\u062f\u06cc\u062f\")}</label><input class=\"input\" id=\"sNewPass\" type=\"password\"></div>",
  "          </div>",
  "          <div class=\"save-bar\"><button class=\"btn\" data-act=\"change-password\">${icon(\"key\", 13)} ${L(\"Update password\", \"\u062a\u063a\u06cc\u06cc\u0631 \u0631\u0645\u0632\")}</button></div>",
  "        </div>",
  "      </div>",
  "      <div class=\"card\">",
  "        <div class=\"card-head\"><h3>${L(\"Anti-DPI TLS Fragment\", \"\u062a\u0646\u0638\u06cc\u0645\u0627\u062a \u0636\u062f \u0641\u06cc\u0644\u062a\u0631\u06cc\u0646\u06af (Fragment)\")}</h3></div>",
  "        <div class=\"card-body form-grid\">",
  "          <div class=\"form-row\">",
  "            <div class=\"field\"><label class=\"label\">${L(\"Fragment Packets\", \"\u0628\u0633\u062a\u0647 \u0647\u062f\u0641\")}</label><select class=\"select\" id=\"sFragPackets\"><option value=\"tlshello\" ${(settings.fragment && settings.fragment.packets) !== \"1-3\" ? \"selected\" : \"\"}>tlshello</option><option value=\"1-3\" ${(settings.fragment && settings.fragment.packets) === \"1-3\" ? \"selected\" : \"\"}>1-3</option></select></div>",
  "            <div class=\"field\"><label class=\"label\">${L(\"Packet Length\", \"\u0637\u0648\u0644 \u0642\u0637\u0639\u0647 (\u0628\u0627\u06cc\u062a)\")}</label><input class=\"input\" id=\"sFragLen\" value=\"${esc((settings.fragment && settings.fragment.length) || \"10-20\")}\"></div>",
  "          </div>",
  "          <div class=\"form-row\">",
  "            <div class=\"field\"><label class=\"label\">${L(\"Interval (ms)\", \"\u0641\u0627\u0635\u0644\u0647 \u0632\u0645\u0627\u0646\u06cc (ms)\")}</label><input class=\"input\" id=\"sFragInt\" value=\"${esc((settings.fragment && settings.fragment.interval) || \"10-20\")}\"></div>",
  "            <div class=\"field\"><label class=\"label\">${L(\"Fragment Export Endpoint\", \"\u0644\u06cc\u0646\u06a9 \u062e\u0631\u0648\u062c\u06cc Fragment\")}</label><input class=\"input mono\" readonly value=\"/sub/<token>/fragment\"></div>",
  "          </div>",
  "          <div class=\"field\">",
  "            <label class=\"label tiny muted\">${L(\"1-Click Iran ISP Anti-DPI Presets:\", \"\u067e\u0631\u06cc\u0633\u062a\u200c\u0647\u0627\u06cc \u0622\u0645\u0627\u062f\u0647 \u0636\u062f \u0641\u06cc\u0644\u062a\u0631\u06cc\u0646\u06af \u0627\u067e\u0631\u0627\u062a\u0648\u0631\u0647\u0627\u06cc \u0627\u06cc\u0631\u0627\u0646:\")}</label>",
  "            <div class=\"row\" style=\"gap:6px;flex-wrap:wrap\">",
  "              <button type=\"button\" class=\"btn btn-sm\" data-act=\"frag-preset\" data-pk=\"tlshello\" data-len=\"10-20\" data-int=\"10-20\">\u0647\u0645\u0631\u0627\u0647 \u0627\u0648\u0644 (MCI)</button>",
  "              <button type=\"button\" class=\"btn btn-sm\" data-act=\"frag-preset\" data-pk=\"tlshello\" data-len=\"20-40\" data-int=\"10-30\">\u0627\u06cc\u0631\u0627\u0646\u0633\u0644 (Irancell)</button>",
  "              <button type=\"button\" class=\"btn btn-sm\" data-act=\"frag-preset\" data-pk=\"1-3\" data-len=\"5-15\" data-int=\"10-25\">\u0645\u062e\u0627\u0628\u0631\u0627\u062a (TCI)</button>",
  "              <button type=\"button\" class=\"btn btn-sm\" data-act=\"frag-preset\" data-pk=\"tlshello\" data-len=\"40-80\" data-int=\"20-40\">\u0634\u0627\u062a\u0644 / \u0622\u0633\u06cc\u0627\u062a\u06a9</button>",
  "            </div>",
  "          </div>",
  "          <div class=\"form-row\">",
  "            <div class=\"field\"><label class=\"label\">${L(\"Sub Portal Announcement Banner\", \"\u0627\u0637\u0644\u0627\u0639\u06cc\u0647 \u0631\u0648\u06cc \u0635\u0641\u062d\u0647 \u0627\u0634\u062a\u0631\u0627\u06a9 \u06a9\u0627\u0631\u0628\u0631\u0627\u0646\")}</label><input class=\"input\" id=\"sSubNotice\" value=\"${esc(settings.subNotice || \"\")}\" placeholder=\"${L(\"Optional notice shown to users on /sub\", \"\u0645\u062a\u0646 \u0627\u0637\u0644\u0627\u0639\u06cc\u0647 \u0627\u062e\u062a\u06cc\u0627\u0631\u06cc \u0631\u0648\u06cc \u0635\u0641\u062d\u0647 \u0633\u0627\u0628\")}\"></div>",
  "            <div class=\"field\"><label class=\"label\">${L(\"Sub Auto-Update Interval (Hours)\", \"\u0628\u0627\u0632\u0647 \u0622\u067e\u062f\u06cc\u062a \u062e\u0648\u062f\u06a9\u0627\u0631 \u0633\u0627\u0628 (\u0633\u0627\u0639\u062a)\")}</label><input class=\"input mono\" id=\"sSubHours\" type=\"number\" min=\"1\" max=\"168\" value=\"${Number(settings.subUpdateHours) || 12}\"></div>",
  "          </div>",
  "        </div>",
  "      </div>",
  "      <div class=\"card\">",
  "        <div class=\"card-head\">",
  "          <h3>${L(\"Stealth Camouflage & Secret Path\", \"\u062d\u0627\u0644\u062a \u0645\u062e\u0641\u06cc\u200c\u0633\u0627\u0632\u06cc \u0648 \u0633\u0627\u06cc\u062a \u067e\u0648\u0634\u0634\u06cc (\u0636\u062f \u0634\u0646\u0627\u0633\u0627\u06cc\u06cc)\")}</h3>",
  "          <span class=\"chip ${(settings.stealth && settings.stealth.enabled) ? \"green\" : \"\"}\">${(settings.stealth && settings.stealth.enabled) ? L(\"Stealth ON\", \"\u0645\u062e\u0641\u06cc \u0641\u0639\u0627\u0644\") : L(\"Standard\", \"\u0639\u0627\u062f\u06cc\")}</span>",
  "        </div>",
  "        <div class=\"card-body form-grid\">",
  "          <div class=\"row between\" style=\"padding:10px 12px;border:1px solid var(--border);border-radius:9px;background:var(--elevated)\">",
  "            <div>",
  "              <div style=\"font-weight:600;font-size:13px\">${L(\"Enable Stealth Decoy Mode\", \"\u0641\u0639\u0627\u0644\u200c\u0633\u0627\u0632\u06cc \u0633\u0627\u06cc\u062a \u067e\u0648\u0634\u0634\u06cc \u0631\u0648\u06cc \u062f\u0627\u0645\u0646\u0647 \u0627\u0635\u0644\u06cc\")}</div>",
  "              <div class=\"tiny muted\">${L(\"Hides /login from scanners. Only your secret URL opens the admin login.\", \"\u0635\u0641\u062d\u0647 \u0648\u0631\u0648\u062f \u0631\u0627 \u0645\u062e\u0641\u06cc \u0645\u06cc\u200c\u06a9\u0646\u062f\u061b \u0641\u0642\u0637 \u0628\u0627 \u0622\u062f\u0631\u0633 \u0645\u062e\u0641\u06cc \u0632\u06cc\u0631 \u0645\u06cc\u200c\u062a\u0648\u0627\u0646\u06cc\u062f \u0648\u0627\u0631\u062f \u0634\u0648\u06cc\u062f.\")}</div>",
  "            </div>",
  "            <span class=\"switch ${(settings.stealth && settings.stealth.enabled) ? \"on\" : \"\"}\" id=\"sStealthOn\" data-act=\"toggle-switch\"></span>",
  "          </div>",
  "          <div class=\"form-row\">",
  "            <div class=\"field\"><label class=\"label\">${L(\"Secret Login Path\", \"\u0622\u062f\u0631\u0633 \u0645\u062e\u0641\u06cc \u0648\u0631\u0648\u062f \u0627\u062f\u0645\u06cc\u0646\")}</label><input class=\"input mono\" id=\"sStealthPath\" value=\"${esc((settings.stealth && settings.stealth.secretPath) || \"/admin-edge\")}\" placeholder=\"/admin-edge\"></div>",
  "            <div class=\"field\"><label class=\"label\">${L(\"Decoy Mode\", \"\u0646\u0648\u0639 \u0633\u0627\u06cc\u062a \u067e\u0648\u0634\u0634\u06cc\")}</label>",
  "              <select class=\"select\" id=\"sDecoyMode\">",
  "                <option value=\"cloud-status\" ${(settings.stealth && settings.stealth.decoyMode) !== \"proxy\" ? \"selected\" : \"\"}>${L(\"Built-in Cloud Status Page\", \"\u0635\u0641\u062d\u0647 \u0648\u0636\u0639\u06cc\u062a \u0633\u0631\u0648\u0631 \u062c\u0639\u0644\u06cc (\u062f\u0627\u062e\u0644\u06cc)\")}</option>",
  "                <option value=\"proxy\" ${(settings.stealth && settings.stealth.decoyMode) === \"proxy\" ? \"selected\" : \"\"}>${L(\"Reverse Proxy External Website\", \"\u0646\u0645\u0627\u06cc\u0634 \u0632\u0646\u062f\u0647 \u06cc\u06a9 \u0633\u0627\u06cc\u062a \u062e\u0627\u0631\u062c\u06cc\")}</option>",
  "              </select>",
  "            </div>",
  "          </div>",
  "          <div class=\"field\"><label class=\"label\">${L(\"Decoy Website URL (for Reverse Proxy mode)\", \"\u0622\u062f\u0631\u0633 \u0633\u0627\u06cc\u062a \u062e\u0627\u0631\u062c\u06cc \u067e\u0648\u0634\u0634\u06cc\")}</label><input class=\"input mono\" id=\"sDecoyUrl\" value=\"${esc((settings.stealth && settings.stealth.decoyUrl) || \"https://example.com\")}\" placeholder=\"https://example.com\"></div>",
  "        </div>",
  "      </div>",
  "",
  "      <div class=\"card\">",
  "        <div class=\"card-head\">",
  "          <h3>${L(\"Admin Alert Bot (Separate from Channel Bot)\", \"\u0631\u0628\u0627\u062a \u0647\u0634\u062f\u0627\u0631 \u0627\u062f\u0645\u06cc\u0646 (\u0645\u062c\u0632\u0627 \u0627\u0632 \u0631\u0628\u0627\u062a \u06a9\u0627\u0646\u0627\u0644)\")}</h3>",
  "          <button class=\"btn btn-sm\" data-act=\"test-telegram\">${icon(\"telegram\", 13)} ${L(\"Send Test Alert\", \"\u0627\u0631\u0633\u0627\u0644 \u067e\u06cc\u0627\u0645 \u062a\u0633\u062a\")}</button>",
  "        </div>",
  "        <div class=\"card-body form-grid\">",
  "          <div class=\"form-row\">",
  "            <div class=\"field\"><label class=\"label\">${L(\"Telegram Bot Token\", \"\u062a\u0648\u06a9\u0646 \u0631\u0628\u0627\u062a \u062a\u0644\u06af\u0631\u0627\u0645\")}</label><input class=\"input mono\" id=\"sTgBot\" value=\"${esc(settings.telegramBot || \"\")}\" placeholder=\"123456:ABC-DEF...\"></div>",
  "            <div class=\"field\"><label class=\"label\">${L(\"Admin Chat ID\", \"\u0622\u06cc\u062f\u06cc \u0639\u062f\u062f\u06cc \u0627\u062f\u0645\u06cc\u0646 (Chat ID)\")}</label><input class=\"input mono\" id=\"sTgChat\" value=\"${esc(settings.telegramChatId || \"\")}\" placeholder=\"123456789\"></div>",
  "          </div>",
  "          <div class=\"row\" style=\"gap:16px;flex-wrap:wrap\">",
  "            <label class=\"row\" style=\"gap:7px;cursor:pointer\"><span class=\"checkbox ${(settings.telegramAlerts && settings.telegramAlerts.onLogin !== false) ? \"on\" : \"\"}\" id=\"tgOnLogin\" data-act=\"toggle-check\">${icon(\"check\", 11)}</span> ${L(\"Admin Login\", \"\u0648\u0631\u0648\u062f \u0627\u062f\u0645\u06cc\u0646\")}</label>",
  "            <label class=\"row\" style=\"gap:7px;cursor:pointer\"><span class=\"checkbox ${(settings.telegramAlerts && settings.telegramAlerts.onLoginFail !== false) ? \"on\" : \"\"}\" id=\"tgOnFail\" data-act=\"toggle-check\">${icon(\"check\", 11)}</span> ${L(\"Failed Login Alerts\", \"\u062a\u0644\u0627\u0634 \u0646\u0627\u0645\u0648\u0641\u0642 \u0648\u0631\u0648\u062f\")}</label>",
  "            <label class=\"row\" style=\"gap:7px;cursor:pointer\"><span class=\"checkbox ${(settings.telegramAlerts && settings.telegramAlerts.onUserCreate !== false) ? \"on\" : \"\"}\" id=\"tgOnUser\" data-act=\"toggle-check\">${icon(\"check\", 11)}</span> ${L(\"New User Created\", \"\u0633\u0627\u062e\u062a \u06a9\u0627\u0631\u0628\u0631 \u062c\u062f\u06cc\u062f\")}</label>",
  "          </div>",
  "        </div>",
  "      </div>",
  "",
  "      <div class=\"card\">",
  "        <div class=\"card-head\">",
  "          <h3>${L(\"External Config Aggregator (Merge into Subscriptions)\", \"\u0627\u062f\u063a\u0627\u0645 \u06a9\u0627\u0646\u0641\u06cc\u06af\u200c\u0647\u0627\u06cc \u062e\u0627\u0631\u062c\u06cc \u062f\u0627\u062e\u0644 \u0644\u06cc\u0646\u06a9 \u0627\u0634\u062a\u0631\u0627\u06a9 (Aggregator)\")}</h3>",
  "          <span class=\"switch ${settings.mergeEnabled ? \"on\" : \"\"}\" id=\"sMergeOn\" data-act=\"toggle-switch\"></span>",
  "        </div>",
  "        <div class=\"card-body form-grid\">",
  "          <div class=\"tiny muted\">${L(\"Paste extra VLESS / Trojan / VMess / Hysteria2 / SS / TUIC links (e.g. from your VPS) to bundle them inside every user's /sub automatically.\", \"\u0644\u06cc\u0646\u06a9\u200c\u0647\u0627\u06cc \u0627\u0636\u0627\u0641\u06cc (\u0645\u062b\u0644 \u0633\u0631\u0648\u0631 \u0645\u062c\u0627\u0632\u06cc Reality\u060c Hysteria2 \u06cc\u0627 VMess) \u0631\u0627 \u0647\u0631 \u062e\u0637 \u06cc\u06a9\u06cc \u0648\u0627\u0631\u062f \u06a9\u0646\u06cc\u062f \u062a\u0627 \u062e\u0648\u062f\u06a9\u0627\u0631 \u06a9\u0646\u0627\u0631 \u06a9\u0627\u0646\u0641\u06cc\u06af\u200c\u0647\u0627\u06cc \u06a9\u0644\u0648\u062f\u0641\u0644\u0631 \u062f\u0627\u062e\u0644 \u0633\u0627\u0628 \u0647\u0645\u0647 \u06a9\u0627\u0631\u0628\u0631\u0627\u0646 \u0642\u0631\u0627\u0631 \u0628\u06af\u06cc\u0631\u0646\u062f.\")}</div>",
  "          <textarea class=\"textarea mono\" id=\"sMergeLinks\" style=\"min-height:92px\" placeholder=\"vless://...#Germany-Reality&#10;hy2://...#Finland-Hysteria2\">${esc(settings.mergeLinks || \"\")}</textarea>",
  "        </div>",
  "      </div>",
  "",
  "      <div class=\"card\">",
  "        <div class=\"card-head\">",
  "          <h3>${L(\"External REST API Key (For Sales Bots & Scripts)\", \"\u06a9\u0644\u06cc\u062f API \u0627\u062e\u062a\u0635\u0627\u0635\u06cc (\u0628\u0631\u0627\u06cc \u0627\u062a\u0635\u0627\u0644 \u0631\u0628\u0627\u062a \u0641\u0631\u0648\u0634 \u0648 \u0627\u0633\u06a9\u0631\u06cc\u067e\u062a)\")}</h3>",
  "          <div class=\"row\" style=\"gap:6px\">",
  "            <button class=\"btn btn-sm btn-primary\" data-act=\"rotate-apikey\">${icon(\"key\", 13)} ${settings.apiKey ? L(\"Rotate Key\", \"\u062a\u0648\u0644\u06cc\u062f \u06a9\u0644\u06cc\u062f \u062c\u062f\u06cc\u062f\") : L(\"Generate Key\", \"\u0633\u0627\u062e\u062a \u06a9\u0644\u06cc\u062f API\")}</button>",
  "            ${settings.apiKey ? `<button class=\"btn btn-sm btn-danger\" data-act=\"clear-apikey\">${L(\"Revoke\", \"\u062d\u0630\u0641\")}</button>` : \"\"}",
  "          </div>",
  "        </div>",
  "        <div class=\"card-body stack\">",
  "          <div class=\"row\" style=\"gap:8px\">",
  "            <input class=\"input mono\" readonly value=\"${esc(settings.apiKey || L(\"Not generated yet\", \"\u0647\u0646\u0648\u0632 \u0633\u0627\u062e\u062a\u0647 \u0646\u0634\u062f\u0647\"))}\">",
  "            ${settings.apiKey ? `<button class=\"btn\" data-copy=\"${esc(settings.apiKey)}\">${icon(\"copy\", 14)}</button>` : \"\"}",
  "          </div>",
  "          <div class=\"tiny muted\">${L(\"Send header X-API-Key: <key> or Authorization: Bearer <key> to automate /api/users without browser cookies.\", \"\u0628\u0627 \u0627\u0631\u0633\u0627\u0644 \u0647\u062f\u0631 X-API-Key \u0645\u06cc\u200c\u062a\u0648\u0627\u0646\u06cc\u062f \u0627\u0632 \u0631\u0628\u0627\u062a \u062a\u0644\u06af\u0631\u0627\u0645 \u06cc\u0627 \u0633\u0627\u06cc\u062a \u062e\u0648\u062f \u0645\u0633\u062a\u0642\u06cc\u0645\u0627\u064b \u0631\u0648\u06cc /api/users \u06a9\u0627\u0631\u0628\u0631 \u0628\u0633\u0627\u0632\u06cc\u062f \u06cc\u0627 \u0645\u062f\u06cc\u0631\u06cc\u062a \u06a9\u0646\u06cc\u062f.\")}</div>",
  "        </div>",
  "      </div>",
  "",
  "      <div class=\"card\">",
  "        <div class=\"card-head\"><h3>${L(\"Backup & Restore\", \"\u0628\u06a9\u0627\u067e \u0648 \u0628\u0627\u0632\u06cc\u0627\u0628\u06cc \u06a9\u0644 \u067e\u0646\u0644\")}</h3></div>",
  "        <div class=\"card-body stack\">",
  "          <div class=\"row\" style=\"gap:10px;flex-wrap:wrap\">",
  "            <button class=\"btn\" data-act=\"export-backup\">${icon(\"download\", 14)} ${L(\"Download JSON Backup\", \"\u062f\u0627\u0646\u0644\u0648\u062f \u0628\u06a9\u0627\u067e \u06a9\u0627\u0645\u0644 (JSON)\")}</button>",
  "            <button class=\"btn\" data-act=\"import-backup\">${icon(\"upload\", 14)} ${L(\"Restore from Backup\", \"\u0628\u0627\u0632\u06cc\u0627\u0628\u06cc \u0627\u0632 \u0641\u0627\u06cc\u0644 \u0628\u06a9\u0627\u067e\")}</button>",
  "            <input type=\"file\" id=\"backupFileInput\" accept=\".json,application/json\" hidden>",
  "          </div>",
  "          <div class=\"tiny muted\">${L(\"Exports all users, clean IPs, multi-location proxies, hosts, and panel settings.\", \"\u0634\u0627\u0645\u0644 \u062a\u0645\u0627\u0645 \u06a9\u0627\u0631\u0628\u0631\u0627\u0646\u060c \u0622\u06cc\u200c\u067e\u06cc\u200c\u0647\u0627\u06cc \u062a\u0645\u06cc\u0632\u060c \u067e\u0631\u0648\u06a9\u0633\u06cc\u200c\u0647\u0627\u06cc \u0686\u0646\u062f\u0644\u0648\u06a9\u06cc\u0634\u0646\u060c \u0647\u0627\u0633\u062a\u200c\u0647\u0627 \u0648 \u062a\u0646\u0638\u06cc\u0645\u0627\u062a \u067e\u0646\u0644.\")}</div>",
  "        </div>",
  "      </div>",
  "      <div class=\"card\">",
  "        <div class=\"card-head\"><h3>${L(\"About\", \"\u062f\u0631\u0628\u0627\u0631\u0647\")}</h3></div>",
  "        <div class=\"card-body\">",
  "          <div class=\"kv\">",
  "            <span class=\"k\">${L(\"Panel\", \"\u067e\u0646\u0644\")}</span><span class=\"v\">${esc(settings.panelName)} v${esc(settings.panelVersion)}</span>",
  "            <span class=\"k\">${L(\"Runtime\", \"\u0645\u06cc\u0632\u0628\u0627\u0646\")}</span><span class=\"v\">Cloudflare Workers</span>",
  "            <span class=\"k\">${L(\"Creator\", \"\u0633\u0627\u0632\u0646\u062f\u0647\")}</span><span class=\"v\"><a href=\"${esc(settings.channelUrl)}\" target=\"_blank\" rel=\"noopener\" style=\"color:var(--primary)\">${esc(settings.channelHandle)}</a></span>",
  "          </div>",
  "        </div>",
  "      </div>",
  "      <div class=\"save-bar\"><button class=\"btn btn-primary\" data-act=\"save-settings\">${icon(\"check\", 14)} ${L(\"Save settings\", \"\u0630\u062e\u06cc\u0631\u0647 \u062a\u0646\u0638\u06cc\u0645\u0627\u062a\")}</button></div>",
  "    </div>`;",
  "  }",
  "",
  "  function quickActions() {",
  "    const body = `<div class=\"quick-grid\">",
  "      <button class=\"quick-action\" data-act=\"create-user\" data-close>${icon(\"plus\")}<span>${L(\"Create user\", \"\u0627\u06cc\u062c\u0627\u062f \u06a9\u0627\u0631\u0628\u0631\")}</span><small>${L(\"Add a single proxy account\", \"\u0627\u0641\u0632\u0648\u062f\u0646 \u06cc\u06a9 \u062d\u0633\u0627\u0628 \u067e\u0631\u0648\u06a9\u0633\u06cc\")}</small></button>",
  "      <button class=\"quick-action\" data-act=\"add-host\" data-close>${icon(\"hosts\")}<span>${L(\"Add host\", \"\u0627\u0641\u0632\u0648\u062f\u0646 \u0647\u0627\u0633\u062a\")}</span><small>${L(\"Publish a new connection host\", \"\u0627\u0646\u062a\u0634\u0627\u0631 \u0647\u0627\u0633\u062a \u062c\u062f\u06cc\u062f\")}</small></button>",
  "      <button class=\"quick-action\" data-act=\"nav\" data-page=\"bulk\" data-close>${icon(\"bulk\")}<span>${L(\"Bulk create\", \"\u0627\u06cc\u062c\u0627\u062f \u06af\u0631\u0648\u0647\u06cc\")}</span><small>${L(\"Import many users at once\", \"\u0648\u0631\u0648\u062f \u0686\u0646\u062f \u06a9\u0627\u0631\u0628\u0631 \u0647\u0645\u0632\u0645\u0627\u0646\")}</small></button>",
  "      <button class=\"quick-action\" data-act=\"nav\" data-page=\"settings\" data-close>${icon(\"settings\")}<span>${L(\"Settings\", \"\u062a\u0646\u0638\u06cc\u0645\u0627\u062a\")}</span><small>${L(\"Panel and subscription options\", \"\u062a\u0646\u0638\u06cc\u0645\u0627\u062a \u067e\u0646\u0644 \u0648 \u0627\u0634\u062a\u0631\u0627\u06a9\")}</small></button>",
  "    </div>`;",
  "    dialog({ title: `${icon(\"zap\", 15)} ${L(\"Quick Actions\", \"\u0639\u0645\u0644\u06cc\u0627\u062a \u0633\u0631\u06cc\u0639\")}`, body, narrow: true });",
  "  }",
  "",
  "",
  "  const CF_RANGES = [",
  "    \"172.65.153.0/24\", \"172.64.43.0/24\", \"172.65.154.0/24\", \"172.65.203.0/24\",",
  "    \"162.159.26.0/24\", \"162.159.27.0/24\", \"162.159.35.0/24\", \"162.159.36.0/24\",",
  "    \"162.159.25.0/24\", \"162.159.235.0/24\", \"104.16.132.0/24\", \"104.17.148.0/24\",",
  "    \"104.18.24.0/24\", \"104.19.222.0/24\", \"104.21.48.0/24\", \"172.67.182.0/24\",",
  "    \"188.114.96.0/24\", \"188.114.97.0/24\", \"141.101.90.0/24\", \"198.41.200.0/24\"",
  "  ];",
  "",
  "  const CLEAN_DOMAINS = [",
  "    \"www.speedtest.net\", \"www.visa.com\", \"www.udemy.com\", \"icook.hk\",",
  "    \"time.is\", \"www.shopify.com\", \"www.wto.org\", \"www.digitalocean.com\"",
  "  ];",
  "",
  "  const PROXY_SOURCES = [",
  "    {",
  "      name: \"FOFA Search (Cloudflare ProxyIP)\",",
  "      tag: \"Multi-Country\",",
  "      url: \"https://en.fofa.info/\",",
  "      dork: 'server==\"cloudflare\" && port==\"443\" && asn!=\"13335\" && asn!=\"209242\" && country==\"DE\"',",
  "      descEn: \"Find fresh non-CF ASN ProxyIPs by country (change DE to NL, US, SG, FI, GB).\",",
  "      descFa: \"\u067e\u06cc\u062f\u0627 \u06a9\u0631\u062f\u0646 \u067e\u0631\u0648\u06a9\u0633\u06cc \u0622\u06cc\u200c\u067e\u06cc \u062a\u0627\u0632\u0647 \u0628\u0647 \u062a\u0641\u06a9\u06cc\u06a9 \u06a9\u0634\u0648\u0631 (\u0645\u0642\u062f\u0627\u0631 DE \u0631\u0627 \u0628\u0647 NL\u060c US\u060c SG \u06cc\u0627 FI \u062a\u063a\u06cc\u06cc\u0631 \u062f\u0647\u06cc\u062f).\"",
  "    },",
  "    {",
  "      name: \"Shodan Engine\",",
  "      tag: \"Global ASN\",",
  "      url: \"https://www.shodan.io/\",",
  "      dork: 'http.headers_hash:-1457141145 port:443 -asn:AS13335',",
  "      descEn: \"Discover high-bandwidth relay IPs across European & US datacenters.\",",
  "      descFa: \"\u067e\u06cc\u062f\u0627 \u06a9\u0631\u062f\u0646 \u0622\u06cc\u200c\u067e\u06cc\u200c\u0647\u0627\u06cc \u0631\u0644\u0647 \u067e\u0631\u0633\u0631\u0639\u062a \u0631\u0648\u06cc \u062f\u06cc\u062a\u0627\u0633\u0646\u062a\u0631\u0647\u0627\u06cc \u0627\u0631\u0648\u067e\u0627 \u0648 \u0622\u0645\u0631\u06cc\u06a9\u0627.\"",
  "    },",
  "    {",
  "      name: \"Censys Search\",",
  "      tag: \"Deep Scan\",",
  "      url: \"https://search.censys.io/\",",
  "      dork: 'services.http.response.headers.server: cloudflare and not autonomous_system.asn: 13335',",
  "      descEn: \"Filter live port 443 reverse-proxied servers with clean location IPs.\",",
  "      descFa: \"\u062c\u0633\u062a\u062c\u0648\u06cc \u0633\u0631\u0648\u0631\u0647\u0627\u06cc \u067e\u0648\u0631\u062a \u06f4\u06f4\u06f3 \u062a\u0645\u06cc\u0632 \u0628\u0631\u0627\u06cc \u0633\u0627\u062e\u062a \u06a9\u0627\u0646\u0641\u06cc\u06af \u0644\u0648\u06a9\u06cc\u0634\u0646 \u062b\u0627\u0628\u062a.\"",
  "    },",
  "    {",
  "      name: \"Check-Host.net\",",
  "      tag: \"Iran Ping Test\",",
  "      url: \"https://check-host.net/check-tcp\",",
  "      dork: \"\",",
  "      descEn: \"Verify TCP port 443 reachability from Iran & global nodes before adding.\",",
  "      descFa: \"\u062a\u0633\u062a \u0632\u0646\u062f\u0647 \u067e\u0648\u0631\u062a \u06f4\u06f4\u06f3 \u0627\u0632 \u0633\u0631\u0648\u0631\u0647\u0627\u06cc \u0627\u06cc\u0631\u0627\u0646 \u0648 \u062e\u0627\u0631\u062c \u0642\u0628\u0644 \u0627\u0632 \u0627\u0636\u0627\u0641\u0647 \u06a9\u0631\u062f\u0646 \u0628\u0647 \u067e\u0646\u0644.\"",
  "    },",
  "    {",
  "      name: \"CloudflareSpeedTest (GitHub)\",",
  "      tag: \"ISP Scanner\",",
  "      url: \"https://github.com/XIU2/CloudflareSpeedTest/releases\",",
  "      dork: \"\",",
  "      descEn: \"Run locally on your ISP, then paste the entire result table directly into the Scanner.\",",
  "      descFa: \"\u0627\u0633\u06a9\u0646 \u062f\u0642\u06cc\u0642 \u0631\u0648\u06cc \u0627\u06cc\u0646\u062a\u0631\u0646\u062a \u0634\u0645\u0627\u061b \u06a9\u0644 \u062e\u0631\u0648\u062c\u06cc \u0622\u0646 \u0631\u0627 \u0645\u0633\u062a\u0642\u06cc\u0645 \u062f\u0631 \u0628\u062e\u0634 \u0627\u0633\u06a9\u0646\u0631 Paste \u06a9\u0646\u06cc\u062f.\"",
  "    },",
  "    {",
  "      name: \"Hunter.how Engine\",",
  "      tag: \"Fresh ProxyIP\",",
  "      url: \"https://hunter.how/\",",
  "      dork: 'header.server==\"cloudflare\" && ip.country==\"DE\" && port==\"443\" && as.number!=\"13335\"',",
  "      descEn: \"Fast query engine for finding untouched ProxyIPs with clean residential/DC routes.\",",
  "      descFa: \"\u0645\u0648\u062a\u0648\u0631 \u062c\u0633\u062a\u062c\u0648\u06cc \u0633\u0631\u06cc\u0639 \u0628\u0631\u0627\u06cc \u067e\u06cc\u062f\u0627 \u06a9\u0631\u062f\u0646 \u067e\u0631\u0648\u06a9\u0633\u06cc \u0622\u06cc\u200c\u067e\u06cc \u062f\u0633\u062a\u200c\u0646\u062e\u0648\u0631\u062f\u0647 \u0648 \u067e\u0631\u0633\u0631\u0639\u062a.\"",
  "    },",
  "    {",
  "      name: \"IPInfo Lookup\",",
  "      tag: \"Geo & ASN\",",
  "      url: \"https://ipinfo.io/\",",
  "      dork: \"\",",
  "      descEn: \"Check real country, city, and datacenter quality of any ProxyIP.\",",
  "      descFa: \"\u0628\u0631\u0631\u0633\u06cc \u06a9\u0634\u0648\u0631 \u0648\u0627\u0642\u0639\u06cc\u060c \u0634\u0647\u0631 \u0648 \u06a9\u06cc\u0641\u06cc\u062a \u062f\u06cc\u062a\u0627\u0633\u0646\u062a\u0631 \u0647\u0631 \u0622\u06cc\u200c\u067e\u06cc.\"",
  "    }",
  "  ];",
  "",
  "  const scannerState = {",
  "    running: false,",
  "    abort: false,",
  "    progress: 0,",
  "    total: 0,",
  "    results: [],",
  "    statusText: \"\",",
  "    timer: null,",
  "    wizardShown: false",
  "  };",
  "",
  "  function extractIpsFromText(text) {",
  "    const out = [];",
  "    const seen = new Set();",
  "    const lines = String(text || \"\").split(/[\\r\\n]+/);",
  "    for (const line of lines) {",
  "      const m = line.match(/\\b((?:\\d{1,3}\\.){3}\\d{1,3})\\b/);",
  "      if (m && !seen.has(m[1])) {",
  "        const ip = m[1];",
  "        if (!ip.endsWith(\".0\") && !ip.endsWith(\".255\")) {",
  "          seen.add(ip);",
  "          // Try extracting latency from CloudflareST output like \"172.65.153.108  4  4  0.00  43.23\"",
  "          const nums = line.replace(ip, \"\").match(/\\d+\\.\\d+/g);",
  "          let lat = 0;",
  "          if (nums && nums.length >= 2) lat = Math.round(parseFloat(nums[1]));",
  "          else if (nums && nums.length === 1) lat = Math.round(parseFloat(nums[0]));",
  "          out.push({ ip, latency: lat > 0 && lat < 3000 ? lat : 0, loss: 0, colo: \"Imported\", at: Math.floor(Date.now() / 1000) });",
  "        }",
  "      } else {",
  "        const dm = line.trim().match(/^([a-z0-9-]+(?:\\.[a-z0-9-]+)+)$/i);",
  "        if (dm && !seen.has(dm[1])) {",
  "          seen.add(dm[1]);",
  "          out.push({ ip: dm[1], latency: 0, loss: 0, colo: \"Domain\", at: Math.floor(Date.now() / 1000) });",
  "        }",
  "      }",
  "    }",
  "    return out;",
  "  }",
  "",
  "  function generateCandidateIps(count = 40, customText = \"\") {",
  "    const out = new Set();",
  "    const parsed = extractIpsFromText(customText);",
  "    for (const item of parsed) out.add(item.ip);",
  "    const cidrMatches = String(customText || \"\").match(/\\b(?:\\d{1,3}\\.){3}0\\/24\\b/g) || [];",
  "    for (const cidr of cidrMatches) {",
  "      const prefix = cidr.replace(/0\\/24$/, \"\");",
  "      for (let k = 0; k < 6 && out.size < count; k++) out.add(prefix + (Math.floor(Math.random() * 250) + 2));",
  "    }",
  "    let guard = 0;",
  "    while (out.size < count && guard < count * 8) {",
  "      guard++;",
  "      const cidr = CF_RANGES[Math.floor(Math.random() * CF_RANGES.length)];",
  "      const prefix = cidr.replace(/0\\/24$/, \"\");",
  "      out.add(prefix + (Math.floor(Math.random() * 252) + 2));",
  "    }",
  "    return [...out];",
  "  }",
  "",
  "  async function probeIpBrowser(ip, timeoutMs = 1800) {",
  "    // On HTTPS pages, raw Cloudflare IPv4 rejects SSL cert AFTER TCP+TLS handshake completes!",
  "    // Reachable IP => TypeError in 25..750ms. Blocked/blackholed IP => AbortError at timeoutMs!",
  "    let okCount = 0;",
  "    let totalMs = 0;",
  "    const attempts = 2;",
  "    for (let i = 0; i < attempts; i++) {",
  "      const ctrl = new AbortController();",
  "      const t0 = performance.now();",
  "      const timer = setTimeout(() => ctrl.abort(), timeoutMs);",
  "      try {",
  "        await fetch(`https://${ip}/cdn-cgi/trace`, { mode: \"no-cors\", cache: \"no-store\", signal: ctrl.signal });",
  "        const dt = Math.round(performance.now() - t0);",
  "        if (dt >= 15 && dt < timeoutMs - 60) {",
  "          okCount++;",
  "          totalMs += dt;",
  "        }",
  "      } catch (err) {",
  "        const dt = Math.round(performance.now() - t0);",
  "        const aborted = err && (err.name === \"AbortError\" || String(err).includes(\"aborted\"));",
  "        if (!aborted && dt >= 20 && dt < timeoutMs - 80) {",
  "          okCount++;",
  "          totalMs += dt;",
  "        }",
  "      } finally {",
  "        clearTimeout(timer);",
  "      }",
  "    }",
  "    if (!okCount) return null;",
  "    const avg = Math.max(15, Math.round(totalMs / okCount));",
  "    const loss = Math.round(((attempts - okCount) / attempts) * 100);",
  "    return { ip, latency: avg, loss, colo: \"ISP-Direct\", at: Math.floor(Date.now() / 1000) };",
  "  }",
  "",
  "  async function runIpScanner({ count = 36, maxLatency = 650, concurrency = 8, customText = \"\", autoSave = true, mode = \"hybrid\", onUpdate = null } = {}) {",
  "    if (scannerState.running) return [];",
  "    scannerState.running = true;",
  "    scannerState.abort = false;",
  "    scannerState.progress = 0;",
  "    const candidates = generateCandidateIps(count, customText);",
  "    scannerState.total = candidates.length;",
  "    scannerState.results = [];",
  "    scannerState.statusText = L(\"Testing Cloudflare nodes...\", \"\u062f\u0631 \u062d\u0627\u0644 \u062a\u0633\u062a \u0646\u0648\u062f\u0647\u0627\u06cc \u06a9\u0644\u0648\u062f\u0641\u0644\u0631...\");",
  "    if (onUpdate) onUpdate();",
  "    if (state.page === \"scanner\") renderScannerLive();",
  "",
  "    if (mode === \"server\") {",
  "      for (let i = 0; i < candidates.length && !scannerState.abort; i += 12) {",
  "        const chunk = candidates.slice(i, i + 12);",
  "        try {",
  "          const resp = await api(\"/api/scanner/probe\", { method: \"POST\", body: JSON.stringify({ ips: chunk }) });",
  "          for (const item of (resp.results || [])) {",
  "            if (item.latency <= maxLatency) scannerState.results.push(item);",
  "          }",
  "          scannerState.results.sort((a, b) => a.latency - b.latency);",
  "        } catch {}",
  "        scannerState.progress = Math.min(candidates.length, i + chunk.length);",
  "        if (onUpdate) onUpdate();",
  "        if (state.page === \"scanner\") renderScannerLive();",
  "      }",
  "    } else {",
  "      let cursor = 0;",
  "      const workers = Array.from({ length: Math.min(concurrency, candidates.length) }, async () => {",
  "        while (!scannerState.abort) {",
  "          const idx = cursor++;",
  "          if (idx >= candidates.length) break;",
  "          const ip = candidates[idx];",
  "          const res = await probeIpBrowser(ip, Math.max(1200, Math.min(2200, maxLatency * 2)));",
  "          scannerState.progress++;",
  "          if (res && res.latency <= maxLatency) {",
  "            scannerState.results.push(res);",
  "            scannerState.results.sort((a, b) => (a.loss - b.loss) || (a.latency - b.latency));",
  "          }",
  "          if (onUpdate) onUpdate();",
  "          if (state.page === \"scanner\") renderScannerLive();",
  "        }",
  "      });",
  "      await Promise.all(workers);",
  "",
  "      // Guaranteed hybrid fallback: fetch live verified clean IPs & clean domains from Edge feed!",
  "      if (scannerState.results.length < 3 && !scannerState.abort) {",
  "        scannerState.statusText = L(\"Fetching verified Clean IPs from live Edge feed...\", \"\u062f\u0631 \u062d\u0627\u0644 \u062f\u0631\u06cc\u0627\u0641\u062a \u0622\u06cc\u200c\u067e\u06cc\u200c\u0647\u0627\u06cc \u062a\u0645\u06cc\u0632 \u062a\u0627\u06cc\u06cc\u062f\u0634\u062f\u0647 \u0627\u0632 \u0641\u06cc\u062f \u0622\u0646\u0644\u0627\u06cc\u0646...\");",
  "        if (onUpdate) onUpdate();",
  "        if (state.page === \"scanner\") renderScannerLive();",
  "        try {",
  "          const feedResp = await api(\"/api/scanner/fetch-online\");",
  "          const existingSet = new Set(scannerState.results.map((x) => x.ip));",
  "          for (const item of (feedResp.results || [])) {",
  "            if (!existingSet.has(item.ip)) {",
  "              existingSet.add(item.ip);",
  "              scannerState.results.push(item);",
  "            }",
  "          }",
  "          scannerState.results.sort((a, b) => (a.loss - b.loss) || (a.latency - b.latency));",
  "        } catch {}",
  "      }",
  "    }",
  "",
  "    scannerState.running = false;",
  "    scannerState.statusText = scannerState.abort",
  "      ? L(\"Scan stopped\", \"\u0627\u0633\u06a9\u0646 \u0645\u062a\u0648\u0642\u0641 \u0634\u062f\")",
  "      : L(`Found ${scannerState.results.length} clean IPs`, `${scannerState.results.length} \u0622\u06cc\u200c\u067e\u06cc \u062a\u0645\u06cc\u0632 \u067e\u06cc\u062f\u0627 \u0634\u062f`);",
  "",
  "    if (autoSave && scannerState.results.length) {",
  "      await applyCleanIpsToPanel(scannerState.results.slice(0, 8), true);",
  "    }",
  "    if (onUpdate) onUpdate();",
  "    if (state.page === \"scanner\") render();",
  "    return scannerState.results;",
  "  }",
  "",
  "  async function applyCleanIpsToPanel(ipList, markDone = true) {",
  "    const cfg = (state.cache.scanner && state.cache.scanner.scanner) || (state.settings && state.settings.scanner) || {};",
  "    const limit = Number(cfg.maxCleanIps) || 5;",
  "    const top = ipList.slice(0, Math.max(limit, 5));",
  "    const saved = await api(\"/api/scanner\", {",
  "      method: \"POST\",",
  "      body: JSON.stringify({",
  "        cleanIps: top,",
  "        applyToHosts: true,",
  "        autoApply: true,",
  "        markOnboardingDone: markDone,",
  "        lastScanAt: Math.floor(Date.now() / 1000)",
  "      })",
  "    });",
  "    state.settings.scanner = saved.scanner;",
  "    if (markDone) state.settings.onboardingDone = true;",
  "    if (state.cache.scanner) state.cache.scanner.scanner = saved.scanner;",
  "    toast(L(`Injected ${top.length} Clean IPs into configs!`, `${top.length} \u0622\u06cc\u200c\u067e\u06cc \u062a\u0645\u06cc\u0632 \u0628\u0647 \u06a9\u0627\u0646\u0641\u06cc\u06af\u200c\u0647\u0627 \u0627\u0636\u0627\u0641\u0647 \u0634\u062f!`));",
  "    return saved;",
  "  }",
  "",
  "  function openQuickAddCleanIpDialog() {",
  "    const existing = ((state.settings && state.settings.scanner && state.settings.scanner.cleanIps) || []).map((x) => x.ip).join(\"\\n\");",
  "    const body = `<div class=\"stack\">",
  "      <div class=\"alert\">${icon(\"radar\")}<span>${L(",
  "        \"Paste one or more Clean IPs (or raw CloudflareSpeedTest results) OR pick a Clean Domain below to inject straight into all configs.\",",
  "        \"\u06cc\u06a9 \u06cc\u0627 \u0686\u0646\u062f \u0622\u06cc\u200c\u067e\u06cc \u062a\u0645\u06cc\u0632 (\u06cc\u0627 \u06a9\u0644 \u062e\u0631\u0648\u062c\u06cc CloudflareSpeedTest) \u0631\u0627 \u0627\u06cc\u0646\u062c\u0627 Paste \u06a9\u0646\u06cc\u062f \u06cc\u0627 \u0627\u0632 \u062f\u06a9\u0645\u0647\u200c\u0647\u0627\u06cc \u0622\u0645\u0627\u062f\u0647 \u067e\u0627\u06cc\u06cc\u0646 \u0628\u0632\u0646\u06cc\u062f \u062a\u0627 \u0645\u0633\u062a\u0642\u06cc\u0645 \u0648\u0627\u0631\u062f \u06a9\u0627\u0646\u0641\u06cc\u06af\u200c\u0647\u0627 \u0634\u0648\u062f.\"",
  "      )}</span></div>",
  "      <div class=\"field\">",
  "        <label class=\"label\">${L(\"Clean IPs / Domains\", \"\u0622\u06cc\u200c\u067e\u06cc\u200c\u0647\u0627\u06cc \u062a\u0645\u06cc\u0632 \u06cc\u0627 \u062f\u0627\u0645\u0646\u0647 \u062a\u0645\u06cc\u0632\")}</label>",
  "        <textarea class=\"textarea mono\" id=\"quickCleanIpInput\" style=\"min-height:110px\" placeholder=\"172.65.153.108&#10;172.64.43.182&#10;162.159.26.110\">${esc(existing)}</textarea>",
  "      </div>",
  "      <div class=\"field\">",
  "        <label class=\"label\">${L(\"Quick Clean Domains (Click to add)\", \"\u062f\u0627\u0645\u0646\u0647\u200c\u0647\u0627\u06cc \u062a\u0645\u06cc\u0632 \u0622\u0645\u0627\u062f\u0647 (\u06a9\u0644\u06cc\u06a9 \u06a9\u0646\u06cc\u062f)\")}</label>",
  "        <div class=\"row\" style=\"gap:6px;flex-wrap:wrap\">",
  "          ${CLEAN_DOMAINS.map((dm) => `<button type=\"button\" class=\"btn btn-sm\" data-pick-domain=\"${esc(dm)}\">+ ${esc(dm)}</button>`).join(\"\")}",
  "        </div>",
  "      </div>",
  "    </div>`;",
  "    const d = dialog({",
  "      title: `${icon(\"radar\", 16)} ${L(\"Add Clean IP to Configs\", \"\u0627\u0641\u0632\u0648\u062f\u0646 \u0622\u06cc\u200c\u067e\u06cc \u062a\u0645\u06cc\u0632 \u0628\u0647 \u06a9\u0627\u0646\u0641\u06cc\u06af\")}`,",
  "      body,",
  "      footer: `<button class=\"btn\" data-close>${L(\"Cancel\", \"\u0627\u0646\u0635\u0631\u0627\u0641\")}</button>",
  "        <button class=\"btn btn-primary\" id=\"btnConfirmQuickCleanIp\">${icon(\"check\", 14)} ${L(\"Add to Configs\", \"\u0627\u0641\u0632\u0648\u062f\u0646 \u0628\u0647 \u06a9\u0627\u0646\u0641\u06cc\u06af\")}</button>`",
  "    });",
  "    d.root.querySelectorAll(\"[data-pick-domain]\").forEach((btn) => {",
  "      btn.addEventListener(\"click\", () => {",
  "        const ta = d.root.querySelector(\"#quickCleanIpInput\");",
  "        const dm = btn.getAttribute(\"data-pick-domain\");",
  "        ta.value = (ta.value.trim() ? ta.value.trim() + \"\\n\" : \"\") + dm;",
  "      });",
  "    });",
  "    d.root.querySelector(\"#btnConfirmQuickCleanIp\").addEventListener(\"click\", async () => {",
  "      const raw = d.root.querySelector(\"#quickCleanIpInput\").value;",
  "      const list = extractIpsFromText(raw);",
  "      if (!list.length) return toast(L(\"Enter at least one valid IP or domain\", \"\u062d\u062f\u0627\u0642\u0644 \u06cc\u06a9 \u0622\u06cc\u200c\u067e\u06cc \u06cc\u0627 \u062f\u0627\u0645\u0646\u0647 \u0645\u0639\u062a\u0628\u0631 \u0648\u0627\u0631\u062f \u06a9\u0646\u06cc\u062f\"), \"error\");",
  "      try {",
  "        await applyCleanIpsToPanel(list, true);",
  "        d.close();",
  "        render();",
  "      } catch (e) {",
  "        toast(e.message, \"error\");",
  "      }",
  "    });",
  "  }",
  "",
  "  async function openOnboardingWizard() {",
  "    const body = `<div class=\"stack\" style=\"gap:14px\">",
  "      <div class=\"card card-pad\" style=\"background:linear-gradient(135deg,rgba(245,158,11,.12),rgba(56,189,248,.09));border-color:rgba(245,158,11,.4)\">",
  "        <div class=\"row\" style=\"gap:12px\">",
  "          <span style=\"width:40px;height:40px;flex-shrink:0\">${LOGO}</span>",
  "          <div>",
  "            <div style=\"font-weight:750;font-size:15.5px\">${L(\"First-Time Setup \u2014 Clean IP Scanner\", \"\u0634\u0631\u0648\u0639 \u0627\u0648\u0644\u06cc\u0647 \u2014 \u0627\u0633\u06a9\u0646\u0631 \u0622\u06cc\u200c\u067e\u06cc \u062a\u0645\u06cc\u0632 \u06a9\u0644\u0648\u062f\u0641\u0644\u0631\")}</div>",
  "            <div class=\"tiny muted\" style=\"margin-top:2px\">${L(\"Scan and add at least one Clean IP so your configs connect at full speed. This screen only appears once for new setups.\", \"\u0628\u0631\u0627\u06cc \u0627\u062a\u0635\u0627\u0644 \u067e\u0631\u0633\u0631\u0639\u062a\u060c \u0647\u0645\u06cc\u0646 \u0627\u0648\u0644 \u0622\u06cc\u200c\u067e\u06cc \u062a\u0645\u06cc\u0632 \u0627\u0633\u06a9\u0646 \u0648 \u0628\u0647 \u06a9\u0627\u0646\u0641\u06cc\u06af \u0627\u0636\u0627\u0641\u0647 \u06a9\u0646\u06cc\u062f. \u0627\u06cc\u0646 \u0635\u0641\u062d\u0647 \u0641\u0642\u0637 \u0628\u0631\u0627\u06cc \u0634\u0631\u0648\u0639 \u0627\u0648\u0644\u06cc\u0647 \u0646\u0645\u0627\u06cc\u0634 \u062f\u0627\u062f\u0647 \u0645\u06cc\u200c\u0634\u0648\u062f.\")}</div>",
  "          </div>",
  "        </div>",
  "      </div>",
  "",
  "      <div class=\"card card-pad stack\" style=\"gap:12px\">",
  "        <div class=\"row between\">",
  "          <strong>${icon(\"radar\", 14)} ${L(\"Live Clean IP Scanner\", \"\u0627\u0633\u06a9\u0646\u0631 \u0632\u0646\u062f\u0647 \u0622\u06cc\u200c\u067e\u06cc \u062a\u0645\u06cc\u0632\")}</strong>",
  "          <span class=\"chip blue\" id=\"wizScanStatus\">${L(\"Ready to scan\", \"\u0622\u0645\u0627\u062f\u0647 \u0627\u0633\u06a9\u0646\")}</span>",
  "        </div>",
  "        <div class=\"progress\" style=\"height:8px\"><span id=\"wizProg\" style=\"width:0%\"></span></div>",
  "        <div class=\"row\" style=\"gap:8px;flex-wrap:wrap\">",
  "          <button class=\"btn btn-primary\" id=\"wizStartScan\">${icon(\"radar\", 14)} ${L(\"Scan Clean IPs Now\", \"\u0634\u0631\u0648\u0639 \u0627\u0633\u06a9\u0646 \u0622\u06cc\u200c\u067e\u06cc \u062a\u0645\u06cc\u0632\")}</button>",
  "          <button class=\"btn\" id=\"wizFetchOnline\">${icon(\"globe\", 14)} ${L(\"Fetch Ready Clean IPs\", \"\u062f\u0631\u06cc\u0627\u0641\u062a \u0622\u0646\u0644\u0627\u06cc\u0646 \u0622\u06cc\u200c\u067e\u06cc \u062a\u0645\u06cc\u0632\")}</button>",
  "          <button class=\"btn\" id=\"wizApplyClean\" disabled>${icon(\"check\", 14)} ${L(\"Add to Config & Enter\", \"\u0627\u0641\u0632\u0648\u062f\u0646 \u0628\u0647 \u06a9\u0627\u0646\u0641\u06cc\u06af \u0648 \u0648\u0631\u0648\u062f\")}</button>",
  "        </div>",
  "        <div id=\"wizIpList\" class=\"row\" style=\"gap:6px;flex-wrap:wrap\"></div>",
  "      </div>",
  "",
  "      <div class=\"card card-pad stack\" style=\"gap:10px\">",
  "        <div class=\"field\">",
  "          <label class=\"label tiny muted\">${L(\"Or paste your own Clean IPs / pick a Clean Domain:\", \"\u06cc\u0627 \u0622\u06cc\u200c\u067e\u06cc \u062a\u0645\u06cc\u0632 \u062e\u0648\u062f\u062a\u0627\u0646 \u0631\u0627 Paste \u06a9\u0646\u06cc\u062f / \u062f\u0627\u0645\u0646\u0647 \u062a\u0645\u06cc\u0632 \u0627\u0646\u062a\u062e\u0627\u0628 \u06a9\u0646\u06cc\u062f:\")}</label>",
  "          <div class=\"row\" style=\"gap:8px\">",
  "            <input class=\"input mono\" id=\"wizManualIp\" placeholder=\"172.65.153.108, 172.64.43.182\">",
  "            <button class=\"btn btn-primary\" id=\"wizAddManual\">${icon(\"plus\", 13)} ${L(\"Add & Enter\", \"\u0627\u0641\u0632\u0648\u062f\u0646 \u0648 \u0648\u0631\u0648\u062f\")}</button>",
  "          </div>",
  "        </div>",
  "        <div class=\"row\" style=\"gap:6px;flex-wrap:wrap\">",
  "          ${CLEAN_DOMAINS.slice(0, 5).map((dm) => `<button type=\"button\" class=\"btn btn-sm\" data-wiz-dom=\"${esc(dm)}\">+ ${esc(dm)}</button>`).join(\"\")}",
  "        </div>",
  "      </div>",
  "    </div>`;",
  "",
  "    const d = dialog({",
  "      title: `${icon(\"radar\", 16)} ${L(\"Clean IP Scanner \u2014 First Start\", \"\u0627\u0633\u06a9\u0646\u0631 \u0622\u06cc\u200c\u067e\u06cc \u062a\u0645\u06cc\u0632 \u2014 \u0634\u0631\u0648\u0639 \u0627\u0648\u0644\u06cc\u0647\")}`,",
  "      body,",
  "      wide: true,",
  "      footer: `<button class=\"btn btn-ghost\" id=\"wizSkip\">${L(\"Skip & Enter Panel\", \"\u0631\u062f \u0634\u062f\u0646 \u0648 \u0648\u0631\u0648\u062f \u0628\u0647 \u067e\u0646\u0644\")}</button>",
  "        <div class=\"spacer\"></div>",
  "        <button class=\"btn btn-primary\" id=\"wizDoneBtn\" disabled>${icon(\"check\", 14)} ${L(\"Enter Dashboard\", \"\u0648\u0631\u0648\u062f \u0628\u0647 \u062f\u0627\u0634\u0628\u0648\u0631\u062f\")}</button>`",
  "    });",
  "",
  "    const updateWiz = () => {",
  "      const pEl = d.root.querySelector(\"#wizProg\");",
  "      const sEl = d.root.querySelector(\"#wizScanStatus\");",
  "      const listEl = d.root.querySelector(\"#wizIpList\");",
  "      const applyBtn = d.root.querySelector(\"#wizApplyClean\");",
  "      const doneBtn = d.root.querySelector(\"#wizDoneBtn\");",
  "      const pctV = scannerState.total ? Math.round((scannerState.progress / scannerState.total) * 100) : (scannerState.results.length ? 100 : 0);",
  "      if (pEl) pEl.style.width = `${pctV}%`;",
  "      if (sEl) sEl.textContent = scannerState.total ? `${scannerState.statusText} (${scannerState.progress}/${scannerState.total})` : scannerState.statusText;",
  "      if (listEl) {",
  "        listEl.innerHTML = scannerState.results.slice(0, 8).map((r) =>",
  "          `<span class=\"chip green mono\">${esc(r.ip)}${r.latency ? ` \u00b7 ${r.latency}ms` : \"\"}</span>`",
  "        ).join(\"\");",
  "      }",
  "      if (applyBtn) applyBtn.disabled = !scannerState.results.length;",
  "      if (doneBtn) doneBtn.disabled = !scannerState.results.length;",
  "    };",
  "",
  "    d.root.querySelector(\"#wizStartScan\").addEventListener(\"click\", async () => {",
  "      await runIpScanner({ count: 32, maxLatency: 650, concurrency: 8, autoSave: true, mode: \"hybrid\", onUpdate: updateWiz });",
  "      updateWiz();",
  "    });",
  "    d.root.querySelector(\"#wizFetchOnline\").addEventListener(\"click\", async () => {",
  "      scannerState.statusText = L(\"Fetching verified Clean IPs...\", \"\u062f\u0631 \u062d\u0627\u0644 \u062f\u0631\u06cc\u0627\u0641\u062a \u0622\u06cc\u200c\u067e\u06cc \u062a\u0645\u06cc\u0632...\");",
  "      updateWiz();",
  "      try {",
  "        const resp = await api(\"/api/scanner/fetch-online\");",
  "        scannerState.results = resp.results || [];",
  "        scannerState.total = scannerState.results.length;",
  "        scannerState.progress = scannerState.results.length;",
  "        scannerState.statusText = L(`Loaded ${scannerState.results.length} Clean IPs`, `${scannerState.results.length} \u0622\u06cc\u200c\u067e\u06cc \u062a\u0645\u06cc\u0632 \u062f\u0631\u06cc\u0627\u0641\u062a \u0634\u062f`);",
  "        if (scannerState.results.length) await applyCleanIpsToPanel(scannerState.results.slice(0, 6), true);",
  "        updateWiz();",
  "      } catch (e) {",
  "        toast(e.message, \"error\");",
  "      }",
  "    });",
  "    d.root.querySelector(\"#wizApplyClean\").addEventListener(\"click\", async () => {",
  "      if (!scannerState.results.length) return;",
  "      await applyCleanIpsToPanel(scannerState.results.slice(0, 6), true);",
  "      d.close();",
  "      render();",
  "    });",
  "    d.root.querySelector(\"#wizAddManual\").addEventListener(\"click\", async () => {",
  "      const list = extractIpsFromText(d.root.querySelector(\"#wizManualIp\").value);",
  "      if (!list.length) return toast(L(\"Enter valid IP or domain\", \"\u0622\u06cc\u200c\u067e\u06cc \u06cc\u0627 \u062f\u0627\u0645\u0646\u0647 \u0645\u0639\u062a\u0628\u0631 \u0648\u0627\u0631\u062f \u06a9\u0646\u06cc\u062f\"), \"error\");",
  "      await applyCleanIpsToPanel(list, true);",
  "      d.close();",
  "      render();",
  "    });",
  "    d.root.querySelectorAll(\"[data-wiz-dom]\").forEach((btn) => {",
  "      btn.addEventListener(\"click\", () => {",
  "        const inp = d.root.querySelector(\"#wizManualIp\");",
  "        const dm = btn.getAttribute(\"data-wiz-dom\");",
  "        inp.value = inp.value.trim() ? `${inp.value.trim()}, ${dm}` : dm;",
  "      });",
  "    });",
  "    d.root.querySelector(\"#wizSkip\").addEventListener(\"click\", async () => {",
  "      try { await api(\"/api/settings\", { method: \"PATCH\", body: JSON.stringify({ onboardingDone: true }) }); state.settings.onboardingDone = true; } catch {}",
  "      d.close();",
  "      render();",
  "    });",
  "    d.root.querySelector(\"#wizDoneBtn\").addEventListener(\"click\", async () => {",
  "      try { await api(\"/api/settings\", { method: \"PATCH\", body: JSON.stringify({ onboardingDone: true }) }); state.settings.onboardingDone = true; } catch {}",
  "      d.close();",
  "      render();",
  "    });",
  "  }",
  "",
  "  function renderScannerLive() {",
  "    const bar = document.getElementById(\"scanProgressFill\");",
  "    const lbl = document.getElementById(\"scanStatusLabel\");",
  "    const tbody = document.getElementById(\"scanLiveBody\");",
  "    const pctVal = scannerState.total ? Math.round((scannerState.progress / scannerState.total) * 100) : 0;",
  "    if (bar) bar.style.width = `${pctVal}%`;",
  "    if (lbl) lbl.textContent = `${scannerState.statusText} (${scannerState.progress}/${scannerState.total})`;",
  "    if (tbody) {",
  "      tbody.innerHTML = scannerState.results.slice(0, 20).map((r, idx) => `<tr>",
  "        <td><span class=\"chip ${idx === 0 ? \"green\" : \"blue\"}\">#${idx + 1}</span></td>",
  "        <td><span class=\"mono\" style=\"font-weight:600\">${esc(r.ip)}</span></td>",
  "        <td><span class=\"badge ${r.latency < 150 ? \"badge-active\" : \"badge-on_hold\"}\">${r.latency} ms</span></td>",
  "        <td><span class=\"chip tiny\">${esc(r.colo || \"CF\")}</span></td>",
  "        <td><div class=\"actions\">",
  "          <button class=\"btn btn-sm\" data-act=\"copy-ip\" data-ip=\"${esc(r.ip)}\">${icon(\"copy\", 13)}</button>",
  "          <button class=\"btn btn-sm btn-primary\" data-act=\"add-single-clean-ip\" data-ip=\"${esc(r.ip)}\" data-lat=\"${r.latency}\">${icon(\"plus\", 13)} ${L(\"Add to Config\", \"\u0627\u0641\u0632\u0648\u062f\u0646 \u0628\u0647 \u06a9\u0627\u0646\u0641\u06cc\u06af\")}</button>",
  "        </div></td>",
  "      </tr>`).join(\"\") || `<tr><td colspan=\"5\"><div class=\"empty\" style=\"padding:24px\">${L(\"Scanning...\", \"\u062f\u0631 \u062d\u0627\u0644 \u062c\u0633\u062a\u062c\u0648\u06cc \u0622\u06cc\u200c\u067e\u06cc \u062a\u0645\u06cc\u0632...\")}</div></td></tr>`;",
  "    }",
  "  }",
  "",
  "  async function loadScanner() {",
  "    const data = await api(\"/api/scanner\");",
  "    state.cache.scanner = data;",
  "    return data;",
  "  }",
  "",
  "  function scannerPage(data) {",
  "    const sc = data.scanner || { enabled: true, autoScanMinutes: 30, maxCleanIps: 5, autoApply: true, cleanIps: [], lastScanAt: 0 };",
  "    const activeList = scannerState.results.length ? scannerState.results : (sc.cleanIps || []);",
  "    const pctVal = scannerState.total ? Math.round((scannerState.progress / scannerState.total) * 100) : (activeList.length ? 100 : 0);",
  "    return `<div class=\"stack\">",
  "      <div class=\"three-col\">",
  "        ${statCard({",
  "          label: L(\"Injected Clean IPs\", \"\u0622\u06cc\u200c\u067e\u06cc\u200c\u0647\u0627\u06cc \u062a\u0645\u06cc\u0632 \u0641\u0639\u0627\u0644 \u062f\u0631 \u06a9\u0627\u0646\u0641\u06cc\u06af\"),",
  "          iconName: \"radar\",",
  "          value: (sc.cleanIps || []).length,",
  "          foot: `<span class=\"chip green\">${sc.autoApply !== false ? L(\"Active in /sub\", \"\u0641\u0639\u0627\u0644 \u062f\u0631 \u0627\u0634\u062a\u0631\u0627\u06a9\") : L(\"Paused\", \"\u0645\u062a\u0648\u0642\u0641\")}</span>`",
  "        })}",
  "        ${statCard({",
  "          label: L(\"Fastest Clean IP\", \"\u0633\u0631\u06cc\u0639\u200c\u062a\u0631\u06cc\u0646 \u0622\u06cc\u200c\u067e\u06cc \u0641\u0639\u0644\u06cc\"),",
  "          iconName: \"zap\",",
  "          value: activeList.length && activeList[0].latency ? `${activeList[0].latency} ms` : (activeList.length ? \"Active\" : \"\u2014\"),",
  "          foot: `<span class=\"mono tiny muted\">${activeList.length ? esc(activeList[0].ip) : L(\"Run scan below\", \"\u0627\u0633\u06a9\u0646 \u0631\u0627 \u0627\u062c\u0631\u0627 \u06a9\u0646\u06cc\u062f\")}</span>`",
  "        })}",
  "        ${statCard({",
  "          label: L(\"Last Scan\", \"\u0622\u062e\u0631\u06cc\u0646 \u0627\u0633\u06a9\u0646\"),",
  "          iconName: \"clock\",",
  "          value: sc.lastScanAt ? timeAgo(sc.lastScanAt) : L(\"Never\", \"\u0647\u0631\u06af\u0632\"),",
  "          foot: `<span class=\"tiny muted\">${L(\"Max in Sub:\", \"\u0633\u0642\u0641 \u062f\u0631 \u0633\u0627\u0628:\")} ${Number(sc.maxCleanIps) || 5}</span>`",
  "        })}",
  "      </div>",
  "",
  "      <div class=\"two-col\">",
  "        <div class=\"card\">",
  "          <div class=\"card-head\">",
  "            <h3>${L(\"Dual-Engine Clean IP Scanner\", \"\u0627\u0633\u06a9\u0646\u0631 \u062f\u0648\u06af\u0627\u0646\u0647 \u0622\u06cc\u200c\u067e\u06cc \u062a\u0645\u06cc\u0632 \u06a9\u0644\u0648\u062f\u0641\u0644\u0631\")}</h3>",
  "            <span class=\"chip blue\" id=\"scanStatusLabel\">${scannerState.running ? `${scannerState.progress}/${scannerState.total}` : L(\"Ready\", \"\u0622\u0645\u0627\u062f\u0647\")}</span>",
  "          </div>",
  "          <div class=\"card-body stack\">",
  "            <div class=\"form-row\">",
  "              <div class=\"field\">",
  "                <label class=\"label\">${L(\"Scan Mode\", \"\u062d\u0627\u0644\u062a \u0627\u0633\u06a9\u0646\")}</label>",
  "                <select class=\"select\" id=\"scMode\">",
  "                  <option value=\"hybrid\">${L(\"Smart Hybrid (ISP Direct + Edge TCP-443)\", \"\u0647\u0648\u0634\u0645\u0646\u062f \u062a\u0631\u06a9\u06cc\u0628\u06cc (\u0627\u06cc\u0646\u062a\u0631\u0646\u062a \u0634\u0645\u0627 + \u062a\u0627\u06cc\u06cc\u062f \u0644\u0628\u0647)\")}</option>",
  "                  <option value=\"server\">${L(\"Edge TCP-443 Probe (Fast Server Check)\", \"\u062a\u0633\u062a \u0645\u0633\u062a\u0642\u06cc\u0645 \u067e\u0648\u0631\u062a \u06f4\u06f4\u06f3 \u0627\u0632 \u0644\u0628\u0647 \u06a9\u0644\u0648\u062f\u0641\u0644\u0631\")}</option>",
  "                </select>",
  "              </div>",
  "              <div class=\"field\">",
  "                <label class=\"label\">${L(\"IPs to Scan\", \"\u062a\u0639\u062f\u0627\u062f \u0622\u06cc\u200c\u067e\u06cc \u062a\u0633\u062a\")}</label>",
  "                <input class=\"input\" id=\"scCount\" value=\"36\" inputmode=\"numeric\">",
  "              </div>",
  "            </div>",
  "            <div class=\"field\">",
  "              <label class=\"label\">${L(\"Paste Clean IPs, CIDR Ranges, or Full CloudflareST Output\", \"\u0622\u06cc\u200c\u067e\u06cc \u062a\u0645\u06cc\u0632\u060c \u0631\u0646\u062c CIDR \u06cc\u0627 \u062e\u0631\u0648\u062c\u06cc \u06a9\u0627\u0645\u0644 CloudflareSpeedTest\")}</label>",
  "              <textarea class=\"textarea mono\" id=\"scCustomIps\" style=\"min-height:92px\" placeholder=\"172.65.153.108&#10;172.64.43.182&#10;162.159.26.0/24\">${esc((sc.cleanIps || []).map((x) => x.ip).join(\"\\n\"))}</textarea>",
  "            </div>",
  "            <div class=\"progress\" style=\"height:8px\"><span id=\"scanProgressFill\" style=\"width:${pctVal}%\"></span></div>",
  "            <div class=\"row\" style=\"gap:8px;flex-wrap:wrap\">",
  "              ${scannerState.running",
  "                ? `<button class=\"btn btn-danger\" data-act=\"stop-scan\">${icon(\"x\", 14)} ${L(\"Stop\", \"\u062a\u0648\u0642\u0641\")}</button>`",
  "                : `<button class=\"btn btn-primary\" data-act=\"start-scan\">${icon(\"radar\", 14)} ${L(\"Scan & Auto-Add to Config\", \"\u0627\u0633\u06a9\u0646 \u0648 \u0627\u0641\u0632\u0648\u062f\u0646 \u062e\u0648\u062f\u06a9\u0627\u0631 \u0628\u0647 \u06a9\u0627\u0646\u0641\u06cc\u06af\")}</button>`}",
  "              <button class=\"btn\" data-act=\"import-clean-ips\">${icon(\"plus\", 14)} ${L(\"Add Pasted IPs to Config\", \"\u0627\u0641\u0632\u0648\u062f\u0646 \u0644\u06cc\u0633\u062a \u0628\u0627\u0644\u0627 \u0628\u0647 \u06a9\u0627\u0646\u0641\u06cc\u06af\")}</button>",
  "              <button class=\"btn\" data-act=\"fetch-online-clean-ips\">${icon(\"globe\", 14)} ${L(\"Fetch Online Clean IPs\", \"\u062f\u0631\u06cc\u0627\u0641\u062a \u0622\u0646\u0644\u0627\u06cc\u0646 \u0622\u06cc\u200c\u067e\u06cc \u062a\u0645\u06cc\u0632\")}</button>",
  "            </div>",
  "          </div>",
  "        </div>",
  "",
  "        <div class=\"card\">",
  "          <div class=\"card-head\"><h3>${L(\"Subscription Injection & Clean Domains\", \"\u062a\u0646\u0638\u06cc\u0645\u0627\u062a \u062a\u0632\u0631\u06cc\u0642 \u0648 \u062f\u0627\u0645\u0646\u0647\u200c\u0647\u0627\u06cc \u062a\u0645\u06cc\u0632\")}</h3></div>",
  "          <div class=\"card-body stack\">",
  "            <div class=\"form-row\">",
  "              <div class=\"field\">",
  "                <label class=\"label\">${L(\"Max Clean IPs per Sub\", \"\u062a\u0639\u062f\u0627\u062f \u06a9\u0627\u0646\u0641\u06cc\u06af \u062a\u0645\u06cc\u0632 \u062f\u0631 \u0633\u0627\u0628\")}</label>",
  "                <input class=\"input\" id=\"scMaxClean\" value=\"${Number(sc.maxCleanIps) || 5}\" inputmode=\"numeric\">",
  "              </div>",
  "              <div class=\"field\">",
  "                <label class=\"label\">${L(\"Max Latency (ms)\", \"\u062d\u062f\u0627\u06a9\u062b\u0631 \u067e\u06cc\u0646\u06af \u0645\u062c\u0627\u0632\")}</label>",
  "                <input class=\"input\" id=\"scMaxMs\" value=\"650\" inputmode=\"numeric\">",
  "              </div>",
  "            </div>",
  "            <div class=\"row between\" style=\"padding:10px 12px;border:1px solid var(--border);border-radius:9px;background:var(--elevated)\">",
  "              <div>",
  "                <div style=\"font-weight:600;font-size:13px\">${L(\"Auto-Inject Clean IPs into All User Configs\", \"\u062a\u0632\u0631\u06cc\u0642 \u062e\u0648\u062f\u06a9\u0627\u0631 \u0622\u06cc\u200c\u067e\u06cc \u062a\u0645\u06cc\u0632 \u0628\u0647 \u06a9\u0627\u0646\u0641\u06cc\u06af \u0647\u0645\u0647 \u06a9\u0627\u0631\u0628\u0631\u0627\u0646\")}</div>",
  "                <div class=\"tiny muted\">${L(\"Publishes Clean #1..#N alongside chosen Proxy locations.\", \"\u06a9\u0627\u0646\u0641\u06cc\u06af\u200c\u0647\u0627\u06cc Clean #1 \u062a\u0627 #N \u0631\u0627 \u062f\u0631 \u0644\u06cc\u0646\u06a9 \u0627\u0634\u062a\u0631\u0627\u06a9 \u0642\u0631\u0627\u0631 \u0645\u06cc\u200c\u062f\u0647\u062f.\")}</div>",
  "              </div>",
  "              <span class=\"switch ${sc.autoApply !== false ? \"on\" : \"\"}\" id=\"scAutoApply\" data-act=\"toggle-switch\"></span>",
  "            </div>",
  "            <div class=\"field\">",
  "              <label class=\"label tiny muted\">${L(\"1-Click Clean Cloudflare Domains (No Scan Needed):\", \"\u062f\u0627\u0645\u0646\u0647\u200c\u0647\u0627\u06cc \u062a\u0645\u06cc\u0632 \u06a9\u0644\u0648\u062f\u0641\u0644\u0631 (\u0627\u0641\u0632\u0648\u062f\u0646 \u0641\u0648\u0631\u06cc \u0628\u0627 \u06cc\u06a9 \u06a9\u0644\u06cc\u06a9):\")}</label>",
  "              <div class=\"row\" style=\"gap:6px;flex-wrap:wrap\">",
  "                ${CLEAN_DOMAINS.map((dm) => `<button class=\"btn btn-sm\" data-act=\"add-single-clean-ip\" data-ip=\"${esc(dm)}\" data-lat=\"55\">+ ${esc(dm)}</button>`).join(\"\")}",
  "              </div>",
  "            </div>",
  "            <div class=\"save-bar\">",
  "              <button class=\"btn btn-primary\" data-act=\"save-scanner-cfg\">${icon(\"check\", 14)} ${L(\"Save Settings\", \"\u0630\u062e\u06cc\u0631\u0647 \u062a\u0646\u0638\u06cc\u0645\u0627\u062a\")}</button>",
  "            </div>",
  "          </div>",
  "        </div>",
  "      </div>",
  "",
  "      <div class=\"card\">",
  "        <div class=\"card-head\">",
  "          <h3>${L(\"Clean IPs Ready for Configs\", \"\u0644\u06cc\u0633\u062a \u0622\u06cc\u200c\u067e\u06cc\u200c\u0647\u0627\u06cc \u062a\u0645\u06cc\u0632 \u0622\u0645\u0627\u062f\u0647 \u0627\u062a\u0635\u0627\u0644\")}</h3>",
  "          <div class=\"row\" style=\"gap:8px\">",
  "            ${activeList.length ? `<button class=\"btn btn-sm btn-primary\" data-act=\"apply-all-scanned\">${icon(\"check\", 13)} ${L(\"Add Top 5 to Configs\", \"\u0627\u0641\u0632\u0648\u062f\u0646 \u06f5 \u0628\u0631\u062a\u0631 \u0628\u0647 \u06a9\u0627\u0646\u0641\u06cc\u06af\")}</button>` : \"\"}",
  "          </div>",
  "        </div>",
  "        <div class=\"table-wrap\">",
  "          <table class=\"table\">",
  "            <thead><tr>",
  "              <th>#</th>",
  "              <th>${L(\"Clean IP / Domain\", \"\u0622\u06cc\u200c\u067e\u06cc \u06cc\u0627 \u062f\u0627\u0645\u0646\u0647 \u062a\u0645\u06cc\u0632\")}</th>",
  "              <th>${L(\"Latency\", \"\u067e\u06cc\u0646\u06af\")}</th>",
  "              <th>${L(\"Source\", \"\u0645\u0646\u0628\u0639\")}</th>",
  "              <th style=\"text-align:end\">${L(\"Actions\", \"\u0639\u0645\u0644\u06cc\u0627\u062a\")}</th>",
  "            </tr></thead>",
  "            <tbody id=\"scanLiveBody\">",
  "              ${activeList.map((r, idx) => `<tr>",
  "                <td><span class=\"chip ${idx === 0 ? \"green\" : \"blue\"}\">#${idx + 1}</span></td>",
  "                <td><span class=\"mono\" style=\"font-weight:600\">${esc(r.ip)}</span></td>",
  "                <td><span class=\"badge ${r.latency && r.latency < 150 ? \"badge-active\" : \"badge-on_hold\"}\">${r.latency ? r.latency + \" ms\" : \"Active\"}</span></td>",
  "                <td><span class=\"chip tiny\">${esc(r.colo || \"CF\")}</span></td>",
  "                <td><div class=\"actions\">",
  "                  <button class=\"btn btn-sm\" data-act=\"copy-ip\" data-ip=\"${esc(r.ip)}\" title=\"Copy\">${icon(\"copy\", 13)}</button>",
  "                  <button class=\"btn btn-sm btn-primary\" data-act=\"add-single-clean-ip\" data-ip=\"${esc(r.ip)}\" data-lat=\"${r.latency || 50}\">${icon(\"plus\", 13)} ${L(\"Add to Config\", \"\u0627\u0641\u0632\u0648\u062f\u0646 \u0628\u0647 \u06a9\u0627\u0646\u0641\u06cc\u06af\")}</button>",
  "                </div></td>",
  "              </tr>`).join(\"\") || `<tr><td colspan=\"5\"><div class=\"empty\">${icon(\"radar\", 32)}<strong>${L(\"No clean IPs added yet\", \"\u0647\u0646\u0648\u0632 \u0622\u06cc\u200c\u067e\u06cc \u062a\u0645\u06cc\u0632\u06cc \u0627\u0636\u0627\u0641\u0647 \u0646\u0634\u062f\u0647\")}</strong><span>${L(\"Click Scan & Auto-Add or pick a Clean Domain above.\", \"\u0631\u0648\u06cc \u0627\u0633\u06a9\u0646 \u062e\u0648\u062f\u06a9\u0627\u0631 \u0628\u0632\u0646\u06cc\u062f \u06cc\u0627 \u06cc\u06a9\u06cc \u0627\u0632 \u062f\u0627\u0645\u0646\u0647\u200c\u0647\u0627\u06cc \u062a\u0645\u06cc\u0632 \u0628\u0627\u0644\u0627 \u0631\u0627 \u0627\u0636\u0627\u0641\u0647 \u06a9\u0646\u06cc\u062f.\")}</span></div></td></tr>`}",
  "            </tbody>",
  "          </table>",
  "        </div>",
  "      </div>",
  "    </div>`;",
  "  }",
  "",
  "  const proxyUiState = {",
  "    showAdd: false,",
  "    showBulk: false,",
  "    testedCandidate: null,",
  "    testingCandidate: false,",
  "    testHtml: \"\",",
  "    bulkResults: [],",
  "    bulkRunning: false,",
  "    expandedIds: new Set(),",
  "  };",
  "",
  "  const SUGGEST_CATALOG = [",
  "    {",
  "      id: \"free-proxy\",",
  "      titleEn: \"Free Proxy List (HTTP / SOCKS5)\",",
  "      titleFa: \"\u0633\u0627\u06cc\u062a\u200c\u0647\u0627\u06cc \u067e\u0631\u0648\u06a9\u0633\u06cc \u0631\u0627\u06cc\u06af\u0627\u0646 (HTTP / SOCKS5)\",",
  "      badge: \"8 Sources\",",
  "      items: [",
  "        { name: \"Free-Proxy-List.net\", url: \"https://free-proxy-list.net/\", desc: \"Updated every 10 min \u00b7 HTTP/HTTPS proxies\" },",
  "        { name: \"ProxyScrape Free Proxy List\", url: \"https://proxyscrape.com/free-proxy-list\", desc: \"Filter by country, timeout & SOCKS5/HTTP\" },",
  "        { name: \"iplocate / free-proxy-list (GitHub)\", url: \"https://github.com/iplocate/free-proxy-list/blob/main/all-proxies.txt\", desc: \"Raw text list ready for Bulk Proxy Checker\" },",
  "        { name: \"GeoNode Free Proxy List\", url: \"https://geonode.com/free-proxy-list\", desc: \"High-uptime SOCKS5 & HTTP by country\" },",
  "        { name: \"FreeProxy.World\", url: \"https://www.freeproxy.world/\", desc: \"Country + speed + anonymity filter\" },",
  "        { name: \"Hide.mn Proxy List\", url: \"https://hide.mn/en/proxy-list/\", desc: \"Clean European & US proxy relays\" },",
  "        { name: \"Spys.one\", url: \"https://spys.one/en/\", desc: \"Detailed latency & ASN proxy directory\" },",
  "        { name: \"ProxyDB\", url: \"https://proxydb.net/\", desc: \"Live-tested public SOCKS5 & HTTP list\" }",
  "      ]",
  "    },",
  "    {",
  "      id: \"cf-hunting\",",
  "      titleEn: \"Cloudflare ProxyIP Hunting (Multi-Location)\",",
  "      titleFa: \"\u0645\u0648\u062a\u0648\u0631\u0647\u0627\u06cc \u062c\u0633\u062a\u062c\u0648\u06cc ProxyIP \u06a9\u0644\u0648\u062f\u0641\u0644\u0631 (\u0686\u0646\u062f\u0644\u0648\u06a9\u06cc\u0634\u0646)\",",
  "      badge: \"Pro Queries\",",
  "      items: [",
  "        { name: \"FOFA Search\", url: \"https://en.fofa.info/\", dork: 'server==\"cloudflare\" && port==\"443\" && asn!=\"13335\" && asn!=\"209242\" && country==\"DE\"', desc: \"Change country==DE to NL, US, SG, FI, GB\" },",
  "        { name: \"Shodan Engine\", url: \"https://www.shodan.io/\", dork: 'http.headers_hash:-1457141145 port:443 -asn:AS13335', desc: \"Global high-bandwidth Cloudflare ProxyIPs\" },",
  "        { name: \"Censys Search\", url: \"https://search.censys.io/\", dork: 'services.http.response.headers.server: cloudflare and not autonomous_system.asn: 13335', desc: \"Port 443 reverse-proxied servers\" },",
  "        { name: \"Hunter.how\", url: \"https://hunter.how/\", dork: 'header.server==\"cloudflare\" && ip.country==\"DE\" && port==\"443\" && as.number!=\"13335\"', desc: \"Untouched clean residential & DC relays\" }",
  "      ]",
  "    },",
  "    {",
  "      id: \"clients\",",
  "      titleEn: \"Recommended Clients\",",
  "      titleFa: \"\u06a9\u0644\u0627\u06cc\u0646\u062a\u200c\u0647\u0627\u06cc \u067e\u06cc\u0634\u0646\u0647\u0627\u062f\u06cc \u0627\u062a\u0635\u0627\u0644\",",
  "      badge: \"Apps\",",
  "      items: [",
  "        { name: \"v2rayNG (Android)\", url: \"https://github.com/2dust/v2rayNG/releases\", desc: \"Best for VLESS, Trojan & Anti-DPI Fragment\" },",
  "        { name: \"v2rayN (Windows / Linux)\", url: \"https://github.com/2dust/v2rayN/releases\", desc: \"Desktop client with Real Delay & Sing-box\" },",
  "        { name: \"Hiddify Next (All Platforms)\", url: \"https://github.com/hiddify/hiddify-app/releases\", desc: \"Auto-imports Sub, WARP & Sing-box\" },",
  "        { name: \"PattNG (Android)\", url: \"https://github.com/patterniha/PattNG\", desc: \"Lightweight anti-censorship fork\" },",
  "        { name: \"PattN (Desktop)\", url: \"https://github.com/patterniha/PattN\", desc: \"Desktop companion client\" },",
  "        { name: \"Clash Verge Rev\", url: \"https://github.com/clash-verge-rev/clash-verge-rev/releases\", desc: \"Best for /clash YAML + Chain Proxy\" }",
  "      ]",
  "    },",
  "    {",
  "      id: \"scanners\",",
  "      titleEn: \"IP / SNI Scanners & Diagnostics\",",
  "      titleFa: \"\u0627\u0633\u06a9\u0646\u0631\u0647\u0627\u06cc \u0622\u06cc\u200c\u067e\u06cc \u0648 \u062a\u0633\u062a \u067e\u06cc\u0646\u06af\",",
  "      badge: \"Tools\",",
  "      items: [",
  "        { name: \"CloudflareSpeedTest\", url: \"https://github.com/XIU2/CloudflareSpeedTest/releases\", desc: \"Scan on your ISP, paste output directly in Scanner\" },",
  "        { name: \"Network Checker\", url: \"https://github.com/mirarr-app/network-checker\", desc: \"Cross-platform network & edge scanner\" },",
  "        { name: \"SenPaiScanner\", url: \"https://github.com/MatinSenPai/SenPaiScanner\", desc: \"Fast Cloudflare IP & SNI scanner\" },",
  "        { name: \"Check-Host.net\", url: \"https://check-host.net/check-tcp\", desc: \"Verify TCP-443 reachability from Iran nodes\" },",
  "        { name: \"IPInfo Lookup\", url: \"https://ipinfo.io/\", desc: \"Inspect real ASN, country & datacenter quality\" }",
  "      ]",
  "    }",
  "  ];",
  "",
  "  async function loadProxies() {",
  "    const data = await api(\"/api/proxies\");",
  "    state.cache.proxies = data.proxies || [];",
  "    return state.cache.proxies;",
  "  }",
  "",
  "  function renderProxyTestResultHtml(r) {",
  "    if (!r) return \"\";",
  "    if (r.working) {",
  "      return `<div style=\"padding:10px 12px;border-radius:10px;border:1px solid rgba(34,197,94,.45);background:rgba(34,197,94,.08);display:flex;flex-wrap:wrap;gap:10px;align-items:center\">",
  "        <span class=\"chip green\">\u2714 ${L(\"Connected\", \"\u0645\u062a\u0635\u0644 \u0634\u062f\")}</span>",
  "        <span class=\"chip blue\">${esc(String(r.protocol || \"\").toUpperCase())}</span>",
  "        <span class=\"mono tiny\"><b>${r.ping_ms || 0} ms</b></span>",
  "        ${r.egress_ip ? `<span class=\"mono tiny muted\">IP: ${esc(r.egress_ip)}</span>` : \"\"}",
  "        ${r.country_name ? `<span class=\"tiny\">${esc(r.country_flag || \"\")} ${esc(r.country_name)}</span>` : \"\"}",
  "      </div>`;",
  "    }",
  "    return `<div style=\"padding:10px 12px;border-radius:10px;border:1px solid rgba(239,68,68,.45);background:rgba(239,68,68,.08);color:var(--danger);font-size:12.5px\">",
  "      \u2716 ${esc(r.error || L(\"Proxy connection failed\", \"\u0627\u062a\u0635\u0627\u0644 \u0628\u0647 \u067e\u0631\u0648\u06a9\u0633\u06cc \u0646\u0627\u0645\u0648\u0641\u0642 \u0628\u0648\u062f\"))}",
  "    </div>`;",
  "  }",
  "",
  "  function proxiesPage(proxies) {",
  "    const onlineCnt = proxies.filter((p) => p.status === \"online\" || p.working).length;",
  "    return `<div class=\"stack\">",
  "      <div class=\"three-col\">",
  "        ${statCard({ label: L(\"Saved External Proxies\", \"\u067e\u0631\u0648\u06a9\u0633\u06cc\u200c\u0647\u0627\u06cc \u062e\u0627\u0631\u062c\u06cc \u062b\u0628\u062a\u200c\u0634\u062f\u0647\"), iconName: \"compass\", value: proxies.length, foot: `<span class=\"chip green\">${onlineCnt} ${L(\"verified\", \"\u062a\u0627\u06cc\u06cc\u062f\u0634\u062f\u0647\")}</span>` })}",
  "        ${statCard({ label: L(\"Supported Protocols\", \"\u067e\u0631\u0648\u062a\u06a9\u0644\u200c\u0647\u0627\u06cc \u067e\u0634\u062a\u06cc\u0628\u0627\u0646\u06cc\u200c\u0634\u062f\u0647\"), iconName: \"zap\", value: \"3\", foot: `<span class=\"chip blue\">SOCKS5 \u00b7 HTTP CONNECT \u00b7 ProxyIP</span>` })}",
  "        ${statCard({ label: L(\"Free Proxy Sources\", \"\u0645\u0646\u0627\u0628\u0639 \u067e\u0631\u0648\u06a9\u0633\u06cc \u0631\u0627\u06cc\u06af\u0627\u0646\"), iconName: \"bookmark\", value: \"12+\", foot: `<button class=\"btn btn-sm\" data-act=\"nav\" data-page=\"suggest\">${L(\"Open Suggest Hub\", \"\u0645\u0634\u0627\u0647\u062f\u0647 \u0633\u0627\u06cc\u062a\u200c\u0647\u0627\")}</button>` })}",
  "      </div>",
  "",
  "      ${proxyUiState.showAdd ? `<div class=\"card\" style=\"border-color:rgba(56,189,248,.4)\">",
  "        <div class=\"card-head\">",
  "          <h3>${icon(\"plus\", 15)} ${L(\"Add External Proxy (Test Required Before Save)\", \"\u0627\u0641\u0632\u0648\u062f\u0646 \u067e\u0631\u0648\u06a9\u0633\u06cc \u062e\u0627\u0631\u062c\u06cc (\u062a\u0633\u062a \u0627\u062a\u0635\u0627\u0644 \u0642\u0628\u0644 \u0627\u0632 \u0630\u062e\u06cc\u0631\u0647)\")}</h3>",
  "          <button class=\"icon-btn\" data-act=\"toggle-px-add\">${icon(\"x\")}</button>",
  "        </div>",
  "        <div class=\"card-body stack\">",
  "          <div class=\"form-row\">",
  "            <div class=\"field\"><label class=\"label\">${L(\"Host (IP or Domain)\", \"\u0622\u062f\u0631\u0633 (IP \u06cc\u0627 \u062f\u0627\u0645\u0646\u0647)\")}</label><input class=\"input mono\" id=\"pxHost\" placeholder=\"1.2.3.4\" autocomplete=\"off\"></div>",
  "            <div class=\"field\"><label class=\"label\">${L(\"Port\", \"\u067e\u0648\u0631\u062a\")}</label><input class=\"input mono\" id=\"pxPort\" type=\"number\" min=\"1\" max=\"65535\" placeholder=\"1080\"></div>",
  "          </div>",
  "          <div class=\"form-row\">",
  "            <div class=\"field\"><label class=\"label\">${L(\"Country (Optional \u2014 Auto-Detected)\", \"\u06a9\u0634\u0648\u0631 (\u0627\u062e\u062a\u06cc\u0627\u0631\u06cc \u2014 \u062a\u0634\u062e\u06cc\u0635 \u062e\u0648\u062f\u06a9\u0627\u0631)\")}</label><input class=\"input\" id=\"pxCountry\" placeholder=\"Germany / DE / \ud83c\udde9\ud83c\uddea\"></div>",
  "            <div class=\"field\"><label class=\"label\">${L(\"Detection Mode\", \"\u062d\u0627\u0644\u062a \u062a\u0634\u062e\u06cc\u0635 \u067e\u0631\u0648\u062a\u06a9\u0644\")}</label>",
  "              <select class=\"select\" id=\"pxProtoMode\">",
  "                <option value=\"auto\">${L(\"Auto-Detect (SOCKS5 / HTTP / ProxyIP)\", \"\u062a\u0634\u062e\u06cc\u0635 \u062e\u0648\u062f\u06a9\u0627\u0631 (SOCKS5 / HTTP / ProxyIP)\")}</option>",
  "                <option value=\"socks5\">SOCKS5 Only</option>",
  "                <option value=\"http\">HTTP CONNECT Only</option>",
  "                <option value=\"proxyip\">Cloudflare ProxyIP (Port 443)</option>",
  "              </select>",
  "            </div>",
  "          </div>",
  "          <div class=\"collapse\">",
  "            <div class=\"collapse-head\" data-act=\"collapse\">${icon(\"lock\")}<span>${L(\"Username & Password (Optional)\", \"\u0646\u0627\u0645 \u06a9\u0627\u0631\u0628\u0631\u06cc \u0648 \u0631\u0645\u0632 (\u0627\u062e\u062a\u06cc\u0627\u0631\u06cc)\")}</span><span class=\"chev\">${icon(\"chevron\")}</span></div>",
  "            <div class=\"collapse-body\">",
  "              <div class=\"tiny muted\" style=\"margin-bottom:8px\">${L(\"Leave empty if the proxy does not require authentication.\", \"\u0627\u06af\u0631 \u067e\u0631\u0648\u06a9\u0633\u06cc \u0634\u0646\u0627\u0633\u0647 \u0646\u0645\u06cc\u200c\u062e\u0648\u0627\u0647\u062f \u0627\u06cc\u0646 \u0628\u062e\u0634 \u0631\u0627 \u062e\u0627\u0644\u06cc \u0628\u06af\u0630\u0627\u0631\u06cc\u062f.\")}</div>",
  "              <div class=\"form-row\">",
  "                <div class=\"field\"><label class=\"label\">Username</label><input class=\"input mono\" id=\"pxUser\" autocomplete=\"off\"></div>",
  "                <div class=\"field\"><label class=\"label\">Password</label><input class=\"input mono\" id=\"pxPass\" type=\"password\" autocomplete=\"new-password\"></div>",
  "              </div>",
  "            </div>",
  "          </div>",
  "          <div id=\"pxTestResultBox\">${proxyUiState.testHtml}</div>",
  "          <div class=\"row\" style=\"gap:8px;flex-wrap:wrap\">",
  "            <button class=\"btn\" id=\"pxTestBtn\" data-act=\"px-test-new\">${icon(\"zap\", 14)} ${L(\"Test Connection\", \"\u062a\u0633\u062a \u0627\u062a\u0635\u0627\u0644\")}</button>",
  "            <button class=\"btn btn-primary\" id=\"pxSaveBtn\" data-act=\"px-save-new\" ${proxyUiState.testedCandidate ? \"\" : \"disabled\"}>${icon(\"check\", 14)} ${L(\"Save Proxy\", \"\u0630\u062e\u06cc\u0631\u0647 \u067e\u0631\u0648\u06a9\u0633\u06cc\")}</button>",
  "          </div>",
  "        </div>",
  "      </div>` : \"\"}",
  "",
  "      ${proxyUiState.showBulk ? `<div class=\"card\" style=\"border-color:rgba(245,158,11,.45)\">",
  "        <div class=\"card-head\">",
  "          <h3>${icon(\"bulk\", 15)} ${L(\"Bulk Proxy Checker & Importer (Up to 20 at once)\", \"\u062a\u0633\u062a \u0648 \u0648\u0631\u0648\u062f \u06af\u0631\u0648\u0647\u06cc \u067e\u0631\u0648\u06a9\u0633\u06cc (\u062a\u0627 \u06f2\u06f0 \u0639\u062f\u062f \u0647\u0645\u0632\u0645\u0627\u0646)\")}</h3>",
  "          <button class=\"icon-btn\" data-act=\"toggle-px-bulk\">${icon(\"x\")}</button>",
  "        </div>",
  "        <div class=\"card-body stack\">",
  "          <div class=\"field\">",
  "            <label class=\"label\">${L(\"Paste proxy list (ip:port or user:pass@ip:port \u2014 one per line)\", \"\u0644\u06cc\u0633\u062a \u067e\u0631\u0648\u06a9\u0633\u06cc \u0631\u0627 Paste \u06a9\u0646\u06cc\u062f (\u0647\u0631 \u062e\u0637 \u06cc\u06a9 ip:port \u06cc\u0627 user:pass@ip:port)\")}</label>",
  "            <textarea class=\"textarea mono\" id=\"pxBulkInput\" style=\"min-height:110px\" placeholder=\"185.199.108.153:1080&#10;45.155.68.129:8133&#10;user:pass@1.2.3.4:1080\"></textarea>",
  "          </div>",
  "          <div class=\"row\" style=\"gap:8px;flex-wrap:wrap\">",
  "            <button class=\"btn btn-primary\" data-act=\"px-bulk-test\">${icon(\"zap\", 14)} ${L(\"Test All Concurrently\", \"\u062a\u0633\u062a \u0647\u0645\u0632\u0645\u0627\u0646 \u0647\u0645\u0647\")}</button>",
  "            ${proxyUiState.bulkResults.filter((x) => x.working).length ? `<button class=\"btn\" data-act=\"px-bulk-save\">${icon(\"check\", 14)} ${L(`Import ${proxyUiState.bulkResults.filter((x) => x.working).length} Working`, `\u0627\u0641\u0632\u0648\u062f\u0646 ${proxyUiState.bulkResults.filter((x) => x.working).length} \u067e\u0631\u0648\u06a9\u0633\u06cc \u0633\u0627\u0644\u0645`)}</button>` : \"\"}",
  "          </div>",
  "          ${proxyUiState.bulkResults.length ? `<div class=\"table-wrap\"><table class=\"table\">",
  "            <thead><tr><th>Proxy</th><th>Protocol</th><th>Location</th><th>Ping</th><th>Status</th></tr></thead>",
  "            <tbody>${proxyUiState.bulkResults.map((r) => `<tr>",
  "              <td class=\"mono tiny\">${esc(r.host)}:${r.port}</td>",
  "              <td><span class=\"chip tiny blue\">${esc((r.protocol || \"\u2014\").toUpperCase())}</span></td>",
  "              <td>${esc(r.country_flag || \"\ud83c\udf10\")} ${esc(r.country_name || r.egress_ip || \"\u2014\")}</td>",
  "              <td class=\"mono tiny\">${r.working ? r.ping_ms + \" ms\" : \"\u2014\"}</td>",
  "              <td><span class=\"badge ${r.working ? \"badge-active\" : \"badge-disabled\"}\">${r.working ? \"OK\" : \"FAIL\"}</span></td>",
  "            </tr>`).join(\"\")}</tbody>",
  "          </table></div>` : \"\"}",
  "        </div>",
  "      </div>` : \"\"}",
  "",
  "      <div class=\"card\">",
  "        <div class=\"card-head\">",
  "          <h3>${L(\"External Proxies (Accordion Cards)\", \"\u0644\u06cc\u0633\u062a \u067e\u0631\u0648\u06a9\u0633\u06cc\u200c\u0647\u0627\u06cc \u062e\u0627\u0631\u062c\u06cc\")}</h3>",
  "          <span class=\"chip blue\">${proxies.length} ${L(\"proxies\", \"\u067e\u0631\u0648\u06a9\u0633\u06cc\")}</span>",
  "        </div>",
  "        <div class=\"card-body stack\" style=\"gap:10px\">",
  "          ${proxies.map((p) => {",
  "            const isOpen = proxyUiState.expandedIds.has(p.id);",
  "            const active = p.enabled !== false;",
  "            const stCls = active ? (p.status === \"online\" || p.working ? \"badge-active\" : \"badge-on_hold\") : \"badge-disabled\";",
  "            const stTxt = active ? (p.status === \"online\" || p.working ? L(\"Online\", \"\u0622\u0646\u0644\u0627\u06cc\u0646\") : L(\"Untested\", \"\u062a\u0633\u062a \u0646\u0634\u062f\u0647\")) : L(\"Disabled\", \"\u063a\u06cc\u0631\u0641\u0639\u0627\u0644\");",
  "            return `<div class=\"collapse ${isOpen ? \"open\" : \"\"}\" style=\"${active ? \"\" : \"opacity:.62\"}\">",
  "              <div class=\"collapse-head\" data-act=\"toggle-px-card\" data-id=\"${esc(p.id)}\">",
  "                <span style=\"font-size:20px;line-height:1\">${esc(p.flag || \"\ud83c\udf10\")}</span>",
  "                <div style=\"flex:1;min-width:0\">",
  "                  <div class=\"row\" style=\"gap:8px;flex-wrap:wrap\">",
  "                    <strong style=\"font-size:13.5px\">${esc(p.name || p.host)}</strong>",
  "                    <span class=\"chip tiny blue\">${esc(String(p.protocol || p.type || \"proxyip\").toUpperCase())}</span>",
  "                    ${p.latency ? `<span class=\"chip tiny green mono\">${p.latency} ms</span>` : \"\"}",
  "                    ${p.assignedUsersCount ? `<span class=\"chip tiny\">${p.assignedUsersCount} ${L(\"user(s)\", \"\u06a9\u0627\u0631\u0628\u0631\")}</span>` : \"\"}",
  "                  </div>",
  "                  <div class=\"mono tiny muted truncate\">${esc(p.host)}:${p.port}${p.username ? ` \u00b7 ${esc(p.username)}` : \"\"}</div>",
  "                </div>",
  "                <span class=\"badge ${stCls}\">${stTxt}</span>",
  "                <span class=\"chev\">${icon(\"chevron\")}</span>",
  "              </div>",
  "              <div class=\"collapse-body\">",
  "                <div class=\"kv\" style=\"margin-bottom:12px\">",
  "                  <span class=\"k\">${L(\"Ping\", \"\u067e\u06cc\u0646\u06af \u0632\u0646\u062f\u0647\")}</span><span class=\"v mono\">${p.latency ? p.latency + \" ms\" : \"\u2014\"}</span>",
  "                  <span class=\"k\">${L(\"Egress IP\", \"\u0622\u06cc\u200c\u067e\u06cc \u062e\u0631\u0648\u062c\u06cc (Egress)\")}</span><span class=\"v mono\">${esc(p.egressIp || \"\u2014\")}</span>",
  "                  <span class=\"k\">${L(\"Last Test\", \"\u0622\u062e\u0631\u06cc\u0646 \u062a\u0633\u062a\")}</span><span class=\"v\">${p.lastTestAt ? fmtDate(p.lastTestAt) : \"\u2014\"}</span>",
  "                  <span class=\"k\">${L(\"Assigned Users\", \"\u06a9\u0627\u0631\u0628\u0631\u0627\u0646 \u0645\u062a\u0635\u0644\")}</span><span class=\"v\">${p.assignedUsersCount || 0}</span>",
  "                  ${p.error ? `<span class=\"k\">${L(\"Error\", \"\u062e\u0637\u0627\")}</span><span class=\"v\" style=\"color:var(--danger)\">${esc(p.error)}</span>` : \"\"}",
  "                </div>",
  "                <div class=\"row\" style=\"gap:8px;flex-wrap:wrap\">",
  "                  <button class=\"btn btn-sm\" data-act=\"test-single-proxy\" data-id=\"${esc(p.id)}\">${icon(\"zap\", 13)} ${L(\"Re-Test Ping\", \"\u062a\u0633\u062a \u0645\u062c\u062f\u062f\")}</button>",
  "                  <button class=\"btn btn-sm btn-primary\" data-act=\"px-manage-users\" data-id=\"${esc(p.id)}\">${icon(\"users\", 13)} ${L(\"Manage Users\", \"\u0645\u062f\u06cc\u0631\u06cc\u062a \u06a9\u0627\u0631\u0628\u0631\u0627\u0646\")}</button>",
  "                  <button class=\"btn btn-sm\" data-act=\"toggle-proxy\" data-id=\"${esc(p.id)}\">${icon(\"power\", 13)} ${active ? L(\"Disable\", \"\u063a\u06cc\u0631\u0641\u0639\u0627\u0644\") : L(\"Enable\", \"\u0641\u0639\u0627\u0644\")}</button>",
  "                  <button class=\"btn btn-sm btn-danger\" data-act=\"delete-proxy\" data-id=\"${esc(p.id)}\">${icon(\"trash\", 13)} ${L(\"Delete\", \"\u062d\u0630\u0641\")}</button>",
  "                </div>",
  "              </div>",
  "            </div>`;",
  "          }).join(\"\") || `<div class=\"empty\">${icon(\"compass\", 32)}<strong>${L(\"No external proxies yet\", \"\u0647\u0646\u0648\u0632 \u067e\u0631\u0648\u06a9\u0633\u06cc \u062e\u0627\u0631\u062c\u06cc \u0627\u0636\u0627\u0641\u0647 \u0646\u0634\u062f\u0647\")}</strong><span>${L(\"Click Add Proxy or Bulk Check above, or open Suggest Hub for free proxy lists.\", \"\u0631\u0648\u06cc \u0627\u0641\u0632\u0648\u062f\u0646 \u067e\u0631\u0648\u06a9\u0633\u06cc \u06cc\u0627 \u062a\u0633\u062a \u06af\u0631\u0648\u0647\u06cc \u0628\u0632\u0646\u06cc\u062f.\")}</span></div>`}",
  "        </div>",
  "      </div>",
  "    </div>`;",
  "  }",
  "",
  "  async function openProxyUsersModal(proxyId) {",
  "    try {",
  "      const data = await api(`/api/proxies/${proxyId}/users`);",
  "      const px = data.proxy;",
  "      const users = data.users || [];",
  "      const selected = new Set(users.filter((u) => u.assigned).map((u) => u.id));",
  "      const body = `<div class=\"stack\">",
  "        <div class=\"tiny muted\">${L(\"Check users who should route through\", \"\u06a9\u0627\u0631\u0628\u0631\u0627\u0646\u06cc \u06a9\u0647 \u0628\u0627\u06cc\u062f \u0627\u0632 \u0627\u06cc\u0646 \u067e\u0631\u0648\u06a9\u0633\u06cc \u0639\u0628\u0648\u0631 \u06a9\u0646\u0646\u062f \u0631\u0627 \u062a\u06cc\u06a9 \u0628\u0632\u0646\u06cc\u062f:\")} <b>${esc(px.flag || \"\")} ${esc(px.name)}</b></div>",
  "        <div class=\"group-list\" style=\"max-height:280px;overflow-y:auto\">",
  "          ${users.map((u) => `<div class=\"group-row ${selected.has(u.id) ? \"selected\" : \"\"}\" data-uid=\"${esc(u.id)}\">",
  "            <span class=\"checkbox ${selected.has(u.id) ? \"on\" : \"\"}\">${icon(\"check\", 11)}</span>",
  "            <span class=\"g-name\">${esc(u.username)}</span>",
  "            ${statusBadge(u.status)}",
  "          </div>`).join(\"\") || `<div class=\"empty\" style=\"padding:20px\">${L(\"No users created yet\", \"\u0647\u0646\u0648\u0632 \u06a9\u0627\u0631\u0628\u0631\u06cc \u0633\u0627\u062e\u062a\u0647 \u0646\u0634\u062f\u0647\")}</div>`}",
  "        </div>",
  "      </div>`;",
  "      const d = dialog({",
  "        title: `${icon(\"users\", 15)} ${L(\"Assign Users to Proxy\", \"\u0627\u062e\u062a\u0635\u0627\u0635 \u06a9\u0627\u0631\u0628\u0631\u0627\u0646 \u0628\u0647 \u067e\u0631\u0648\u06a9\u0633\u06cc\")}`,",
  "        body,",
  "        footer: `<button class=\"btn\" data-close>${L(\"Cancel\", \"\u0627\u0646\u0635\u0631\u0627\u0641\")}</button>",
  "          <button class=\"btn btn-primary\" id=\"savePxUsersBtn\">${icon(\"check\", 14)} ${L(\"Save Assignments\", \"\u0630\u062e\u06cc\u0631\u0647\")}</button>`",
  "      });",
  "      d.root.querySelectorAll(\".group-row[data-uid]\").forEach((row) => {",
  "        row.addEventListener(\"click\", () => {",
  "          const uid = row.dataset.uid;",
  "          if (selected.has(uid)) selected.delete(uid); else selected.add(uid);",
  "          row.classList.toggle(\"selected\", selected.has(uid));",
  "          row.querySelector(\".checkbox\").classList.toggle(\"on\", selected.has(uid));",
  "        });",
  "      });",
  "      d.root.querySelector(\"#savePxUsersBtn\").addEventListener(\"click\", async () => {",
  "        try {",
  "          await api(`/api/proxies/${proxyId}/users`, { method: \"POST\", body: JSON.stringify({ userIds: [...selected] }) });",
  "          toast(L(\"Proxy user assignments updated!\", \"\u06a9\u0627\u0631\u0628\u0631\u0627\u0646 \u067e\u0631\u0648\u06a9\u0633\u06cc \u0628\u0631\u0648\u0632\u0631\u0633\u0627\u0646\u06cc \u0634\u062f\u0646\u062f!\"));",
  "          d.close();",
  "          render();",
  "        } catch (e) {",
  "          toast(e.message, \"error\");",
  "        }",
  "      });",
  "    } catch (e) {",
  "      toast(e.message, \"error\");",
  "    }",
  "  }",
  "",
  "  function suggestPage() {",
  "    return `<div class=\"stack\">",
  "      ${SUGGEST_CATALOG.map((cat, idx) => `<div class=\"collapse ${idx === 0 ? \"open\" : \"\"}\">",
  "        <div class=\"collapse-head\" data-act=\"collapse\">",
  "          ${icon(\"bookmark\", 15)}",
  "          <span style=\"flex:1;font-weight:700\">${isFa() ? cat.titleFa : cat.titleEn}</span>",
  "          <span class=\"chip blue tiny\">${esc(cat.badge)}</span>",
  "          <span class=\"chev\">${icon(\"chevron\")}</span>",
  "        </div>",
  "        <div class=\"collapse-body\">",
  "          <div class=\"two-col\" style=\"gap:10px\">",
  "            ${cat.items.map((it) => `<div class=\"card card-pad stack\" style=\"gap:8px;background:var(--elevated)\">",
  "              <div class=\"row between\">",
  "                <strong style=\"font-size:13.5px\">${esc(it.name)}</strong>",
  "                <a class=\"btn btn-sm btn-primary\" href=\"${esc(it.url)}\" target=\"_blank\" rel=\"noopener\">${icon(\"external\", 12)} ${L(\"Open\", \"\u0648\u0631\u0648\u062f\")}</a>",
  "              </div>",
  "              <div class=\"tiny muted\">${esc(it.desc || \"\")}</div>",
  "              ${it.dork ? `<div class=\"row\" style=\"gap:6px\">",
  "                <input class=\"input mono tiny\" readonly value=\"${esc(it.dork)}\" style=\"font-size:11px;padding:5px 8px\">",
  "                <button class=\"btn btn-sm\" data-copy=\"${esc(it.dork)}\">${icon(\"copy\", 12)}</button>",
  "              </div>` : \"\"}",
  "            </div>`).join(\"\")}",
  "          </div>",
  "        </div>",
  "      </div>`).join(\"\")}",
  "    </div>`;",
  "  }",
  "",
  "  async function loadChannelBot() {",
  "    const data = await api(\"/api/channel-bot\");",
  "    state.cache.channelBot = data;",
  "    return data;",
  "  }",
  "",
  "  function channelBotPage(data) {",
  "    const ch = data.channelBot || {};",
  "    const proxies = data.proxies || [];",
  "    const chosenPx = Array.isArray(ch.proxyIds) ? ch.proxyIds : [];",
  "    return `<div class=\"stack\">",
  "      <div class=\"alert\" style=\"border-color:rgba(14,165,233,.4);background:rgba(14,165,233,.08)\">",
  "        ${icon(\"megaphone\")}",
  "        <span>${L(",
  "          \"This Channel Bot has its own independent Bot Token and works completely separately from the Admin Alert Bot in Settings. Runs automatically via Cloudflare Cron Trigger.\",",
  "          \"\u0627\u06cc\u0646 \u0631\u0628\u0627\u062a \u06a9\u0627\u0646\u0627\u0644 \u062a\u0648\u06a9\u0646 \u0627\u062e\u062a\u0635\u0627\u0635\u06cc \u062e\u0648\u062f\u0634 \u0631\u0627 \u062f\u0627\u0631\u062f \u0648 \u06a9\u0627\u0645\u0644\u0627\u064b \u0645\u062c\u0632\u0627 \u0627\u0632 \u0631\u0628\u0627\u062a \u0647\u0634\u062f\u0627\u0631 \u0627\u062f\u0645\u06cc\u0646 (\u062f\u0631 \u062a\u0646\u0638\u06cc\u0645\u0627\u062a) \u0627\u0633\u062a. \u0631\u0648\u06cc \u06a9\u0644\u0648\u062f\u0641\u0644\u0631 \u0628\u0647\u200c\u0635\u0648\u0631\u062a \u062e\u0648\u062f\u06a9\u0627\u0631 \u0628\u0627 Cron \u067e\u0633\u062a \u0645\u06cc\u200c\u06af\u0630\u0627\u0631\u062f.\"",
  "        )}</span>",
  "      </div>",
  "",
  "      <div class=\"three-col\">",
  "        ${statCard({ label: L(\"Channel Bot Status\", \"\u0648\u0636\u0639\u06cc\u062a \u0631\u0628\u0627\u062a \u06a9\u0627\u0646\u0627\u0644\"), iconName: \"megaphone\", value: ch.enabled ? L(\"Active\", \"\u0641\u0639\u0627\u0644\") : L(\"Paused\", \"\u0645\u062a\u0648\u0642\u0641\"), foot: `<span class=\"chip ${ch.enabled ? \"green\" : \"\"}\">${esc(ch.channel || L(\"No channel set\", \"\u06a9\u0627\u0646\u0627\u0644 \u062a\u0646\u0638\u06cc\u0645 \u0646\u0634\u062f\u0647\"))}</span>` })}",
  "        ${statCard({ label: L(\"Published Posts\", \"\u067e\u0633\u062a\u200c\u0647\u0627\u06cc \u0645\u0646\u062a\u0634\u0631\u0634\u062f\u0647\"), iconName: \"check\", value: Number(ch.successCount) || 0, foot: `<span class=\"tiny muted\">${L(\"Errors:\", \"\u062e\u0637\u0627\u0647\u0627:\")} ${Number(ch.errorCount) || 0}</span>` })}",
  "        ${statCard({ label: L(\"Last / Next Run\", \"\u0622\u062e\u0631\u06cc\u0646 \u0627\u0631\u0633\u0627\u0644\"), iconName: \"clock\", value: ch.lastRunAt ? timeAgo(ch.lastRunAt) : L(\"Never\", \"\u0647\u0631\u06af\u0632\"), foot: `<span class=\"tiny muted\">${ch.enabled && ch.nextRunAt ? `${L(\"Next:\", \"\u0628\u0639\u062f\u06cc:\")} ${fmtDate(ch.nextRunAt)}` : `${ch.intervalMinutes || 60}m cycle`}</span>` })}",
  "      </div>",
  "",
  "      ${ch.lastError ? `<div class=\"alert\" style=\"border-color:rgba(239,68,68,.45);background:rgba(239,68,68,.08);color:var(--danger)\">${icon(\"alert\")}<span>${L(\"Last Error:\", \"\u0622\u062e\u0631\u06cc\u0646 \u062e\u0637\u0627:\")} ${esc(ch.lastError)}</span></div>` : \"\"}",
  "",
  "      <div class=\"two-col\">",
  "        <div class=\"card\">",
  "          <div class=\"card-head\">",
  "            <h3>${L(\"Bot Credentials & Auto-Schedule\", \"\u062a\u0646\u0638\u06cc\u0645\u0627\u062a \u0631\u0628\u0627\u062a \u0648 \u0632\u0645\u0627\u0646\u200c\u0628\u0646\u062f\u06cc \u062e\u0648\u062f\u06a9\u0627\u0631\")}</h3>",
  "            <span class=\"switch ${ch.enabled ? \"on\" : \"\"}\" id=\"cbEnabled\" data-act=\"toggle-switch\"></span>",
  "          </div>",
  "          <div class=\"card-body form-grid\">",
  "            <div class=\"field\"><label class=\"label\">${L(\"Channel Bot Token (Dedicated)\", \"\u062a\u0648\u06a9\u0646 \u0627\u062e\u062a\u0635\u0627\u0635\u06cc \u0631\u0628\u0627\u062a \u06a9\u0627\u0646\u0627\u0644\")}</label><input class=\"input mono\" id=\"cbToken\" value=\"${esc(ch.token || \"\")}\" placeholder=\"987654:XYZ-ChannelBotToken...\"></div>",
  "            <div class=\"form-row\">",
  "              <div class=\"field\"><label class=\"label\">${L(\"Channel (@username or -100ID)\", \"\u0622\u06cc\u062f\u06cc \u06cc\u0627 \u0644\u06cc\u0646\u06a9 \u06a9\u0627\u0646\u0627\u0644\")}</label><input class=\"input mono\" id=\"cbChannel\" value=\"${esc(ch.channel || \"\")}\" placeholder=\"@my_channel or -100123456789\"></div>",
  "              <div class=\"field\"><label class=\"label\">${L(\"Schedule Interval (Minutes)\", \"\u0632\u0645\u0627\u0646\u200c\u0628\u0646\u062f\u06cc \u0627\u0631\u0633\u0627\u0644 (\u062f\u0642\u06cc\u0642\u0647)\")}</label><input class=\"input mono\" id=\"cbInterval\" type=\"number\" min=\"15\" max=\"10080\" value=\"${Number(ch.intervalMinutes) || 60}\"></div>",
  "            </div>",
  "            <div class=\"form-row\">",
  "              <div class=\"field\"><label class=\"label\">${L(\"Username Prefix\", \"\u067e\u06cc\u0634\u0648\u0646\u062f \u0646\u0627\u0645 \u06a9\u0627\u0631\u0628\u0631\u06cc\")}</label><input class=\"input mono\" id=\"cbPrefix\" value=\"${esc(ch.usernamePrefix || \"pg-ch\")}\" placeholder=\"pg-ch\"></div>",
  "              <div class=\"field\"><label class=\"label\">${L(\"Traffic Limit (GB)\", \"\u062d\u062c\u0645 \u06a9\u0627\u0631\u0628\u0631 (GB)\")}</label><input class=\"input mono\" id=\"cbLimit\" type=\"number\" min=\"0\" value=\"${Number(ch.trafficLimitGb ?? 10)}\"></div>",
  "            </div>",
  "            <div class=\"form-row\">",
  "              <div class=\"field\"><label class=\"label\">${L(\"Expire Duration (Days)\", \"\u0645\u062f\u062a \u0627\u0639\u062a\u0628\u0627\u0631 (\u0631\u0648\u0632)\")}</label><input class=\"input mono\" id=\"cbDays\" type=\"number\" min=\"0\" value=\"${Number(ch.expireDays ?? 1)}\"></div>",
  "              <div class=\"field\"><label class=\"label\">${L(\"Options\", \"\u06af\u0632\u06cc\u0646\u0647\u200c\u0647\u0627\")}</label>",
  "                <div class=\"stack\" style=\"gap:7px;padding-top:4px\">",
  "                  <label class=\"row\" style=\"gap:7px;cursor:pointer\"><span class=\"checkbox ${ch.replacePrevious !== false ? \"on\" : \"\"}\" id=\"cbReplace\" data-act=\"toggle-check\">${icon(\"check\", 11)}</span> <span class=\"tiny\">${L(\"Replace previous user automatically\", \"\u062d\u0630\u0641 \u062e\u0648\u062f\u06a9\u0627\u0631 \u06a9\u0627\u0631\u0628\u0631 \u067e\u0633\u062a \u0642\u0628\u0644\u06cc\")}</span></label>",
  "                  <label class=\"row\" style=\"gap:7px;cursor:pointer\"><span class=\"checkbox ${ch.includeQr !== false ? \"on\" : \"\"}\" id=\"cbQr\" data-act=\"toggle-check\">${icon(\"check\", 11)}</span> <span class=\"tiny\">${L(\"Send QR code image with post\", \"\u0627\u0631\u0633\u0627\u0644 \u062a\u0635\u0648\u06cc\u0631 QR Code \u0647\u0645\u0631\u0627\u0647 \u067e\u0633\u062a\")}</span></label>",
  "                </div>",
  "              </div>",
  "            </div>",
  "            <div class=\"field\">",
  "              <label class=\"label\">${L(\"Assign External Proxy Locations to Channel Users (Optional)\", \"\u0627\u0646\u062a\u062e\u0627\u0628 \u0644\u0648\u06a9\u06cc\u0634\u0646/\u067e\u0631\u0648\u06a9\u0633\u06cc \u0628\u0631\u0627\u06cc \u06a9\u0627\u0646\u0641\u06cc\u06af \u06a9\u0627\u0646\u0627\u0644 (\u0627\u062e\u062a\u06cc\u0627\u0631\u06cc)\")}</label>",
  "              <div class=\"row\" id=\"cbProxyChips\" style=\"gap:6px;flex-wrap:wrap\">",
  "                ${proxies.filter((p) => p.enabled !== false).map((p) => `<button type=\"button\" class=\"btn btn-sm ${chosenPx.includes(p.id) ? \"btn-primary\" : \"\"}\" data-act=\"cb-toggle-px\" data-id=\"${esc(p.id)}\">${esc(p.flag || \"\")} ${esc(p.name)}</button>`).join(\"\") || `<span class=\"tiny muted\">${L(\"No external proxies yet\", \"\u067e\u0631\u0648\u06a9\u0633\u06cc \u062b\u0628\u062a \u0646\u0634\u062f\u0647\")}</span>`}",
  "              </div>",
  "            </div>",
  "          </div>",
  "        </div>",
  "",
  "        <div class=\"card\">",
  "          <div class=\"card-head\"><h3>${L(\"Post Designer & Glass Inline Buttons\", \"\u0637\u0631\u0627\u062d \u067e\u0633\u062a \u06a9\u0627\u0646\u0627\u0644 \u0648 \u062f\u06a9\u0645\u0647\u200c\u0647\u0627\u06cc \u0634\u06cc\u0634\u0647\u200c\u0627\u06cc\")}</h3></div>",
  "          <div class=\"card-body form-grid\">",
  "            <div class=\"field\">",
  "              <label class=\"label\">${L(\"HTML Caption Template\", \"\u0645\u062a\u0646 \u067e\u0633\u062a \u06a9\u0627\u0646\u0627\u0644 (HTML)\")}</label>",
  "              <textarea class=\"textarea mono\" id=\"cbCaption\" style=\"min-height:145px;font-size:12px\">${esc(ch.captionTemplate || \"\")}</textarea>",
  "              <div class=\"tiny muted\">${L(\"Variables:\", \"\u0645\u062a\u063a\u06cc\u0631\u0647\u0627:\")} <code>{panel}</code> <code>{username}</code> <code>{sub_url}</code> <code>{limit}</code> <code>{expire}</code> <code>{channel}</code></div>",
  "            </div>",
  "            <div class=\"form-row\">",
  "              <div class=\"field\"><label class=\"label\">${L(\"Glass Button 1 (Subscription)\", \"\u062f\u06a9\u0645\u0647 \u0634\u06cc\u0634\u0647\u200c\u0627\u06cc \u06f1 (\u0644\u06cc\u0646\u06a9 \u0627\u0634\u062a\u0631\u0627\u06a9)\")}</label><input class=\"input\" id=\"cbBtnSub\" value=\"${esc(ch.btnSubText || \"\")}\" placeholder=\"\ud83d\udd17 \u062f\u0631\u06cc\u0627\u0641\u062a \u0627\u0634\u062a\u0631\u0627\u06a9\"></div>",
  "              <div class=\"field\"><label class=\"label\">${L(\"Glass Button 2 (Channel)\", \"\u062f\u06a9\u0645\u0647 \u0634\u06cc\u0634\u0647\u200c\u0627\u06cc \u06f2 (\u0639\u0636\u0648\u06cc\u062a \u062f\u0631 \u06a9\u0627\u0646\u0627\u0644)\")}</label><input class=\"input\" id=\"cbBtnChan\" value=\"${esc(ch.btnChannelText || \"\")}\" placeholder=\"\ud83d\udce3 \u0639\u0636\u0648\u06cc\u062a \u062f\u0631 \u06a9\u0627\u0646\u0627\u0644\"></div>",
  "            </div>",
  "            <div class=\"row\" style=\"gap:8px;flex-wrap:wrap;margin-top:6px\">",
  "              <button class=\"btn btn-primary\" data-act=\"cb-save\">${icon(\"check\", 14)} ${L(\"Save Channel Bot\", \"\u0630\u062e\u06cc\u0631\u0647 \u062a\u0646\u0638\u06cc\u0645\u0627\u062a\")}</button>",
  "              <button class=\"btn\" data-act=\"cb-test\">${icon(\"zap\", 14)} ${L(\"Test Bot & Channel\", \"\u062a\u0633\u062a \u0631\u0628\u0627\u062a \u0648 \u06a9\u0627\u0646\u0627\u0644\")}</button>",
  "              <button class=\"btn btn-primary\" style=\"background:linear-gradient(135deg,#0ea5e9,#6366f1);border:none\" data-act=\"cb-run\">${icon(\"rocket\", 14)} ${L(\"Publish Now to Channel\", \"\u0627\u0631\u0633\u0627\u0644 \u0641\u0648\u0631\u06cc \u0628\u0647 \u06a9\u0627\u0646\u0627\u0644\")}</button>",
  "            </div>",
  "          </div>",
  "        </div>",
  "      </div>",
  "    </div>`;",
  "  }",
  "",
  "  async function loadRouting() {",
  "    const data = await api(\"/api/settings\");",
  "    state.settings = { ...state.settings, ...(data.settings || {}) };",
  "    return state.settings;",
  "  }",
  "",
  "  function routingPage(settings) {",
  "    const rt = settings.routing || {};",
  "    const ch = settings.chainProxy || {};",
  "    const dnsPresets = [",
  "      [\"https://dns.google/dns-query\", \"Google DoH (Fast & Reliable)\"],",
  "      [\"https://dns.adguard-dns.com/dns-query\", \"AdGuard DoH (Built-in AdBlock)\"],",
  "      [\"https://dns.quad9.net/dns-query\", \"Quad9 DoH (Malware Shield)\"],",
  "      [\"https://1.1.1.1/dns-query\", \"Cloudflare 1.1.1.1 DoH\"]",
  "    ];",
  "    return `<div class=\"stack\">",
  "      <div class=\"two-col\">",
  "        <div class=\"card\">",
  "          <div class=\"card-head\">",
  "            <h3>${L(\"Smart Routing & Anti-Censorship Shield\", \"\u0642\u0648\u0627\u0646\u06cc\u0646 \u0645\u0633\u06cc\u0631\u06cc\u0627\u0628\u06cc \u0647\u0648\u0634\u0645\u0646\u062f \u0648 \u0633\u067e\u0631 \u0636\u062f\u062a\u0628\u0644\u06cc\u063a\")}</h3>",
  "            <span class=\"chip green\">${L(\"Auto-injected in Clash / Sing-box / Fragment\", \"\u0627\u0639\u0645\u0627\u0644 \u062e\u0648\u062f\u06a9\u0627\u0631 \u062f\u0631 Clash / Sing-box / Fragment\")}</span>",
  "          </div>",
  "          <div class=\"card-body stack\" style=\"gap:10px\">",
  "            ${[",
  "              [\"rtIran\", rt.bypassIran !== false, L(\"Bypass Iran IPs & .ir Domains\", \"\u062f\u0648\u0631 \u0632\u062f\u0646 \u0633\u0627\u06cc\u062a\u200c\u0647\u0627 \u0648 \u0628\u0627\u0646\u06a9\u200c\u0647\u0627\u06cc \u0627\u06cc\u0631\u0627\u0646 (.ir)\"), L(\"Iranian sites connect directly without VPN lag.\", \"\u0633\u0627\u06cc\u062a\u200c\u0647\u0627\u06cc \u0627\u06cc\u0631\u0627\u0646\u06cc \u0645\u0633\u062a\u0642\u06cc\u0645 \u0648 \u0628\u062f\u0648\u0646 \u0627\u0641\u062a \u0633\u0631\u0639\u062a \u0628\u0627\u0632 \u0645\u06cc\u200c\u0634\u0648\u0646\u062f.\")],",
  "              [\"rtLan\", rt.bypassLan !== false, L(\"Bypass LAN & Private Networks\", \"\u062f\u0648\u0631 \u0632\u062f\u0646 \u0634\u0628\u06a9\u0647 \u0645\u062d\u0644\u06cc \u0648 \u0645\u0648\u062f\u0645 (LAN)\"), L(\"Keep router and local devices reachable.\", \"\u062f\u0633\u062a\u0631\u0633\u06cc \u0628\u0647 \u0645\u0648\u062f\u0645 \u0648 \u062f\u0633\u062a\u06af\u0627\u0647\u200c\u0647\u0627\u06cc \u062f\u0627\u062e\u0644\u06cc \u062d\u0641\u0638 \u0645\u06cc\u200c\u0634\u0648\u062f.\")],",
  "              [\"rtQuic\", rt.blockQuic !== false, L(\"Block QUIC (UDP 443)\", \"\u0645\u0633\u062f\u0648\u062f\u0633\u0627\u0632\u06cc QUIC (\u0627\u0641\u0632\u0627\u06cc\u0634 \u067e\u0627\u06cc\u062f\u0627\u0631\u06cc \u06cc\u0648\u062a\u06cc\u0648\u0628 \u0648 \u0627\u06cc\u0646\u0633\u062a\u0627)\"), L(\"Forces reliable TCP/TLS on Iranian ISPs.\", \"\u0645\u0627\u0646\u0639 \u0642\u0637\u0639\u06cc \u0648\u06cc\u062f\u06cc\u0648 \u0648 \u0627\u0633\u062a\u0648\u0631\u06cc \u0631\u0648\u06cc \u0627\u06cc\u0646\u062a\u0631\u0646\u062a \u0627\u06cc\u0631\u0627\u0646 \u0645\u06cc\u200c\u0634\u0648\u062f.\")],",
  "              [\"rtAds\", rt.blockAds !== false, L(\"Block Ads & Trackers\", \"\u0645\u0633\u062f\u0648\u062f\u0633\u0627\u0632\u06cc \u062a\u0628\u0644\u06cc\u063a\u0627\u062a \u0648 \u0631\u062f\u06cc\u0627\u0628\u200c\u0647\u0627\"), L(\"Blocks ad networks across apps and browsers.\", \"\u062a\u0628\u0644\u06cc\u063a\u0627\u062a \u0622\u0632\u0627\u0631\u062f\u0647\u0646\u062f\u0647 \u062f\u0627\u062e\u0644 \u0627\u067e\u200c\u0647\u0627 \u0648 \u0633\u0627\u06cc\u062a\u200c\u0647\u0627 \u0631\u0627 \u062d\u0630\u0641 \u0645\u06cc\u200c\u06a9\u0646\u062f.\")],",
  "              [\"rtMalware\", rt.blockMalware !== false, L(\"Block Malware & Phishing\", \"\u0633\u067e\u0631 \u0636\u062f \u0628\u062f\u0627\u0641\u0632\u0627\u0631 \u0648 \u0641\u06cc\u0634\u06cc\u0646\u06af\"), L(\"Drops known malicious and scam domains.\", \"\u062f\u0627\u0645\u0646\u0647\u200c\u0647\u0627\u06cc \u0622\u0644\u0648\u062f\u0647 \u0648 \u0641\u06cc\u0634\u06cc\u0646\u06af \u0631\u0627 \u0645\u0633\u062f\u0648\u062f \u0645\u06cc\u200c\u06a9\u0646\u062f.\")],",
  "              [\"rtPorn\", !!rt.blockPorn, L(\"Family Filter (Block Adult)\", \"\u0641\u06cc\u0644\u062a\u0631 \u062e\u0627\u0646\u0648\u0627\u062f\u0647 (\u0645\u0633\u062f\u0648\u062f\u0633\u0627\u0632\u06cc \u0645\u062d\u062a\u0648\u0627\u06cc \u063a\u06cc\u0631\u0627\u062e\u0644\u0627\u0642\u06cc)\"), L(\"Blocks adult content domains.\", \"\u0645\u0633\u062f\u0648\u062f\u0633\u0627\u0632\u06cc \u0633\u0627\u06cc\u062a\u200c\u0647\u0627\u06cc \u0646\u0627\u0645\u0646\u0627\u0633\u0628.\")]",
  "            ].map(([swId, isOn, title, desc]) => `",
  "              <div class=\"row between\" style=\"padding:10px 12px;border:1px solid var(--border);border-radius:9px;background:var(--elevated)\">",
  "                <div><div style=\"font-weight:600;font-size:13px\">${title}</div><div class=\"tiny muted\">${desc}</div></div>",
  "                <span class=\"switch ${isOn ? \"on\" : \"\"}\" id=\"${swId}\" data-act=\"toggle-switch\"></span>",
  "              </div>",
  "            `).join(\"\")}",
  "          </div>",
  "        </div>",
  "",
  "        <div class=\"stack\">",
  "          <div class=\"card\">",
  "            <div class=\"card-head\">",
  "              <h3>${L(\"Chain Proxy (Fixed Static IP)\", \"\u067e\u0631\u0648\u06a9\u0633\u06cc \u0632\u0646\u062c\u06cc\u0631\u0647\u200c\u0627\u06cc (\u062a\u062b\u0628\u06cc\u062a \u0622\u06cc\u200c\u067e\u06cc \u062b\u0627\u0628\u062a)\")}</h3>",
  "              <span class=\"switch ${ch.enabled ? \"on\" : \"\"}\" id=\"chEnabled\" data-act=\"toggle-switch\"></span>",
  "            </div>",
  "            <div class=\"card-body stack\">",
  "              <div class=\"alert\">${icon(\"info\")}<span>${L(",
  "                \"Chains your Cloudflare tunnel into a second proxy (VLESS, Trojan, or SOCKS5) to lock a 100% static exit IP for trading, banking, and AI tools.\",",
  "                \"\u062a\u0627\u0646\u0644 \u06a9\u0644\u0648\u062f\u0641\u0644\u0631 \u0634\u0645\u0627 \u0631\u0627 \u0628\u0647 \u06cc\u06a9 \u067e\u0631\u0648\u06a9\u0633\u06cc \u062f\u0648\u0645 (VLESS\u060c Trojan \u06cc\u0627 SOCKS5) \u0648\u0635\u0644 \u0645\u06cc\u200c\u06a9\u0646\u062f \u062a\u0627 \u0622\u06cc\u200c\u067e\u06cc \u062e\u0631\u0648\u062c\u06cc \u06a9\u0627\u0631\u0628\u0631 \u0628\u0631\u0627\u06cc \u062a\u0631\u06cc\u062f\u060c \u067e\u06cc\u200c\u067e\u0627\u0644 \u0648 \u0647\u0648\u0634 \u0645\u0635\u0646\u0648\u0639\u06cc \u06a9\u0627\u0645\u0644\u0627\u064b \u062b\u0627\u0628\u062a \u0628\u0645\u0627\u0646\u062f.\"",
  "              )}</span></div>",
  "              <div class=\"field\"><label class=\"label\">${L(\"Chain Display Name\", \"\u0646\u0627\u0645 \u06a9\u0627\u0646\u0641\u06cc\u06af \u0632\u0646\u062c\u06cc\u0631\u0647\u200c\u0627\u06cc\")}</label><input class=\"input\" id=\"chName\" value=\"${esc(ch.name || \"Static Chain IP\")}\" placeholder=\"Germany Static IP\"></div>",
  "              <div class=\"field\"><label class=\"label\">${L(\"Upstream Proxy URI\", \"\u0644\u06cc\u0646\u06a9 \u067e\u0631\u0648\u06a9\u0633\u06cc \u062f\u0648\u0645 (vless://, trojan://, socks5://)\")}</label><input class=\"input mono\" id=\"chUri\" value=\"${esc(ch.uri || \"\")}\" placeholder=\"socks5://user:pass@1.2.3.4:1080  or  vless://...\"></div>",
  "            </div>",
  "          </div>",
  "",
  "          <div class=\"card\">",
  "            <div class=\"card-head\"><h3>${L(\"Remote DNS & Custom Rules\", \"DNS \u0627\u0645\u0646 \u0648 \u0644\u06cc\u0633\u062a \u062f\u0627\u0645\u0646\u0647\u200c\u0647\u0627\u06cc \u0627\u062e\u062a\u0635\u0627\u0635\u06cc\")}</h3></div>",
  "            <div class=\"card-body stack\">",
  "              <div class=\"field\">",
  "                <label class=\"label\">${L(\"Remote DoH DNS Server\", \"\u0633\u0631\u0648\u0631 DNS \u0627\u0645\u0646 (DoH)\")}</label>",
  "                <select class=\"select\" id=\"rtDnsPreset\">",
  "                  ${dnsPresets.map(([u, lb]) => `<option value=\"${esc(u)}\" ${(rt.remoteDns || dnsPresets[0][0]) === u ? \"selected\" : \"\"}>${esc(lb)}</option>`).join(\"\")}",
  "                </select>",
  "              </div>",
  "              <div class=\"form-row\">",
  "                <div class=\"field\"><label class=\"label\">${L(\"Force Direct Domains\", \"\u062f\u0627\u0645\u0646\u0647\u200c\u0647\u0627\u06cc \u0645\u0633\u062a\u0642\u06cc\u0645 (Direct)\")}</label><textarea class=\"textarea mono\" id=\"rtDirect\" style=\"min-height:68px\" placeholder=\"digikala.com&#10;snapp.ir\">${esc(rt.customDirect || \"\")}</textarea></div>",
  "                <div class=\"field\"><label class=\"label\">${L(\"Force Proxy Domains\", \"\u062f\u0627\u0645\u0646\u0647\u200c\u0647\u0627\u06cc \u062d\u062a\u0645\u0627\u064b \u0628\u0627 \u0641\u06cc\u0644\u062a\u0631\u0634\u06a9\u0646\")}</label><textarea class=\"textarea mono\" id=\"rtProxy\" style=\"min-height:68px\" placeholder=\"chatgpt.com&#10;gemini.google.com\">${esc(rt.customProxy || \"\")}</textarea></div>",
  "              </div>",
  "              <div class=\"field\"><label class=\"label\">${L(\"Force Block Domains\", \"\u062f\u0627\u0645\u0646\u0647\u200c\u0647\u0627\u06cc \u0645\u0633\u062f\u0648\u062f (Block)\")}</label><input class=\"input mono\" id=\"rtBlock\" value=\"${esc(rt.customBlock || \"\")}\" placeholder=\"ads.example.com, tracker.net\"></div>",
  "            </div>",
  "          </div>",
  "        </div>",
  "      </div>",
  "      <div class=\"save-bar\"><button class=\"btn btn-primary\" data-act=\"save-routing\">${icon(\"check\", 14)} ${L(\"Save Routing & Chain Proxy\", \"\u0630\u062e\u06cc\u0631\u0647 \u0642\u0648\u0627\u0646\u06cc\u0646 \u0645\u0633\u06cc\u0631\u06cc\u0627\u0628\u06cc \u0648 \u0632\u0646\u062c\u06cc\u0631\u0647\")}</button></div>",
  "    </div>`;",
  "  }",
  "",
  "  async function loadWarp() {",
  "    const [sResp, exp] = await Promise.all([api(\"/api/settings\"), api(\"/api/warp/export\")]);",
  "    state.settings = { ...state.settings, ...(sResp.settings || {}) };",
  "    return { settings: state.settings, exp };",
  "  }",
  "",
  "  function warpPage(data) {",
  "    const w = (data.settings && data.settings.warp) || {};",
  "    const exp = data.exp || {};",
  "    const warpEndpoints = [",
  "      \"162.159.192.1:2408\", \"162.159.193.5:854\", \"162.159.195.12:908\",",
  "      \"188.114.96.1:854\", \"188.114.97.7:908\", \"188.114.98.19:2408\",",
  "      \"188.114.99.22:894\", \"162.159.192.76:4500\"",
  "    ];",
  "    return `<div class=\"stack\">",
  "      <div class=\"two-col\">",
  "        <div class=\"card\">",
  "          <div class=\"card-head\">",
  "            <h3>${L(\"WARP & AmneziaWG Pro Engine\", \"\u0645\u0648\u062a\u0648\u0631 \u0648\u0627\u0631\u067e \u067e\u0631\u0648 \u0648 AmneziaWG \u0636\u062f \u0641\u06cc\u0644\u062a\u0631\")}</h3>",
  "            <button class=\"btn btn-sm btn-primary\" data-act=\"warp-auto-gen\">${icon(\"sparkles\", 13)} ${L(\"1-Click Auto Generate Real WARP\", \"\u0633\u0627\u062e\u062a \u062e\u0648\u062f\u06a9\u0627\u0631 \u0627\u06a9\u0627\u0646\u062a WARP \u0648\u0627\u0642\u0639\u06cc\")}</button>",
  "          </div>",
  "          <div class=\"card-body form-grid\">",
  "            <div class=\"form-row\">",
  "              <div class=\"field\"><label class=\"label\">${L(\"WARP Endpoint (IP:Port)\", \"\u0627\u0646\u062f\u067e\u0648\u06cc\u0646\u062a \u062a\u0645\u06cc\u0632 \u0648\u0627\u0631\u067e\")}</label><input class=\"input mono\" id=\"wEndpoint\" value=\"${esc(w.endpoint || \"162.159.192.1:2408\")}\"></div>",
  "              <div class=\"field\"><label class=\"label\">${L(\"MTU Size\", \"\u0633\u0627\u06cc\u0632 MTU\")}</label><input class=\"input mono\" id=\"wMtu\" value=\"${Number(w.mtu) || 1280}\" inputmode=\"numeric\"></div>",
  "            </div>",
  "            <div class=\"field\">",
  "              <label class=\"label tiny muted\">${L(\"Quick Clean WARP Endpoints (Click to select):\", \"\u0627\u0646\u062f\u067e\u0648\u06cc\u0646\u062a\u200c\u0647\u0627\u06cc \u0622\u0645\u0627\u062f\u0647 \u0648\u0627\u0631\u067e (\u06a9\u0644\u06cc\u06a9 \u06a9\u0646\u06cc\u062f):\")}</label>",
  "              <div class=\"row\" style=\"gap:6px;flex-wrap:wrap\">",
  "                ${warpEndpoints.map((ep) => `<button type=\"button\" class=\"btn btn-sm mono\" data-act=\"pick-warp-ep\" data-ep=\"${esc(ep)}\">${esc(ep)}</button>`).join(\"\")}",
  "              </div>",
  "            </div>",
  "            <div class=\"field\"><label class=\"label\">${L(\"WireGuard Private Key\", \"\u06a9\u0644\u06cc\u062f \u062e\u0635\u0648\u0635\u06cc (Private Key)\")}</label><input class=\"input mono\" id=\"wPriv\" value=\"${esc(w.privateKey || \"\")}\" placeholder=\"Paste WARP PrivateKey...\"></div>",
  "            <div class=\"form-row\">",
  "              <div class=\"field\"><label class=\"label\">${L(\"Public Key\", \"\u06a9\u0644\u06cc\u062f \u0639\u0645\u0648\u0645\u06cc \u06a9\u0644\u0648\u062f\u0641\u0644\u0631\")}</label><input class=\"input mono\" id=\"wPub\" value=\"${esc(w.publicKey || \"bmXOC+F1FxEMF9dyiK2H5/1SUtzH0JuVo51h2wPfgyo=\")}\"></div>",
  "              <div class=\"field\"><label class=\"label\">${L(\"Reserved Bytes\", \"\u0645\u0642\u062f\u0627\u0631 Reserved\")}</label><input class=\"input mono\" id=\"wRes\" value=\"${esc(w.reserved || \"0,0,0\")}\"></div>",
  "            </div>",
  "            <div class=\"form-row\">",
  "              <div class=\"field\"><label class=\"label\">IPv4</label><input class=\"input mono\" id=\"wV4\" value=\"${esc(w.addressV4 || \"172.16.0.2/32\")}\"></div>",
  "              <div class=\"field\"><label class=\"label\">IPv6</label><input class=\"input mono\" id=\"wV6\" value=\"${esc(w.addressV6 || \"2606:4700:110:8a36:df92:102a:9602:fa18/128\")}\"></div>",
  "            </div>",
  "            <div class=\"form-row\">",
  "              <div class=\"field\"><label class=\"label\">Noise Count (Hiddify/Mahsa)</label><input class=\"input mono\" id=\"wNC\" value=\"${esc(w.noiseCount || \"10-20\")}\"></div>",
  "              <div class=\"field\"><label class=\"label\">Noise Size / Delay</label><div class=\"row\" style=\"gap:6px\"><input class=\"input mono\" id=\"wNS\" value=\"${esc(w.noiseSize || \"50-100\")}\"><input class=\"input mono\" id=\"wND\" value=\"${esc(w.noiseDelay || \"10-30\")}\"></div></div>",
  "            </div>",
  "            <div class=\"form-row\">",
  "              <div class=\"field\"><label class=\"label\">AmneziaWG Jc</label><input class=\"input mono\" id=\"wJc\" value=\"${Number(w.amneziaJc) || 4}\"></div>",
  "              <div class=\"field\"><label class=\"label\">Jmin / Jmax</label><div class=\"row\" style=\"gap:6px\"><input class=\"input mono\" id=\"wJmin\" value=\"${Number(w.amneziaJmin) || 40}\"><input class=\"input mono\" id=\"wJmax\" value=\"${Number(w.amneziaJmax) || 70}\"></div></div>",
  "            </div>",
  "            <div class=\"save-bar\"><button class=\"btn btn-primary\" data-act=\"save-warp\">${icon(\"check\", 14)} ${L(\"Save WARP Profile\", \"\u0630\u062e\u06cc\u0631\u0647 \u062a\u0646\u0638\u06cc\u0645\u0627\u062a \u0648\u0627\u0631\u067e\")}</button></div>",
  "          </div>",
  "        </div>",
  "",
  "        <div class=\"card\">",
  "          <div class=\"card-head\"><h3>${L(\"Ready-to-Import WARP Exports\", \"\u062e\u0631\u0648\u062c\u06cc \u0622\u0645\u0627\u062f\u0647 \u0627\u06cc\u0645\u067e\u0648\u0631\u062a \u0648\u0627\u0631\u067e \u0648 AmneziaWG\")}</h3></div>",
  "          <div class=\"card-body stack\">",
  "            <div class=\"field\">",
  "              <label class=\"label\">${L(\"WireGuard / Hiddify / v2rayNG URI\", \"\u0644\u06cc\u0646\u06a9 \u0645\u0633\u062a\u0642\u06cc\u0645 WireGuard / Hiddify\")}</label>",
  "              <div class=\"row\" style=\"gap:8px\">",
  "                <input class=\"input mono\" readonly value=\"${esc(exp.uri || \"\")}\">",
  "                <button class=\"btn btn-primary\" data-copy=\"${esc(exp.uri || \"\")}\">${icon(\"copy\", 14)}</button>",
  "              </div>",
  "            </div>",
  "            <div class=\"field\">",
  "              <label class=\"label\">${L(\"AmneziaWG .conf Profile\", \"\u067e\u0631\u0648\u0641\u0627\u06cc\u0644 \u0622\u0645\u0627\u062f\u0647 AmneziaWG (.conf)\")}</label>",
  "              <textarea class=\"textarea mono\" readonly style=\"min-height:245px;font-size:12px\">${esc(exp.amneziaConf || \"\")}</textarea>",
  "            </div>",
  "            <div class=\"row\" style=\"gap:8px;flex-wrap:wrap\">",
  "              <button class=\"btn\" data-copy=\"${esc(exp.amneziaConf || \"\")}\">${icon(\"copy\", 14)} ${L(\"Copy .conf\", \"\u06a9\u067e\u06cc \u0641\u0627\u06cc\u0644 conf\")}</button>",
  "              <button class=\"btn btn-primary\" data-act=\"download-warp-conf\">${icon(\"download\", 14)} ${L(\"Download .conf\", \"\u062f\u0627\u0646\u0644\u0648\u062f \u0641\u0627\u06cc\u0644 AmneziaWG\")}</button>",
  "            </div>",
  "            <div class=\"tiny muted\">${L(\"Also exposed automatically for every user at /sub/<token>/warp\", \"\u0627\u06cc\u0646 \u062e\u0631\u0648\u062c\u06cc \u0628\u0631\u0627\u06cc \u0647\u0631 \u06a9\u0627\u0631\u0628\u0631 \u0631\u0648\u06cc \u0645\u0633\u06cc\u0631 /sub/<token>/warp \u0647\u0645 \u062f\u0631 \u062f\u0633\u062a\u0631\u0633 \u0627\u0633\u062a.\")}</div>",
  "          </div>",
  "        </div>",
  "      </div>",
  "    </div>`;",
  "  }",
  "",
  "  async function loadTools() {",
  "    const [edge, usersResp] = await Promise.all([api(\"/api/tools/edge-info\"), api(\"/api/users?page=1&limit=50\")]);",
  "    return { edge, users: usersResp.users || [] };",
  "  }",
  "",
  "  function toolsPage(data) {",
  "    const e = data.edge || {};",
  "    const users = data.users || [];",
  "    return `<div class=\"stack\">",
  "      <div class=\"three-col\">",
  "        ${statCard({ label: L(\"Your Live IP & Geo\", \"\u0622\u06cc\u200c\u067e\u06cc \u0632\u0646\u062f\u0647 \u0648 \u06a9\u0634\u0648\u0631 \u0634\u0645\u0627\"), iconName: \"globe\", value: esc(e.country || \"N/A\"), foot: `<span class=\"mono tiny muted\">${esc(e.ip || \"\")} \u00b7 ${esc(e.city || \"\")}</span>` })}",
  "        ${statCard({ label: L(\"Cloudflare Edge Node\", \"\u062f\u06cc\u062a\u0627\u0633\u0646\u062a\u0631 \u0641\u0639\u0627\u0644 \u06a9\u0644\u0648\u062f\u0641\u0644\u0631\"), iconName: \"server\", value: esc(e.colo || \"EDGE\"), foot: `<span class=\"chip blue\">${esc(e.tls || \"TLSv1.3\")} \u00b7 ${esc(e.http || \"HTTP/2\")}</span>` })}",
  "        ${statCard({ label: L(\"KV Database Health\", \"\u0648\u0636\u0639\u06cc\u062a \u062f\u06cc\u062a\u0627\u0628\u06cc\u0633 KV\"), iconName: \"shieldCheck\", value: e.kvBound ? L(\"Connected\", \"\u0645\u062a\u0635\u0644\") : L(\"Memory Only!\", \"\u0642\u0637\u0639!\"), foot: `<span class=\"chip ${e.kvBound ? \"green\" : \"red\"}\">v${esc(e.version || \"5.0.0-ultra\")}</span>` })}",
  "      </div>",
  "",
  "      <div class=\"two-col\">",
  "        <div class=\"card\">",
  "          <div class=\"card-head\">",
  "            <h3>${L(\"Live Subscription Inspector\", \"\u0634\u0628\u06cc\u0647\u200c\u0633\u0627\u0632 \u0648 \u0628\u0631\u0631\u0633\u06cc \u0632\u0646\u062f\u0647 \u0644\u06cc\u0646\u06a9 \u0627\u0634\u062a\u0631\u0627\u06a9\")}</h3>",
  "            <span class=\"chip blue\">Preview</span>",
  "          </div>",
  "          <div class=\"card-body stack\">",
  "            <div class=\"form-row\">",
  "              <div class=\"field\">",
  "                <label class=\"label\">${L(\"Select User\", \"\u0627\u0646\u062a\u062e\u0627\u0628 \u06a9\u0627\u0631\u0628\u0631\")}</label>",
  "                <select class=\"select\" id=\"simUser\">",
  "                  ${users.map((u) => `<option value=\"${esc(u.subToken)}\">${esc(u.username)} (${u.status})</option>`).join(\"\") || `<option value=\"\">${L(\"Create a user first\", \"\u0627\u0628\u062a\u062f\u0627 \u06a9\u0627\u0631\u0628\u0631 \u0628\u0633\u0627\u0632\u06cc\u062f\")}</option>`}",
  "                </select>",
  "              </div>",
  "              <div class=\"field\">",
  "                <label class=\"label\">${L(\"Format\", \"\u0641\u0631\u0645\u062a \u062e\u0631\u0648\u062c\u06cc\")}</label>",
  "                <select class=\"select\" id=\"simFmt\">",
  "                  <option value=\"v2ray\">V2Ray / Xray Links</option>",
  "                  <option value=\"clash\">Clash Meta YAML</option>",
  "                  <option value=\"singbox\">Sing-box JSON</option>",
  "                  <option value=\"fragment\">Anti-DPI Fragment JSON</option>",
  "                  <option value=\"warp\">WARP / AmneziaWG Conf</option>",
  "                </select>",
  "              </div>",
  "            </div>",
  "            <div class=\"row\" style=\"gap:8px\">",
  "              <button class=\"btn btn-primary\" data-act=\"run-sub-sim\">${icon(\"terminal\", 14)} ${L(\"Inspect Output\", \"\u0628\u0631\u0631\u0633\u06cc \u062e\u0631\u0648\u062c\u06cc \u0632\u0646\u062f\u0647\")}</button>",
  "              <button class=\"btn\" data-act=\"copy-sim-out\">${icon(\"copy\", 14)} ${L(\"Copy Output\", \"\u06a9\u067e\u06cc \u062e\u0631\u0648\u062c\u06cc\")}</button>",
  "            </div>",
  "            <textarea class=\"textarea mono\" id=\"simOutput\" readonly style=\"min-height:210px;font-size:11.5px\" placeholder=\"${L(\"Click Inspect Output to preview the exact config clients receive...\", \"\u0628\u0631\u0627\u06cc \u062f\u06cc\u062f\u0646 \u062e\u0631\u0648\u062c\u06cc \u062f\u0642\u06cc\u0642 \u06a9\u0627\u0646\u0641\u06cc\u06af \u06a9\u0627\u0631\u0628\u0631\u0627\u0646 \u0631\u0648\u06cc \u0628\u0631\u0631\u0633\u06cc \u062e\u0631\u0648\u062c\u06cc \u0628\u0632\u0646\u06cc\u062f...\")}\"></textarea>",
  "          </div>",
  "        </div>",
  "",
  "        <div class=\"stack\">",
  "          <div class=\"card\">",
  "            <div class=\"card-head\"><h3>${L(\"Edge Runtime Diagnostics\", \"\u0645\u0634\u062e\u0635\u0627\u062a \u06a9\u0627\u0645\u0644 \u0634\u0628\u06a9\u0647 \u0648 \u0633\u0631\u0648\u0631\")}</h3></div>",
  "            <div class=\"card-body\">",
  "              <div class=\"kv\">",
  "                <span class=\"k\">${L(\"Hostname\", \"\u062f\u0627\u0645\u0646\u0647 \u0641\u0639\u0627\u0644\")}</span><span class=\"v mono\">${esc(e.hostname || \"\")}</span>",
  "                <span class=\"k\">${L(\"ISP / ASN\", \"\u0627\u067e\u0631\u0627\u062a\u0648\u0631 / ASN\")}</span><span class=\"v\">${esc(e.asOrg || \"\")} (AS${e.asn || 0})</span>",
  "                <span class=\"k\">${L(\"Clean IPs Active\", \"\u0622\u06cc\u200c\u067e\u06cc\u200c\u0647\u0627\u06cc \u062a\u0645\u06cc\u0632\")}</span><span class=\"v\">${e.cleanIpsCount || 0}</span>",
  "                <span class=\"k\">${L(\"Proxy Locations\", \"\u0644\u0648\u06a9\u06cc\u0634\u0646\u200c\u0647\u0627\u06cc \u067e\u0631\u0648\u06a9\u0633\u06cc\")}</span><span class=\"v\">${e.proxiesCount || 0}</span>",
  "                <span class=\"k\">${L(\"Total Users\", \"\u062a\u0639\u062f\u0627\u062f \u06a9\u0627\u0631\u0628\u0631\u0627\u0646\")}</span><span class=\"v\">${e.usersTotal || 0}</span>",
  "              </div>",
  "            </div>",
  "          </div>",
  "",
  "          <div class=\"card\">",
  "            <div class=\"card-head\">",
  "              <h3>${L(\"Live Edge Speed & Jitter Test\", \"\u062a\u0633\u062a \u0633\u0631\u0639\u062a \u0648 \u067e\u06cc\u0646\u06af \u0632\u0646\u062f\u0647 \u06a9\u0644\u0648\u062f\u0641\u0644\u0631\")}</h3>",
  "              <button class=\"btn btn-sm btn-primary\" data-act=\"run-edge-speed\">${icon(\"zap\", 13)} ${L(\"Run Speed Test\", \"\u0634\u0631\u0648\u0639 \u062a\u0633\u062a \u0633\u0631\u0639\u062a\")}</button>",
  "            </div>",
  "            <div class=\"card-body stack\" style=\"gap:10px\">",
  "              <div class=\"three-col\" style=\"gap:10px\">",
  "                <div style=\"padding:10px;border-radius:10px;border:1px solid var(--border);background:var(--elevated);text-align:center\">",
  "                  <div class=\"tiny muted\">${L(\"Download\", \"\u0633\u0631\u0639\u062a \u062f\u0627\u0646\u0644\u0648\u062f\")}</div>",
  "                  <div class=\"mono\" id=\"stSpeedVal\" style=\"font-size:18px;font-weight:700;margin-top:3px\">\u2014</div>",
  "                </div>",
  "                <div style=\"padding:10px;border-radius:10px;border:1px solid var(--border);background:var(--elevated);text-align:center\">",
  "                  <div class=\"tiny muted\">${L(\"Ping\", \"\u067e\u06cc\u0646\u06af\")}</div>",
  "                  <div class=\"mono\" id=\"stPingVal\" style=\"font-size:18px;font-weight:700;color:var(--success);margin-top:3px\">\u2014</div>",
  "                </div>",
  "                <div style=\"padding:10px;border-radius:10px;border:1px solid var(--border);background:var(--elevated);text-align:center\">",
  "                  <div class=\"tiny muted\">${L(\"Jitter\", \"\u0646\u0648\u0633\u0627\u0646 (Jitter)\")}</div>",
  "                  <div class=\"mono\" id=\"stJitterVal\" style=\"font-size:18px;font-weight:700;color:var(--primary);margin-top:3px\">\u2014</div>",
  "                </div>",
  "              </div>",
  "              <div class=\"progress\"><span id=\"stProgBar\" style=\"width:0%\"></span></div>",
  "            </div>",
  "          </div>",
  "",
  "          <div class=\"card\">",
  "            <div class=\"card-head\">",
  "              <h3>${L(\"Config URI Decoder & Host Ping\", \"\u0622\u0646\u0627\u0644\u06cc\u0632\u0648\u0631 \u06a9\u0627\u0646\u0641\u06cc\u06af (VLESS / Trojan / VMess)\")}</h3>",
  "              <button class=\"btn btn-sm\" data-act=\"decode-uri\">${icon(\"search\", 13)} ${L(\"Decode & Ping\", \"\u0622\u0646\u0627\u0644\u06cc\u0632 \u0648 \u062a\u0633\u062a \u067e\u06cc\u0646\u06af\")}</button>",
  "            </div>",
  "            <div class=\"card-body stack\" style=\"gap:10px\">",
  "              <input class=\"input mono\" id=\"uriDecodeInput\" placeholder=\"vless://...  or  trojan://...  or  vmess://...\">",
  "              <div id=\"uriDecodeOut\" class=\"tiny muted\">${L(\"Paste any config link to inspect SNI, Host, Path, Fingerprint & test TCP reachability.\", \"\u0647\u0631 \u0644\u06cc\u0646\u06a9 \u06a9\u0627\u0646\u0641\u06cc\u06af\u06cc \u0631\u0627 Paste \u06a9\u0646\u06cc\u062f \u062a\u0627 SNI\u060c \u0647\u0627\u0633\u062a\u060c \u0645\u0633\u06cc\u0631\u060c \u0627\u062b\u0631\u0627\u0646\u06af\u0634\u062a \u0648 \u067e\u06cc\u0646\u06af TCP \u0622\u0646 \u0646\u0645\u0627\u06cc\u0634 \u062f\u0627\u062f\u0647 \u0634\u0648\u062f.\")}</div>",
  "            </div>",
  "          </div>",
  "",
  "          <div class=\"card\">",
  "            <div class=\"card-head\"><h3>${L(\"1-Click Account Maintenance\", \"\u067e\u0627\u06a9\u0633\u0627\u0632\u06cc \u0647\u0648\u0634\u0645\u0646\u062f \u062d\u0633\u0627\u0628\u200c\u0647\u0627\u06cc \u063a\u06cc\u0631\u0641\u0639\u0627\u0644\")}</h3></div>",
  "            <div class=\"card-body stack\">",
  "              <div class=\"tiny muted\">${L(\"Quickly remove expired or over-quota accounts to keep your KV database fast and tidy.\", \"\u062d\u0630\u0641 \u06cc\u06a9\u200c\u06a9\u0644\u06cc\u06a9 \u06a9\u0627\u0631\u0628\u0631\u0627\u0646 \u0645\u0646\u0642\u0636\u06cc \u06cc\u0627 \u062a\u0645\u0627\u0645\u200c\u062d\u062c\u0645 \u0628\u0631\u0627\u06cc \u0633\u0628\u06a9 \u0646\u06af\u0647 \u062f\u0627\u0634\u062a\u0646 \u062f\u06cc\u062a\u0627\u0628\u06cc\u0633.\")}</div>",
  "              <div class=\"row\" style=\"gap:8px;flex-wrap:wrap\">",
  "                <button class=\"btn\" data-act=\"cleanup-users\" data-mode=\"expired\">${icon(\"trash\", 13)} ${L(\"Purge Expired\", \"\u062d\u0630\u0641 \u0645\u0646\u0642\u0636\u06cc\u200c\u0647\u0627\")}</button>",
  "                <button class=\"btn\" data-act=\"cleanup-users\" data-mode=\"limited\">${icon(\"trash\", 13)} ${L(\"Purge Limited\", \"\u062d\u0630\u0641 \u062a\u0645\u0627\u0645\u200c\u062d\u062c\u0645\u200c\u0647\u0627\")}</button>",
  "                <button class=\"btn btn-danger\" data-act=\"cleanup-users\" data-mode=\"inactive\">${icon(\"trash\", 13)} ${L(\"Purge All Inactive\", \"\u062d\u0630\u0641 \u0647\u0645\u0647 \u063a\u06cc\u0631\u0641\u0639\u0627\u0644\u200c\u0647\u0627\")}</button>",
  "              </div>",
  "            </div>",
  "          </div>",
  "        </div>",
  "      </div>",
  "    </div>`;",
  "  }",
  "",
  "  async function downloadVipCard(userId) {",
  "    try {",
  "      const [uResp, lResp] = await Promise.all([api(`/api/users/${userId}`), api(`/api/users/${userId}/links`)]);",
  "      const u = uResp.user;",
  "      const qrSvg = makeQrSvg(lResp.subUrl, 190);",
  "      const qrInner = qrSvg.replace(/^<svg[^>]*>/, \"\").replace(/<\\/svg>$/, \"\");",
  "      const limitStr = u.dataLimit ? formatBytes(u.dataLimit) : \"Unlimited\";",
  "      const expStr = u.expire ? fmtDate(u.expire) : \"Never\";",
  "      const panelTitle = state.settings.panelName || \"PasarGuard Edge\";",
  "      const chan = state.settings.channelHandle || \"@tuunnel_net\";",
  "      const cardSvg = `<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 680 340\" width=\"680\" height=\"340\">",
  "        <defs>",
  "          <linearGradient id=\"cbg\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0%\" stop-color=\"#050816\"/><stop offset=\"100%\" stop-color=\"#111827\"/></linearGradient>",
  "          <linearGradient id=\"cgold\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"0\"><stop offset=\"0%\" stop-color=\"#fbbf24\"/><stop offset=\"50%\" stop-color=\"#38bdf8\"/><stop offset=\"100%\" stop-color=\"#a855f7\"/></linearGradient>",
  "        </defs>",
  "        <rect width=\"680\" height=\"340\" rx=\"22\" fill=\"url(#cbg)\"/>",
  "        <rect x=\"2\" y=\"2\" width=\"676\" height=\"336\" rx=\"20\" fill=\"none\" stroke=\"url(#cgold)\" stroke-width=\"2.5\"/>",
  "        <text x=\"36\" y=\"54\" fill=\"#fbbf24\" font-family=\"Segoe UI,Arial,sans-serif\" font-size=\"13\" font-weight=\"700\" letter-spacing=\"2\">VIP SUBSCRIPTION PASS</text>",
  "        <text x=\"36\" y=\"96\" fill=\"#ffffff\" font-family=\"Segoe UI,Arial,sans-serif\" font-size=\"30\" font-weight=\"800\">${esc(panelTitle)}</text>",
  "        <text x=\"36\" y=\"138\" fill=\"#94a3b8\" font-family=\"Segoe UI,Arial,sans-serif\" font-size=\"14\">USERNAME</text>",
  "        <text x=\"36\" y=\"164\" fill=\"#38bdf8\" font-family=\"Consolas,monospace\" font-size=\"22\" font-weight=\"700\">${esc(u.username)}</text>",
  "        <text x=\"36\" y=\"210\" fill=\"#94a3b8\" font-family=\"Segoe UI,Arial,sans-serif\" font-size=\"13\">DATA QUOTA</text>",
  "        <text x=\"36\" y=\"234\" fill=\"#f8fafc\" font-family=\"Segoe UI,Arial,sans-serif\" font-size=\"18\" font-weight=\"700\">${esc(limitStr)}</text>",
  "        <text x=\"210\" y=\"210\" fill=\"#94a3b8\" font-family=\"Segoe UI,Arial,sans-serif\" font-size=\"13\">EXPIRES</text>",
  "        <text x=\"210\" y=\"234\" fill=\"#4ade80\" font-family=\"Segoe UI,Arial,sans-serif\" font-size=\"17\" font-weight=\"700\">${esc(expStr)}</text>",
  "        <text x=\"36\" y=\"294\" fill=\"#64748b\" font-family=\"Consolas,monospace\" font-size=\"13\">Telegram: ${esc(chan)}  \u2022  Scan QR to Import</text>",
  "        <rect x=\"444\" y=\"54\" width=\"204\" height=\"204\" rx=\"16\" fill=\"#ffffff\"/>",
  "        <g transform=\"translate(451 61)\">${qrInner}</g>",
  "        <text x=\"546\" y=\"286\" text-anchor=\"middle\" fill=\"#cbd5e1\" font-family=\"Segoe UI,Arial,sans-serif\" font-size=\"12\" font-weight=\"600\">v2rayNG \u00b7 Hiddify \u00b7 Clash</text>",
  "      </svg>`;",
  "      const blob = new Blob([cardSvg], { type: \"image/svg+xml;charset=utf-8\" });",
  "      const a = document.createElement(\"a\");",
  "      a.href = URL.createObjectURL(blob);",
  "      a.download = `VIP-${u.username}.svg`;",
  "      a.click();",
  "      toast(L(\"VIP Subscription Card downloaded!\", \"\u06a9\u0627\u0631\u062a VIP \u0627\u0634\u062a\u0631\u0627\u06a9 \u062f\u0627\u0646\u0644\u0648\u062f \u0634\u062f!\"));",
  "    } catch (e) {",
  "      toast(e.message, \"error\");",
  "    }",
  "  }",
  "",
  "  const PAGES = {",
  "    dashboard: {",
  "      title: () => L(\"Dashboard\", \"\u062f\u0627\u0634\u0628\u0648\u0631\u062f\"),",
  "      sub: () => state.settings.panelTitle || \"PasarGuard Management Dashboard\",",
  "      actions: () => `<button class=\"btn\" data-act=\"quick\">${icon(\"zap\", 14)} <span>${L(\"Quick Actions\", \"\u0639\u0645\u0644\u06cc\u0627\u062a \u0633\u0631\u06cc\u0639\")}</span></button>`,",
  "      load: loadDashboard,",
  "      view: dashboardPage,",
  "      after: () => {",
  "        const ov = state.cache.overview;",
  "        if (ov) {",
  "          if (ov.settings) state.settings = { ...state.settings, ...ov.settings };",
  "          const mini = (ov.series || []).map((p) => ({ t: p.bucket, v: p.upload + p.download }));",
  "          drawArea(document.getElementById(\"miniChart\"), mini, { height: 96, labels: false });",
  "          const sc = state.settings && state.settings.scanner;",
  "          const noClean = !sc || !Array.isArray(sc.cleanIps) || sc.cleanIps.length === 0;",
  "          const isBrandNew = ov.users && ov.users.total === 0;",
  "          if (!state.settings.onboardingDone && noClean && isBrandNew && !scannerState.wizardShown) {",
  "            scannerState.wizardShown = true;",
  "            setTimeout(() => openOnboardingWizard(), 250);",
  "          }",
  "        }",
  "      },",
  "    },",
  "    users: {",
  "      title: () => L(\"Users\", \"\u06a9\u0627\u0631\u0628\u0631\u0627\u0646\"),",
  "      sub: () => L(\"Manage all proxy accounts on this panel\", \"\u0645\u062f\u06cc\u0631\u06cc\u062a \u0647\u0645\u0647 \u062d\u0633\u0627\u0628\u200c\u0647\u0627\u06cc \u067e\u0631\u0648\u06a9\u0633\u06cc \u0627\u06cc\u0646 \u067e\u0646\u0644\"),",
  "      actions: () => `<button class=\"btn\" data-act=\"export-users-csv\">${icon(\"download\", 14)} <span>${L(\"Export CSV\", \"\u062e\u0631\u0648\u062c\u06cc CSV\")}</span></button><button class=\"btn\" data-act=\"quick-trial\">${icon(\"zap\", 14)} <span>${L(\"Quick Trial\", \"\u062a\u0633\u062a \u0633\u0631\u06cc\u0639 \u06f1\u0631\u0648\u0632\u0647\")}</span></button><button class=\"btn btn-primary\" data-act=\"create-user\">${icon(\"plus\", 14)} <span>${L(\"Create User\", \"\u0627\u06cc\u062c\u0627\u062f \u06a9\u0627\u0631\u0628\u0631\")}</span></button>`,",
  "      load: loadUsers,",
  "      view: usersPage,",
  "      after: () => {",
  "        const search = document.getElementById(\"userSearch\");",
  "        if (search && state.userQuery.search) {",
  "          search.focus();",
  "          search.setSelectionRange(search.value.length, search.value.length);",
  "        }",
  "      },",
  "    },",
  "    statistics: {",
  "      title: () => L(\"Statistics\", \"\u0622\u0645\u0627\u0631\"),",
  "      sub: () => L(\"Traffic and usage analytics\", \"\u062a\u062d\u0644\u06cc\u0644 \u062a\u0631\u0627\u0641\u06cc\u06a9 \u0648 \u0645\u0635\u0631\u0641\"),",
  "      actions: () => `<button class=\"btn\" data-act=\"refresh\">${icon(\"refresh\", 14)} <span>${L(\"Refresh\", \"\u0628\u0631\u0648\u0632\u0631\u0633\u0627\u0646\u06cc\")}</span></button>`,",
  "      load: loadStats,",
  "      view: statisticsPage,",
  "    },",
  "    hosts: {",
  "      title: () => L(\"Inbounds & Hosts\", \"\u0627\u06cc\u0646\u0628\u0627\u0646\u062f\u0647\u0627 \u0648 \u0647\u0627\u0633\u062a\u200c\u0647\u0627\"),",
  "      sub: () => L(\"Dedicated fast-connect 0-RTT endpoints published in subscriptions\", \"\u0627\u06cc\u0646\u0628\u0627\u0646\u062f\u0647\u0627\u06cc \u0627\u062e\u062a\u0635\u0627\u0635\u06cc \u067e\u0631\u0633\u0631\u0639\u062a 0-RTT \u062f\u0631 \u0644\u06cc\u0646\u06a9 \u0627\u0634\u062a\u0631\u0627\u06a9\"),",
  "      actions: () => `<button class=\"btn\" data-act=\"sync-domain\">${icon(\"refresh\", 14)} <span>${L(\"Sync Domain\", \"\u0647\u0645\u06af\u0627\u0645\u200c\u0633\u0627\u0632\u06cc \u062f\u0627\u0645\u0646\u0647\")}</span></button>",
  "        <button class=\"btn\" data-act=\"add-fast-inbound\">${icon(\"zap\", 14)} <span>${L(\"Fast Inbound\", \"\u0627\u06cc\u0646\u0628\u0627\u0646\u062f \u0633\u0631\u06cc\u0639\")}</span></button>",
  "        <button class=\"btn\" data-act=\"quick-add-clean-ip\">${icon(\"radar\", 14)} <span>${L(\"Add Clean IP\", \"\u0627\u0641\u0632\u0648\u062f\u0646 \u0622\u06cc\u200c\u067e\u06cc \u062a\u0645\u06cc\u0632\")}</span></button>",
  "        <button class=\"btn btn-primary\" data-act=\"add-host\">${icon(\"plus\", 14)} <span>${L(\"Add host\", \"\u0627\u0641\u0632\u0648\u062f\u0646 \u0647\u0627\u0633\u062a\")}</span></button>`,",
  "      load: () => loadResource(\"hosts\"),",
  "      view: hostsPage,",
  "    },",
  "    scanner: {",
  "      title: () => L(\"IP Scanner\", \"\u0627\u0633\u06a9\u0646\u0631 \u0647\u0648\u0634\u0645\u0646\u062f \u0622\u06cc\u200c\u067e\u06cc\"),",
  "      sub: () => L(\"Scan clean Cloudflare edge IPs and inject them into user configs with one click\", \"\u0627\u0633\u06a9\u0646 \u0622\u06cc\u200c\u067e\u06cc \u062a\u0645\u06cc\u0632 \u06a9\u0644\u0648\u062f\u0641\u0644\u0631 \u0648 \u0627\u0641\u0632\u0648\u062f\u0646 \u06cc\u06a9\u200c\u06a9\u0644\u06cc\u06a9 \u0628\u0647 \u06a9\u0627\u0646\u0641\u06cc\u06af \u0647\u0645\u0647 \u06a9\u0627\u0631\u0628\u0631\u0627\u0646\"),",
  "      actions: () => `<button class=\"btn\" data-act=\"quick-add-clean-ip\">${icon(\"plus\", 14)} <span>${L(\"Manual Add IP\", \"\u0627\u0641\u0632\u0648\u062f\u0646 \u062f\u0633\u062a\u06cc\")}</span></button>",
  "        <button class=\"btn btn-primary\" data-act=\"start-scan\">${icon(\"radar\", 14)} <span>${L(\"Auto Scan\", \"\u0634\u0631\u0648\u0639 \u0627\u0633\u06a9\u0646\")}</span></button>`,",
  "      load: loadScanner,",
  "      view: scannerPage,",
  "    },",
  "    proxies: {",
  "      title: () => L(\"External Proxy\", \"\u067e\u0631\u0648\u06a9\u0633\u06cc \u062e\u0627\u0631\u062c\u06cc\"),",
  "      sub: () => L(\"Auto-detect SOCKS5, HTTP CONNECT & Cloudflare ProxyIP with live test before save\", \"\u062a\u0634\u062e\u06cc\u0635 \u062e\u0648\u062f\u06a9\u0627\u0631 SOCKS5\u060c HTTP \u0648 ProxyIP \u0647\u0645\u0631\u0627\u0647 \u0628\u0627 \u062a\u0633\u062a \u0632\u0646\u062f\u0647 \u0642\u0628\u0644 \u0627\u0632 \u0630\u062e\u06cc\u0631\u0647 \u0648 \u062a\u0633\u062a \u06af\u0631\u0648\u0647\u06cc\"),",
  "      actions: () => `<button class=\"btn\" data-act=\"toggle-auto-heal\">${icon(\"shieldCheck\", 14)} <span>${state.settings.proxyAutoHeal ? L(\"Auto-Heal: ON\", \"\u062a\u0633\u062a \u062e\u0648\u062f\u06a9\u0627\u0631: \u0631\u0648\u0634\u0646\") : L(\"Auto-Heal: OFF\", \"\u062a\u0633\u062a \u062e\u0648\u062f\u06a9\u0627\u0631: \u062e\u0627\u0645\u0648\u0634\")}</span></button><button class=\"btn\" data-act=\"test-all-proxies\">${icon(\"zap\", 14)} <span>${L(\"Ping All\", \"\u062a\u0633\u062a \u0647\u0645\u0647\")}</span></button>",
  "        <button class=\"btn\" data-act=\"toggle-px-bulk\">${icon(\"bulk\", 14)} <span>${L(\"Bulk Check\", \"\u062a\u0633\u062a \u06af\u0631\u0648\u0647\u06cc\")}</span></button>",
  "        <button class=\"btn btn-primary\" data-act=\"toggle-px-add\">${icon(\"plus\", 14)} <span>${L(\"Add Proxy\", \"\u0627\u0641\u0632\u0648\u062f\u0646 \u067e\u0631\u0648\u06a9\u0633\u06cc\")}</span></button>`,",
  "      load: loadProxies,",
  "      view: proxiesPage,",
  "    },",
  "    suggest: {",
  "      title: () => L(\"Suggest & Free Proxy Sources\", \"\u0645\u0646\u0627\u0628\u0639 \u067e\u0631\u0648\u06a9\u0633\u06cc \u0648 \u0627\u0628\u0632\u0627\u0631\u0647\u0627\u06cc \u067e\u06cc\u0634\u0646\u0647\u0627\u062f\u06cc\"),",
  "      sub: () => L(\"Curated free proxy lists, ProxyIP dorks, clients and scanners\", \"\u0633\u0627\u06cc\u062a\u200c\u0647\u0627\u06cc \u0645\u0631\u062c\u0639 \u067e\u0631\u0648\u06a9\u0633\u06cc \u0631\u0627\u06cc\u06af\u0627\u0646\u060c \u06a9\u0648\u0626\u0631\u06cc\u200c\u0647\u0627\u06cc FOFA/Shodan\u060c \u06a9\u0644\u0627\u06cc\u0646\u062a\u200c\u0647\u0627 \u0648 \u0627\u0633\u06a9\u0646\u0631\u0647\u0627\"),",
  "      load: async () => ({}),",
  "      view: suggestPage,",
  "    },",
  "    channelbot: {",
  "      title: () => L(\"Telegram Channel Bot\", \"\u0631\u0628\u0627\u062a \u0627\u062e\u062a\u0635\u0627\u0635\u06cc \u06a9\u0627\u0646\u0627\u0644\"),",
  "      sub: () => L(\"Auto-create accounts, publish QR + glass buttons to your channel & replace previous users\", \"\u0633\u0627\u062e\u062a \u0648 \u0627\u0631\u0633\u0627\u0644 \u062e\u0648\u062f\u06a9\u0627\u0631 \u06a9\u0627\u0646\u0641\u06cc\u06af + QR + \u062f\u06a9\u0645\u0647 \u0634\u06cc\u0634\u0647\u200c\u0627\u06cc \u062f\u0631 \u06a9\u0627\u0646\u0627\u0644 (\u0645\u062c\u0632\u0627 \u0627\u0632 \u0631\u0628\u0627\u062a \u0647\u0634\u062f\u0627\u0631)\"),",
  "      actions: () => `<button class=\"btn\" data-act=\"cb-test\">${icon(\"zap\", 14)} <span>${L(\"Test Bot\", \"\u062a\u0633\u062a \u0631\u0628\u0627\u062a\")}</span></button>",
  "        <button class=\"btn btn-primary\" data-act=\"cb-run\">${icon(\"rocket\", 14)} <span>${L(\"Publish Now\", \"\u0627\u0631\u0633\u0627\u0644 \u0641\u0648\u0631\u06cc\")}</span></button>`,",
  "      load: loadChannelBot,",
  "      view: channelBotPage,",
  "    },",
  "    routing: {",
  "      title: () => L(\"Routing & Anti-DPI Shield\", \"\u0645\u0633\u06cc\u0631\u06cc\u0627\u0628\u06cc \u0647\u0648\u0634\u0645\u0646\u062f \u0648 \u0633\u067e\u0631 \u0636\u062f\u062a\u0628\u0644\u06cc\u063a\"),",
  "      sub: () => L(\"Iran bypass, AdBlock, QUIC blocker, custom DNS & Chain Static IP\", \"\u062f\u0648\u0631 \u0632\u062f\u0646 \u0627\u06cc\u0631\u0627\u0646\u060c \u0645\u0633\u062f\u0648\u062f\u0633\u0627\u0632\u06cc \u062a\u0628\u0644\u06cc\u063a\u0627\u062a \u0648 QUIC\u060c DNS \u0627\u0645\u0646 \u0648 \u067e\u0631\u0648\u06a9\u0633\u06cc \u0632\u0646\u062c\u06cc\u0631\u0647\u200c\u0627\u06cc \u0622\u06cc\u200c\u067e\u06cc \u062b\u0627\u0628\u062a\"),",
  "      actions: () => `<button class=\"btn btn-primary\" data-act=\"save-routing\">${icon(\"check\", 14)} <span>${L(\"Save Rules\", \"\u0630\u062e\u06cc\u0631\u0647 \u0642\u0648\u0627\u0646\u06cc\u0646\")}</span></button>`,",
  "      load: loadRouting,",
  "      view: routingPage,",
  "    },",
  "    warp: {",
  "      title: () => L(\"WARP & AmneziaWG Pro\", \"\u0648\u0627\u0631\u067e \u067e\u0631\u0648 \u0648 AmneziaWG\"),",
  "      sub: () => L(\"Noise-injected WireGuard & AmneziaWG anti-DPI generator\", \"\u062a\u0648\u0644\u06cc\u062f\u06a9\u0646\u0646\u062f\u0647 \u06a9\u0627\u0646\u0641\u06cc\u06af \u0648\u0627\u0631\u067e \u0648 AmneziaWG \u0628\u0627 \u0646\u0648\u06cc\u0632 \u0636\u062f \u0641\u06cc\u0644\u062a\u0631\u06cc\u0646\u06af\"),",
  "      actions: () => `<button class=\"btn btn-primary\" data-act=\"save-warp\">${icon(\"check\", 14)} <span>${L(\"Save WARP\", \"\u0630\u062e\u06cc\u0631\u0647 \u0648\u0627\u0631\u067e\")}</span></button>`,",
  "      load: loadWarp,",
  "      view: warpPage,",
  "    },",
  "    tools: {",
  "      title: () => L(\"Edge Diagnostics & Toolkit\", \"\u0627\u0628\u0632\u0627\u0631\u0647\u0627\u06cc \u0639\u06cc\u0628\u200c\u06cc\u0627\u0628\u06cc \u0648 \u0634\u0628\u06cc\u0647\u200c\u0633\u0627\u0632\"),",
  "      sub: () => L(\"Live Cloudflare Edge inspector, subscription simulator & account cleaner\", \"\u0628\u0631\u0631\u0633\u06cc \u0632\u0646\u062f\u0647 \u0646\u0648\u062f \u06a9\u0644\u0648\u062f\u0641\u0644\u0631\u060c \u0634\u0628\u06cc\u0647\u200c\u0633\u0627\u0632 \u062e\u0631\u0648\u062c\u06cc \u0627\u0634\u062a\u0631\u0627\u06a9 \u0648 \u067e\u0627\u06a9\u0633\u0627\u0632\u06cc \u062e\u0648\u062f\u06a9\u0627\u0631 \u06a9\u0627\u0631\u0628\u0631\u0627\u0646\"),",
  "      load: loadTools,",
  "      view: toolsPage,",
  "    },",
  "    groups: {",
  "      title: () => L(\"Groups\", \"\u06af\u0631\u0648\u0647\u200c\u0647\u0627\"),",
  "      sub: () => L(\"Organize users and bind them to inbounds\", \"\u0633\u0627\u0632\u0645\u0627\u0646\u200c\u062f\u0647\u06cc \u06a9\u0627\u0631\u0628\u0631\u0627\u0646 \u0648 \u0627\u062a\u0635\u0627\u0644 \u0628\u0647 inbound\"),",
  "      actions: () => `<button class=\"btn btn-primary\" data-act=\"add-group\">${icon(\"plus\", 14)} <span>${L(\"Add group\", \"\u0627\u0641\u0632\u0648\u062f\u0646 \u06af\u0631\u0648\u0647\")}</span></button>`,",
  "      load: () => loadResource(\"groups\"),",
  "      view: groupsPage,",
  "    },",
  "    admins: {",
  "      title: () => L(\"Admins\", \"\u0645\u062f\u06cc\u0631\u0627\u0646\"),",
  "      sub: () => L(\"Panel operators and permissions\", \"\u0627\u067e\u0631\u0627\u062a\u0648\u0631\u0647\u0627\u06cc \u067e\u0646\u0644 \u0648 \u062f\u0633\u062a\u0631\u0633\u06cc\u200c\u0647\u0627\"),",
  "      actions: () => `<button class=\"btn btn-primary\" data-act=\"add-admin\">${icon(\"plus\", 14)} <span>${L(\"Add admin\", \"\u0627\u0641\u0632\u0648\u062f\u0646 \u0645\u062f\u06cc\u0631\")}</span></button>`,",
  "      load: async () => (await api(\"/api/admins\")).admins,",
  "      view: adminsPage,",
  "    },",
  "    nodes: {",
  "      title: () => L(\"Nodes\", \"\u0646\u0648\u062f\u0647\u0627\"),",
  "      sub: () => L(\"Edge and relay infrastructure\", \"\u0632\u06cc\u0631\u0633\u0627\u062e\u062a \u0644\u0628\u0647 \u0648 \u0631\u0644\u0647\"),",
  "      actions: () => `<button class=\"btn btn-primary\" data-act=\"add-node\">${icon(\"plus\", 14)} <span>${L(\"Add node\", \"\u0627\u0641\u0632\u0648\u062f\u0646 \u0646\u0648\u062f\")}</span></button>`,",
  "      load: () => loadResource(\"nodes\"),",
  "      view: nodesPage,",
  "    },",
  "    templates: {",
  "      title: () => L(\"Templates\", \"\u0642\u0627\u0644\u0628\u200c\u0647\u0627\"),",
  "      sub: () => L(\"Reusable plans for creating users\", \"\u067e\u0644\u0646\u200c\u0647\u0627\u06cc \u0622\u0645\u0627\u062f\u0647 \u0628\u0631\u0627\u06cc \u0627\u06cc\u062c\u0627\u062f \u06a9\u0627\u0631\u0628\u0631\"),",
  "      actions: () => `<button class=\"btn btn-primary\" data-act=\"add-template\">${icon(\"plus\", 14)} <span>${L(\"Add template\", \"\u0627\u0641\u0632\u0648\u062f\u0646 \u0642\u0627\u0644\u0628\")}</span></button>`,",
  "      load: () => loadResource(\"templates\"),",
  "      view: templatesPage,",
  "    },",
  "    bulk: {",
  "      title: () => L(\"Bulk\", \"\u0639\u0645\u0644\u06cc\u0627\u062a \u06af\u0631\u0648\u0647\u06cc\"),",
  "      sub: () => L(\"Create and manage many users at once\", \"\u0627\u06cc\u062c\u0627\u062f \u0648 \u0645\u062f\u06cc\u0631\u06cc\u062a \u0647\u0645\u200c\u0632\u0645\u0627\u0646 \u0686\u0646\u062f\u06cc\u0646 \u06a9\u0627\u0631\u0628\u0631\"),",
  "      load: async () => ({}),",
  "      view: bulkPage,",
  "    },",
  "    settings: {",
  "      title: () => L(\"Settings\", \"\u062a\u0646\u0638\u06cc\u0645\u0627\u062a\"),",
  "      sub: () => L(\"Panel, subscription and security settings\", \"\u062a\u0646\u0638\u06cc\u0645\u0627\u062a \u067e\u0646\u0644\u060c \u0627\u0634\u062a\u0631\u0627\u06a9 \u0648 \u0627\u0645\u0646\u06cc\u062a\"),",
  "      load: loadSettings,",
  "      view: settingsPage,",
  "    },",
  "  };",
  "",
  "  function route() {",
  "    const hash = (location.hash || \"#/dashboard\").replace(/^#\\/?/, \"\").split(\"?\")[0];",
  "    return PAGES[hash] ? hash : \"dashboard\";",
  "  }",
  "",
  "  let currentData = null;",
  "",
  "  async function render() {",
  "    state.page = route();",
  "    const page = PAGES[state.page];",
  "    root.innerHTML = `<div class=\"layout\">${sidebar()}<div class=\"nav-overlay\" data-act=\"toggle-nav\"></div>",
  "      <div class=\"main\">",
  "        ${topbar(page.title(), page.sub(), `${themeActions()}${page.actions ? page.actions() : \"\"}`)}",
  "        <div class=\"content\" id=\"content\">",
  "          <div class=\"stack\">",
  "            <div class=\"skeleton\" style=\"height:120px\"></div>",
  "            <div class=\"skeleton\" style=\"height:320px\"></div>",
  "          </div>",
  "        </div>",
  "      </div>",
  "    </div>`;",
  "    try {",
  "      currentData = await page.load();",
  "      const content = document.getElementById(\"content\");",
  "      content.innerHTML = page.view(currentData);",
  "      if (page.after) page.after();",
  "      if (state.cache.counts) {",
  "        const badge = document.querySelector('.nav-item[data-page=\"users\"] .nav-count');",
  "        if (badge) badge.textContent = state.cache.counts.total;",
  "      }",
  "    } catch (error) {",
  "      document.getElementById(\"content\").innerHTML = `<div class=\"card card-pad\"><div class=\"empty\">${icon(\"alert\", 32)}<strong>${L(\"Something went wrong\", \"\u062e\u0637\u0627\u06cc\u06cc \u0631\u062e \u062f\u0627\u062f\")}</strong><span>${esc(error.message)}</span></div></div>`;",
  "    }",
  "    document.body.classList.remove(\"nav-open\");",
  "  }",
  "",
  "  function findUser(id) {",
  "    const list = (state.cache.users && state.cache.users.users) || [];",
  "    return list.find((u) => u.id === id);",
  "  }",
  "",
  "  async function applyBulk(status, action, days) {",
  "    const data = await api(`/api/users?status=${status}&limit=100`);",
  "    const ids = data.users.map((u) => u.id);",
  "    if (!ids.length) return toast(L(\"No users matched\", \"\u06a9\u0627\u0631\u0628\u0631\u06cc \u0645\u0637\u0627\u0628\u0642 \u0646\u0628\u0648\u062f\"), \"error\");",
  "    await api(\"/api/users/bulk\", { method: \"POST\", body: JSON.stringify({ ids, action, days }) });",
  "    toast(L(`Applied to ${ids.length} users`, `\u0631\u0648\u06cc ${ids.length} \u06a9\u0627\u0631\u0628\u0631 \u0627\u0639\u0645\u0627\u0644 \u0634\u062f`));",
  "    render();",
  "  }",
  "",
  "  document.addEventListener(\"click\", async (event) => {",
  "    if (event.target.closest(\".menu-item\") || event.target.closest('[data-act=\"row-menu\"]') || !event.target.closest(\".dropdown\")) {",
  "      document.querySelectorAll(\".menu\").forEach((m) => (m.hidden = true));",
  "    }",
  "    const target = event.target.closest(\"[data-act]\");",
  "    if (!target) return;",
  "    const act = target.dataset.act;",
  "    const id = target.dataset.id;",
  "    const user = id ? findUser(id) : null;",
  "",
  "    switch (act) {",
  "      case \"nav\":",
  "        location.hash = `#/${target.dataset.page}`;",
  "        return;",
  "      case \"toggle-nav\":",
  "        document.body.classList.toggle(\"nav-open\");",
  "        return;",
  "      case \"theme\":",
  "        state.theme = state.theme === \"dark\" ? \"light\" : \"dark\";",
  "        document.documentElement.dataset.theme = state.theme;",
  "        localStorage.setItem(\"pg_theme\", state.theme);",
  "        render();",
  "        return;",
  "      case \"lang\":",
  "        state.lang = isFa() ? \"en\" : \"fa\";",
  "        document.cookie = `pg_lang=${state.lang}; path=/; max-age=31536000`;",
  "        location.reload();",
  "        return;",
  "      case \"quick\":",
  "        quickActions();",
  "        return;",
  "      case \"refresh\":",
  "        toast(L(\"Refreshing\u2026\", \"\u062f\u0631 \u062d\u0627\u0644 \u0628\u0631\u0648\u0632\u0631\u0633\u0627\u0646\u06cc\u2026\"));",
  "        render();",
  "        return;",
  "      case \"create-user\":",
  "        openUserDialog(null);",
  "        return;",
  "      case \"edit-user\":",
  "        if (user) openUserDialog(user);",
  "        return;",
  "      case \"user-links\":",
  "        if (user) openUserLinks(user);",
  "        return;",
  "      case \"copy-sub\":",
  "        if (user) copyText(`${location.origin}/${state.settings.subPath || \"sub\"}/${user.subToken}`);",
  "        return;",
  "      case \"row-menu\": {",
  "        const menu = target.parentElement.querySelector(\".menu\");",
  "        document.querySelectorAll(\".menu\").forEach((m) => {",
  "          if (m !== menu) m.hidden = true;",
  "        });",
  "        if (menu) menu.hidden = !menu.hidden;",
  "        return;",
  "      }",
  "      case \"reset-user\": {",
  "        if (user && (await confirmDialog(L(\"Reset usage\", \"\u0631\u06cc\u0633\u062a \u0645\u0635\u0631\u0641\"), L(`Reset traffic counters for <b>${esc(user.username)}</b>?`, `\u0634\u0645\u0627\u0631\u0646\u062f\u0647 \u062a\u0631\u0627\u0641\u06cc\u06a9 <b>${esc(user.username)}</b> \u0635\u0641\u0631 \u0634\u0648\u062f\u061f`), L(\"Reset\", \"\u0631\u06cc\u0633\u062a\"), false))) {",
  "          try {",
  "            await api(`/api/users/${id}/reset`, { method: \"POST\" });",
  "            toast(L(\"Usage reset\", \"\u0645\u0635\u0631\u0641 \u0631\u06cc\u0633\u062a \u0634\u062f\"));",
  "            render();",
  "          } catch (error) {",
  "            toast(error.message, \"error\");",
  "          }",
  "        }",
  "        return;",
  "      }",
  "      case \"revoke-user\": {",
  "        if (user && (await confirmDialog(L(\"Revoke credentials\", \"\u0627\u0628\u0637\u0627\u0644 \u062f\u0633\u062a\u0631\u0633\u06cc\"), L(\"Generate new UUID, password and subscription token? Existing configs will stop working.\", \"\u0634\u0646\u0627\u0633\u0647\u060c \u0631\u0645\u0632 \u0648 \u0644\u06cc\u0646\u06a9 \u0627\u0634\u062a\u0631\u0627\u06a9 \u062c\u062f\u06cc\u062f \u0634\u0648\u062f\u061f \u06a9\u0627\u0646\u0641\u06cc\u06af\u200c\u0647\u0627\u06cc \u0641\u0639\u0644\u06cc \u0642\u0637\u0639 \u0645\u06cc\u200c\u0634\u0648\u0646\u062f.\"), L(\"Revoke\", \"\u0627\u0628\u0637\u0627\u0644\")))) {",
  "          try {",
  "            await api(`/api/users/${id}/revoke`, { method: \"POST\" });",
  "            toast(L(\"Credentials revoked\", \"\u062f\u0633\u062a\u0631\u0633\u06cc \u0627\u0628\u0637\u0627\u0644 \u0634\u062f\"));",
  "            render();",
  "          } catch (error) {",
  "            toast(error.message, \"error\");",
  "          }",
  "        }",
  "        return;",
  "      }",
  "      case \"toggle-user\": {",
  "        if (!user) return;",
  "        try {",
  "          await api(`/api/users/${id}/status`, { method: \"POST\", body: JSON.stringify({ status: target.dataset.status }) });",
  "          toast(L(\"Status updated\", \"\u0648\u0636\u0639\u06cc\u062a \u0628\u0647\u200c\u0631\u0648\u0632\u0631\u0633\u0627\u0646\u06cc \u0634\u062f\"));",
  "          render();",
  "        } catch (error) {",
  "          toast(error.message, \"error\");",
  "        }",
  "        return;",
  "      }",
  "      case \"delete-user\": {",
  "        if (user && (await confirmDialog(L(\"Delete user\", \"\u062d\u0630\u0641 \u06a9\u0627\u0631\u0628\u0631\"), L(`Delete <b>${esc(user.username)}</b> permanently?`, `<b>${esc(user.username)}</b> \u0628\u0631\u0627\u06cc \u0647\u0645\u06cc\u0634\u0647 \u062d\u0630\u0641 \u0634\u0648\u062f\u061f`), L(\"Delete\", \"\u062d\u0630\u0641\")))) {",
  "          try {",
  "            await api(`/api/users/${id}`, { method: \"DELETE\" });",
  "            toast(L(\"User deleted\", \"\u06a9\u0627\u0631\u0628\u0631 \u062d\u0630\u0641 \u0634\u062f\"));",
  "            render();",
  "          } catch (error) {",
  "            toast(error.message, \"error\");",
  "          }",
  "        }",
  "        return;",
  "      }",
  "      case \"page\":",
  "        state.userQuery.page = Number(target.dataset.page) || 1;",
  "        render();",
  "        return;",
  "      case \"sync-domain\": {",
  "        try {",
  "          const r = await api(\"/api/hosts/sync-domain\", { method: \"POST\" });",
  "          toast(L(`Synced ${r.updated} inbounds to ${r.host}`, `${r.updated} \u0627\u06cc\u0646\u0628\u0627\u0646\u062f \u0628\u0627 ${r.host} \u0647\u0645\u06af\u0627\u0645 \u0634\u062f`));",
  "          render();",
  "        } catch (error) {",
  "          toast(error.message, \"error\");",
  "        }",
  "        return;",
  "      }",
  "      case \"add-fast-inbound\": {",
  "        try {",
  "          await api(\"/api/hosts\", {",
  "            method: \"POST\",",
  "            body: JSON.stringify({",
  "              remark: `Fast VLESS 0-RTT (${location.hostname})`,",
  "              address: location.hostname,",
  "              port: 443,",
  "              protocol: \"vless\",",
  "              sni: location.hostname,",
  "              hostHeader: location.hostname,",
  "              path: \"/vless-ws?ed=2560\",",
  "              alpn: \"h2,http/1.1\",",
  "              fingerprint: \"chrome\",",
  "              groupId: \"standard\",",
  "            }),",
  "          });",
  "          toast(L(\"Dedicated Fast 0-RTT Inbound created\", \"\u0627\u06cc\u0646\u0628\u0627\u0646\u062f \u0627\u062e\u062a\u0635\u0627\u0635\u06cc \u067e\u0631\u0633\u0631\u0639\u062a \u0633\u0627\u062e\u062a\u0647 \u0634\u062f\"));",
  "          render();",
  "        } catch (error) {",
  "          toast(error.message, \"error\");",
  "        }",
  "        return;",
  "      }",
  "      case \"add-host\":",
  "        openHostDialog(null);",
  "        return;",
  "      case \"edit-host\": {",
  "        const hosts = state.cache.hosts || [];",
  "        openHostDialog(hosts.find((h) => h.id === id));",
  "        return;",
  "      }",
  "      case \"delete-host\": {",
  "        if (await confirmDialog(L(\"Delete host\", \"\u062d\u0630\u0641 \u0647\u0627\u0633\u062a\"), L(\"Remove this host from subscriptions?\", \"\u0627\u06cc\u0646 \u0647\u0627\u0633\u062a \u0627\u0632 \u0627\u0634\u062a\u0631\u0627\u06a9\u200c\u0647\u0627 \u062d\u0630\u0641 \u0634\u0648\u062f\u061f\"), L(\"Delete\", \"\u062d\u0630\u0641\"))) {",
  "          try {",
  "            await api(`/api/hosts/${id}`, { method: \"DELETE\" });",
  "            toast(L(\"Host deleted\", \"\u0647\u0627\u0633\u062a \u062d\u0630\u0641 \u0634\u062f\"));",
  "            render();",
  "          } catch (error) {",
  "            toast(error.message, \"error\");",
  "          }",
  "        }",
  "        return;",
  "      }",
  "      case \"add-group\":",
  "        openGroupDialog();",
  "        return;",
  "      case \"delete-group\": {",
  "        if (await confirmDialog(L(\"Delete group\", \"\u062d\u0630\u0641 \u06af\u0631\u0648\u0647\"), L(\"Users in this group keep their settings.\", \"\u06a9\u0627\u0631\u0628\u0631\u0627\u0646 \u0627\u06cc\u0646 \u06af\u0631\u0648\u0647 \u062a\u0646\u0638\u06cc\u0645\u0627\u062a \u062e\u0648\u062f \u0631\u0627 \u0627\u0632 \u062f\u0633\u062a \u0646\u0645\u06cc\u200c\u062f\u0647\u0646\u062f.\"), L(\"Delete\", \"\u062d\u0630\u0641\"))) {",
  "          try {",
  "            await api(`/api/groups/${id}`, { method: \"DELETE\" });",
  "            render();",
  "          } catch (error) {",
  "            toast(error.message, \"error\");",
  "          }",
  "        }",
  "        return;",
  "      }",
  "      case \"add-admin\":",
  "        openAdminDialog();",
  "        return;",
  "      case \"toggle-admin\": {",
  "        try {",
  "          const admins = (await api(\"/api/admins\")).admins;",
  "          const admin = admins.find((a) => a.id === id);",
  "          await api(`/api/admins/${id}`, { method: \"PATCH\", body: JSON.stringify({ isActive: !admin.isActive }) });",
  "          render();",
  "        } catch (error) {",
  "          toast(error.message, \"error\");",
  "        }",
  "        return;",
  "      }",
  "      case \"delete-admin\": {",
  "        if (await confirmDialog(L(\"Delete admin\", \"\u062d\u0630\u0641 \u0645\u062f\u06cc\u0631\"), L(\"Revoke this admin account?\", \"\u0627\u06cc\u0646 \u062d\u0633\u0627\u0628 \u0645\u062f\u06cc\u0631 \u062d\u0630\u0641 \u0634\u0648\u062f\u061f\"), L(\"Delete\", \"\u062d\u0630\u0641\"))) {",
  "          try {",
  "            await api(`/api/admins/${id}`, { method: \"DELETE\" });",
  "            toast(L(\"Admin deleted\", \"\u0645\u062f\u06cc\u0631 \u062d\u0630\u0641 \u0634\u062f\"));",
  "            render();",
  "          } catch (error) {",
  "            toast(error.message, \"error\");",
  "          }",
  "        }",
  "        return;",
  "      }",
  "      case \"add-node\":",
  "        openNodeDialog();",
  "        return;",
  "      case \"delete-node\": {",
  "        if (await confirmDialog(L(\"Remove node\", \"\u062d\u0630\u0641 \u0646\u0648\u062f\"), L(\"Remove this node?\", \"\u0627\u06cc\u0646 \u0646\u0648\u062f \u062d\u0630\u0641 \u0634\u0648\u062f\u061f\"), L(\"Remove\", \"\u062d\u0630\u0641\"))) {",
  "          try {",
  "            await api(`/api/nodes/${id}`, { method: \"DELETE\" });",
  "            render();",
  "          } catch (error) {",
  "            toast(error.message, \"error\");",
  "          }",
  "        }",
  "        return;",
  "      }",
  "      case \"add-template\":",
  "        openTemplateDialog();",
  "        return;",
  "      case \"delete-template\": {",
  "        if (await confirmDialog(L(\"Delete template\", \"\u062d\u0630\u0641 \u0642\u0627\u0644\u0628\"), L(\"Remove this template?\", \"\u0627\u06cc\u0646 \u0642\u0627\u0644\u0628 \u062d\u0630\u0641 \u0634\u0648\u062f\u061f\"), L(\"Delete\", \"\u062d\u0630\u0641\"))) {",
  "          try {",
  "            await api(`/api/templates/${id}`, { method: \"DELETE\" });",
  "            render();",
  "          } catch (error) {",
  "            toast(error.message, \"error\");",
  "          }",
  "        }",
  "        return;",
  "      }",
  "      case \"stats-range\":",
  "        state.statsRange = target.dataset.range;",
  "        render();",
  "        return;",
  "      case \"bulk-create\": {",
  "        const text = document.getElementById(\"bulkText\").value;",
  "        const lines = text.split(\"\\n\").map((l) => l.trim()).filter(Boolean);",
  "        if (!lines.length) return toast(L(\"Add at least one line\", \"\u062d\u062f\u0627\u0642\u0644 \u06cc\u06a9 \u062e\u0637 \u0648\u0627\u0631\u062f \u06a9\u0646\u06cc\u062f\"), \"error\");",
  "        try {",
  "          const result = await api(\"/api/users\", { method: \"POST\", body: JSON.stringify({ bulk: lines }) });",
  "          toast(L(`Created ${result.created} users`, `${result.created} \u06a9\u0627\u0631\u0628\u0631 \u0627\u06cc\u062c\u0627\u062f \u0634\u062f`));",
  "          if (result.errors && result.errors.length) toast(result.errors[0], \"error\");",
  "          render();",
  "        } catch (error) {",
  "          toast(error.message, \"error\");",
  "        }",
  "        return;",
  "      }",
  "      case \"bulk-apply\": {",
  "        const status = document.getElementById(\"bulkStatus\").value;",
  "        const action = document.getElementById(\"bulkAction\").value;",
  "        const days = Number(document.getElementById(\"bulkDays\").value) || 30;",
  "        if (await confirmDialog(L(\"Apply bulk action\", \"\u0627\u0639\u0645\u0627\u0644 \u0639\u0645\u0644\u06cc\u0627\u062a \u06af\u0631\u0648\u0647\u06cc\"), L(`Apply <b>${action}</b> to all <b>${status}</b> users?`, `<b>${action}</b> \u0631\u0648\u06cc \u0647\u0645\u0647 \u06a9\u0627\u0631\u0628\u0631\u0627\u0646 <b>${status}</b> \u0627\u0639\u0645\u0627\u0644 \u0634\u0648\u062f\u061f`), L(\"Apply\", \"\u0627\u0639\u0645\u0627\u0644\"))) {",
  "          try {",
  "            await applyBulk(status, action, days);",
  "          } catch (error) {",
  "            toast(error.message, \"error\");",
  "          }",
  "        }",
  "        return;",
  "      }",
  "      case \"save-settings\": {",
  "        const q = (sel) => document.querySelector(sel).value;",
  "        try {",
  "          await api(\"/api/settings\", {",
  "            method: \"PATCH\",",
  "            body: JSON.stringify({",
  "              panelName: q(\"#sName\"),",
  "              panelTitle: q(\"#sTitle\"),",
  "              subPath: q(\"#sSubPath\"),",
  "              subDomain: q(\"#sSubDomain\"),",
  "              defaultProtocol: q(\"#sProtocol\"),",
  "              proxyIp: q(\"#sProxyIp\"),",
  "              echEnabled: !!document.getElementById(\"sEchOn\")?.classList.contains(\"on\"),",
  "              echConfig: q(\"#sEchConfig\"),",
  "              fragment: {",
  "                enabled: true,",
  "                packets: q(\"#sFragPackets\"),",
  "                length: q(\"#sFragLen\"),",
  "                interval: q(\"#sFragInt\")",
  "              },",
  "              subNotice: q(\"#sSubNotice\"),",
  "              subUpdateHours: Number(q(\"#sSubHours\")) || 12,",
  "              mergeEnabled: !!document.getElementById(\"sMergeOn\")?.classList.contains(\"on\"),",
  "              mergeLinks: q(\"#sMergeLinks\"),",
  "              telegramBot: q(\"#sTgBot\"),",
  "              telegramChatId: q(\"#sTgChat\"),",
  "              telegramAlerts: {",
  "                onLogin: !!document.getElementById(\"tgOnLogin\")?.classList.contains(\"on\"),",
  "                onLoginFail: !!document.getElementById(\"tgOnFail\")?.classList.contains(\"on\"),",
  "                onUserCreate: !!document.getElementById(\"tgOnUser\")?.classList.contains(\"on\")",
  "              },",
  "              stealth: {",
  "                enabled: !!document.getElementById(\"sStealthOn\")?.classList.contains(\"on\"),",
  "                secretPath: q(\"#sStealthPath\") || \"/admin-edge\",",
  "                decoyMode: q(\"#sDecoyMode\") || \"cloud-status\",",
  "                decoyUrl: q(\"#sDecoyUrl\") || \"https://example.com\"",
  "              }",
  "            }),",
  "          });",
  "          toast(L(\"Settings saved\", \"\u062a\u0646\u0638\u06cc\u0645\u0627\u062a \u0630\u062e\u06cc\u0631\u0647 \u0634\u062f\"));",
  "          render();",
  "        } catch (error) {",
  "          toast(error.message, \"error\");",
  "        }",
  "        return;",
  "      }",
  "      case \"change-password\": {",
  "        try {",
  "          await api(\"/api/account/password\", {",
  "            method: \"POST\",",
  "            body: JSON.stringify({",
  "              currentPassword: document.querySelector(\"#sCurrentPass\").value,",
  "              newPassword: document.querySelector(\"#sNewPass\").value,",
  "            }),",
  "          });",
  "          toast(L(\"Password updated\", \"\u0631\u0645\u0632 \u0628\u0647\u200c\u0631\u0648\u0632\u0631\u0633\u0627\u0646\u06cc \u0634\u062f\"));",
  "          document.querySelector(\"#sCurrentPass\").value = \"\";",
  "          document.querySelector(\"#sNewPass\").value = \"\";",
  "        } catch (error) {",
  "          toast(error.message, \"error\");",
  "        }",
  "        return;",
  "      }",
  "      case \"user-menu\": {",
  "        const body = `<div class=\"stack\" style=\"gap:8px\">",
  "          <div class=\"row\" style=\"gap:10px;padding:12px;border:1px solid var(--border);border-radius:10px;background:var(--elevated)\">",
  "            <span class=\"avatar\">${esc(state.admin.username.slice(0, 1))}</span>",
  "            <div><div style=\"font-weight:600\">${esc(state.admin.username)}</div><div class=\"tiny muted\">${esc(state.admin.role)}</div></div>",
  "          </div>",
  "          <button class=\"menu-item\" data-act=\"logout\">${icon(\"logout\")} ${L(\"Sign out\", \"\u062e\u0631\u0648\u062c\")}</button>",
  "        </div>`;",
  "        dialog({ title: L(\"Account\", \"\u062d\u0633\u0627\u0628\"), body, narrow: true });",
  "        return;",
  "      }",
  "      case \"logout\":",
  "        await fetch(\"/api/auth/logout\", { method: \"POST\" });",
  "        location.href = \"/login\";",
  "        return;",
  "      case \"toggle-switch\":",
  "        target.classList.toggle(\"on\");",
  "        return;",
  "      case \"open-wizard\":",
  "        openOnboardingWizard();",
  "        return;",
  "      case \"quick-add-clean-ip\":",
  "        openQuickAddCleanIpDialog();",
  "        return;",
  "      case \"start-scan\": {",
  "        const countEl = document.getElementById(\"scCount\");",
  "        const maxMsEl = document.getElementById(\"scMaxMs\");",
  "        const customEl = document.getElementById(\"scCustomIps\");",
  "        const modeEl = document.getElementById(\"scMode\");",
  "        runIpScanner({",
  "          count: countEl ? Number(countEl.value) || 36 : 36,",
  "          maxLatency: maxMsEl ? Number(maxMsEl.value) || 650 : 650,",
  "          customText: customEl ? customEl.value : \"\",",
  "          mode: modeEl ? modeEl.value : \"hybrid\",",
  "          autoSave: true",
  "        });",
  "        return;",
  "      }",
  "      case \"fetch-online-clean-ips\": {",
  "        toast(L(\"Fetching live Clean IPs...\", \"\u062f\u0631 \u062d\u0627\u0644 \u062f\u0631\u06cc\u0627\u0641\u062a \u0622\u06cc\u200c\u067e\u06cc\u200c\u0647\u0627\u06cc \u062a\u0645\u06cc\u0632 \u0622\u0646\u0644\u0627\u06cc\u0646...\"));",
  "        try {",
  "          const resp = await api(\"/api/scanner/fetch-online\");",
  "          const list = resp.results || [];",
  "          scannerState.results = list;",
  "          if (list.length) await applyCleanIpsToPanel(list.slice(0, 6), true);",
  "          render();",
  "        } catch (e) {",
  "          toast(e.message, \"error\");",
  "        }",
  "        return;",
  "      }",
  "      case \"stop-scan\":",
  "        scannerState.abort = true;",
  "        return;",
  "      case \"copy-ip\":",
  "        copyText(target.dataset.ip || \"\");",
  "        return;",
  "      case \"add-single-clean-ip\": {",
  "        const ip = target.dataset.ip;",
  "        const lat = Number(target.dataset.lat) || 50;",
  "        if (!ip) return;",
  "        try {",
  "          const existing = (state.settings && state.settings.scanner && state.settings.scanner.cleanIps) || [];",
  "          const merged = [{ ip, latency: lat, loss: 0, colo: \"Selected\", at: Math.floor(Date.now() / 1000) }, ...existing.filter((x) => x.ip !== ip)].slice(0, 15);",
  "          await applyCleanIpsToPanel(merged, true);",
  "          render();",
  "        } catch (e) {",
  "          toast(e.message, \"error\");",
  "        }",
  "        return;",
  "      }",
  "      case \"apply-all-scanned\": {",
  "        const list = scannerState.results.length ? scannerState.results : ((state.cache.scanner && state.cache.scanner.scanner && state.cache.scanner.scanner.cleanIps) || []);",
  "        if (!list.length) return;",
  "        try {",
  "          await applyCleanIpsToPanel(list.slice(0, 5), true);",
  "          render();",
  "        } catch (e) {",
  "          toast(e.message, \"error\");",
  "        }",
  "        return;",
  "      }",
  "      case \"import-clean-ips\": {",
  "        const raw = (document.getElementById(\"scCustomIps\") || {}).value || \"\";",
  "        const list = extractIpsFromText(raw);",
  "        if (!list.length) return toast(L(\"Enter at least one valid IP or domain\", \"\u062d\u062f\u0627\u0642\u0644 \u06cc\u06a9 \u0622\u06cc\u200c\u067e\u06cc \u06cc\u0627 \u062f\u0627\u0645\u0646\u0647 \u0645\u0639\u062a\u0628\u0631 \u0648\u0627\u0631\u062f \u06a9\u0646\u06cc\u062f\"), \"error\");",
  "        try {",
  "          await applyCleanIpsToPanel(list, true);",
  "          render();",
  "        } catch (e) {",
  "          toast(e.message, \"error\");",
  "        }",
  "        return;",
  "      }",
  "      case \"save-scanner-cfg\": {",
  "        const maxClean = Number((document.getElementById(\"scMaxClean\") || {}).value) || 5;",
  "        const autoApply = document.getElementById(\"scAutoApply\")?.classList.contains(\"on\");",
  "        try {",
  "          const r = await api(\"/api/scanner\", { method: \"POST\", body: JSON.stringify({ maxCleanIps: maxClean, autoApply }) });",
  "          state.settings.scanner = r.scanner;",
  "          toast(L(\"Scanner settings saved!\", \"\u062a\u0646\u0638\u06cc\u0645\u0627\u062a \u0627\u0633\u06a9\u0646\u0631 \u0630\u062e\u06cc\u0631\u0647 \u0634\u062f!\"));",
  "          render();",
  "        } catch (e) {",
  "          toast(e.message, \"error\");",
  "        }",
  "        return;",
  "      }",
  "      case \"add-proxy\":",
  "      case \"toggle-px-add\":",
  "        proxyUiState.showAdd = !proxyUiState.showAdd;",
  "        if (proxyUiState.showAdd) proxyUiState.showBulk = false;",
  "        proxyUiState.testedCandidate = null;",
  "        proxyUiState.testHtml = \"\";",
  "        render();",
  "        return;",
  "      case \"toggle-px-bulk\":",
  "        proxyUiState.showBulk = !proxyUiState.showBulk;",
  "        if (proxyUiState.showBulk) proxyUiState.showAdd = false;",
  "        render();",
  "        return;",
  "      case \"toggle-px-card\": {",
  "        if (proxyUiState.expandedIds.has(id)) proxyUiState.expandedIds.delete(id);",
  "        else proxyUiState.expandedIds.add(id);",
  "        const box = target.closest(\".collapse\");",
  "        if (box) box.classList.toggle(\"open\");",
  "        return;",
  "      }",
  "      case \"px-test-new\": {",
  "        const host = (document.getElementById(\"pxHost\") || {}).value?.trim() || \"\";",
  "        const port = Number((document.getElementById(\"pxPort\") || {}).value) || 0;",
  "        const country = (document.getElementById(\"pxCountry\") || {}).value?.trim() || \"\";",
  "        const protocol = (document.getElementById(\"pxProtoMode\") || {}).value || \"auto\";",
  "        const username = (document.getElementById(\"pxUser\") || {}).value?.trim() || \"\";",
  "        const password = (document.getElementById(\"pxPass\") || {}).value || \"\";",
  "        if (!host || port < 1 || port > 65535) return toast(L(\"Enter valid host and port\", \"\u0622\u062f\u0631\u0633 \u0648 \u067e\u0648\u0631\u062a \u0645\u0639\u062a\u0628\u0631 \u0648\u0627\u0631\u062f \u06a9\u0646\u06cc\u062f\"), \"error\");",
  "        const box = document.getElementById(\"pxTestResultBox\");",
  "        const saveBtn = document.getElementById(\"pxSaveBtn\");",
  "        const testBtn = document.getElementById(\"pxTestBtn\");",
  "        proxyUiState.testedCandidate = null;",
  "        if (saveBtn) saveBtn.disabled = true;",
  "        if (testBtn) testBtn.disabled = true;",
  "        if (box) box.innerHTML = `<div class=\"tiny muted\">\u23f3 ${L(\"Testing connection & detecting protocol...\", \"\u062f\u0631 \u062d\u0627\u0644 \u062a\u0633\u062a \u0627\u062a\u0635\u0627\u0644 \u0648 \u062a\u0634\u062e\u06cc\u0635 \u062e\u0648\u062f\u06a9\u0627\u0631 \u067e\u0631\u0648\u062a\u06a9\u0644...\")}</div>`;",
  "        try {",
  "          const r = await api(\"/api/proxies/test\", {",
  "            method: \"POST\",",
  "            body: JSON.stringify({ host, port, country, protocol, username, password })",
  "          });",
  "          proxyUiState.testHtml = renderProxyTestResultHtml(r);",
  "          if (box) box.innerHTML = proxyUiState.testHtml;",
  "          if (r.working) {",
  "            proxyUiState.testedCandidate = { host, port, country, username, password, ...r };",
  "            if (saveBtn) saveBtn.disabled = false;",
  "            toast(L(`Connected (${String(r.protocol).toUpperCase()} \u00b7 ${r.ping_ms}ms)`, `\u0645\u062a\u0635\u0644 \u0634\u062f (${String(r.protocol).toUpperCase()} \u00b7 ${r.ping_ms}ms)`));",
  "          } else {",
  "            toast(r.error || L(\"Proxy test failed\", \"\u062a\u0633\u062a \u067e\u0631\u0648\u06a9\u0633\u06cc \u0646\u0627\u0645\u0648\u0641\u0642 \u0628\u0648\u062f\"), \"error\");",
  "          }",
  "        } catch (e) {",
  "          proxyUiState.testHtml = renderProxyTestResultHtml({ working: false, error: e.message });",
  "          if (box) box.innerHTML = proxyUiState.testHtml;",
  "          toast(e.message, \"error\");",
  "        } finally {",
  "          if (testBtn) testBtn.disabled = false;",
  "        }",
  "        return;",
  "      }",
  "      case \"px-save-new\": {",
  "        if (!proxyUiState.testedCandidate) return toast(L(\"Test proxy connection first\", \"\u0627\u0628\u062a\u062f\u0627 \u062a\u0633\u062a \u0627\u062a\u0635\u0627\u0644 \u0628\u06af\u06cc\u0631\u06cc\u062f\"), \"error\");",
  "        try {",
  "          await api(\"/api/proxies\", { method: \"POST\", body: JSON.stringify(proxyUiState.testedCandidate) });",
  "          proxyUiState.testedCandidate = null;",
  "          proxyUiState.testHtml = \"\";",
  "          proxyUiState.showAdd = false;",
  "          toast(L(\"External proxy saved!\", \"\u067e\u0631\u0648\u06a9\u0633\u06cc \u062e\u0627\u0631\u062c\u06cc \u0628\u0627 \u0645\u0648\u0641\u0642\u06cc\u062a \u0630\u062e\u06cc\u0631\u0647 \u0634\u062f!\"));",
  "          render();",
  "        } catch (e) {",
  "          toast(e.message, \"error\");",
  "        }",
  "        return;",
  "      }",
  "      case \"px-bulk-test\": {",
  "        const text = (document.getElementById(\"pxBulkInput\") || {}).value || \"\";",
  "        if (!text.trim()) return toast(L(\"Paste at least one proxy\", \"\u062d\u062f\u0627\u0642\u0644 \u06cc\u06a9 \u067e\u0631\u0648\u06a9\u0633\u06cc \u0648\u0627\u0631\u062f \u06a9\u0646\u06cc\u062f\"), \"error\");",
  "        toast(L(\"Testing proxy batch concurrently...\", \"\u062f\u0631 \u062d\u0627\u0644 \u062a\u0633\u062a \u0647\u0645\u0632\u0645\u0627\u0646 \u067e\u0631\u0648\u06a9\u0633\u06cc\u200c\u0647\u0627...\"));",
  "        try {",
  "          const r = await api(\"/api/proxies/bulk-test\", { method: \"POST\", body: JSON.stringify({ text }) });",
  "          proxyUiState.bulkResults = r.results || [];",
  "          toast(L(`${r.workingCount}/${r.total} proxies working!`, `${r.workingCount} \u0627\u0632 ${r.total} \u067e\u0631\u0648\u06a9\u0633\u06cc \u0633\u0627\u0644\u0645 \u0628\u0648\u062f!`));",
  "          render();",
  "        } catch (e) {",
  "          toast(e.message, \"error\");",
  "        }",
  "        return;",
  "      }",
  "      case \"px-bulk-save\": {",
  "        const working = proxyUiState.bulkResults.filter((x) => x.working);",
  "        if (!working.length) return;",
  "        try {",
  "          const r = await api(\"/api/proxies/bulk-save\", { method: \"POST\", body: JSON.stringify({ proxies: working }) });",
  "          proxyUiState.bulkResults = [];",
  "          proxyUiState.showBulk = false;",
  "          toast(L(`Imported ${r.added} working proxies!`, `${r.added} \u067e\u0631\u0648\u06a9\u0633\u06cc \u0633\u0627\u0644\u0645 \u0627\u0636\u0627\u0641\u0647 \u0634\u062f!`));",
  "          render();",
  "        } catch (e) {",
  "          toast(e.message, \"error\");",
  "        }",
  "        return;",
  "      }",
  "      case \"px-manage-users\":",
  "        openProxyUsersModal(id);",
  "        return;",
  "      case \"cb-toggle-px\":",
  "        target.classList.toggle(\"btn-primary\");",
  "        return;",
  "      case \"cb-save\": {",
  "        const gVal = (elId) => (document.getElementById(elId) || {}).value || \"\";",
  "        const selectedPx = [...document.querySelectorAll('#cbProxyChips button.btn-primary')].map((b) => b.dataset.id).filter(Boolean);",
  "        try {",
  "          await api(\"/api/channel-bot/config\", {",
  "            method: \"POST\",",
  "            body: JSON.stringify({",
  "              enabled: !!document.getElementById(\"cbEnabled\")?.classList.contains(\"on\"),",
  "              token: gVal(\"cbToken\").trim(),",
  "              channel: gVal(\"cbChannel\").trim(),",
  "              intervalMinutes: Number(gVal(\"cbInterval\")) || 60,",
  "              usernamePrefix: gVal(\"cbPrefix\").trim() || \"pg-ch\",",
  "              trafficLimitGb: Number(gVal(\"cbLimit\")) || 0,",
  "              expireDays: Number(gVal(\"cbDays\")) || 0,",
  "              replacePrevious: !!document.getElementById(\"cbReplace\")?.classList.contains(\"on\"),",
  "              includeQr: !!document.getElementById(\"cbQr\")?.classList.contains(\"on\"),",
  "              proxyIds: selectedPx,",
  "              captionTemplate: gVal(\"cbCaption\"),",
  "              btnSubText: gVal(\"cbBtnSub\"),",
  "              btnChannelText: gVal(\"cbBtnChan\")",
  "            })",
  "          });",
  "          toast(L(\"Channel Bot settings saved!\", \"\u062a\u0646\u0638\u06cc\u0645\u0627\u062a \u0631\u0628\u0627\u062a \u06a9\u0627\u0646\u0627\u0644 \u0630\u062e\u06cc\u0631\u0647 \u0634\u062f!\"));",
  "          render();",
  "        } catch (e) {",
  "          toast(e.message, \"error\");",
  "        }",
  "        return;",
  "      }",
  "      case \"cb-test\": {",
  "        const token = (document.getElementById(\"cbToken\") || {}).value?.trim();",
  "        const channel = (document.getElementById(\"cbChannel\") || {}).value?.trim();",
  "        try {",
  "          const r = await api(\"/api/channel-bot/test\", { method: \"POST\", body: JSON.stringify({ token, channel }) });",
  "          toast(L(`Bot ${r.botUsername} OK${r.channelTitle ? \" \u00b7 \" + r.channelTitle : \"\"}`, `\u0631\u0628\u0627\u062a ${r.botUsername} \u0645\u062a\u0635\u0644 \u0627\u0633\u062a${r.channelTitle ? \" \u00b7 \" + r.channelTitle : \"\"}`));",
  "        } catch (e) {",
  "          toast(e.message, \"error\");",
  "        }",
  "        return;",
  "      }",
  "      case \"cb-run\": {",
  "        toast(L(\"Creating user & publishing to Telegram channel...\", \"\u062f\u0631 \u062d\u0627\u0644 \u0633\u0627\u062e\u062a \u06a9\u0627\u0631\u0628\u0631 \u0648 \u0627\u0631\u0633\u0627\u0644 \u0628\u0647 \u06a9\u0627\u0646\u0627\u0644...\"));",
  "        try {",
  "          const r = await api(\"/api/channel-bot/run\", { method: \"POST\", body: JSON.stringify({}) });",
  "          toast(L(`Published ${r.user.username} to channel!`, `\u06a9\u0627\u0631\u0628\u0631 ${r.user.username} \u0628\u0627 \u0645\u0648\u0641\u0642\u06cc\u062a \u062f\u0631 \u06a9\u0627\u0646\u0627\u0644 \u0645\u0646\u062a\u0634\u0631 \u0634\u062f!`));",
  "          render();",
  "        } catch (e) {",
  "          toast(e.message, \"error\");",
  "        }",
  "        return;",
  "      }",
  "      case \"test-all-proxies\": {",
  "        toast(L(\"Testing all proxy locations...\", \"\u062f\u0631 \u062d\u0627\u0644 \u062a\u0633\u062a \u067e\u06cc\u0646\u06af \u0647\u0645\u0647 \u0644\u0648\u06a9\u06cc\u0634\u0646\u200c\u0647\u0627...\"));",
  "        try {",
  "          const r = await api(\"/api/proxies/test\", { method: \"POST\", body: JSON.stringify({}) });",
  "          const onlineCnt = (r.results || []).filter((x) => x.ok).length;",
  "          toast(L(`${onlineCnt}/${(r.results || []).length} locations online`, `${onlineCnt} \u0627\u0632 ${(r.results || []).length} \u0644\u0648\u06a9\u06cc\u0634\u0646 \u0622\u0646\u0644\u0627\u06cc\u0646 \u0627\u0633\u062a`));",
  "          render();",
  "        } catch (e) {",
  "          toast(e.message, \"error\");",
  "        }",
  "        return;",
  "      }",
  "      case \"test-single-proxy\": {",
  "        toast(L(\"Testing proxy ping...\", \"\u062f\u0631 \u062d\u0627\u0644 \u062a\u0633\u062a \u067e\u06cc\u0646\u06af...\"));",
  "        try {",
  "          const r = await api(\"/api/proxies/test\", { method: \"POST\", body: JSON.stringify({ id }) });",
  "          const item = (r.results || [])[0];",
  "          toast(item && item.ok ? L(`Online: ${item.latency} ms`, `\u0622\u0646\u0644\u0627\u06cc\u0646: ${item.latency} ms`) : L(\"Proxy unreachable\", \"\u067e\u0631\u0648\u06a9\u0633\u06cc \u067e\u0627\u0633\u062e \u0646\u062f\u0627\u062f\"), item && item.ok ? \"success\" : \"error\");",
  "          render();",
  "        } catch (e) {",
  "          toast(e.message, \"error\");",
  "        }",
  "        return;",
  "      }",
  "      case \"toggle-proxy\": {",
  "        const list = state.cache.proxies || [];",
  "        const px = list.find((p) => p.id === id);",
  "        if (!px) return;",
  "        try {",
  "          await api(`/api/proxies/${id}`, { method: \"PATCH\", body: JSON.stringify({ enabled: px.enabled === false }) });",
  "          render();",
  "        } catch (e) {",
  "          toast(e.message, \"error\");",
  "        }",
  "        return;",
  "      }",
  "      case \"delete-proxy\": {",
  "        if (await confirmDialog(L(\"Delete proxy\", \"\u062d\u0630\u0641 \u067e\u0631\u0648\u06a9\u0633\u06cc\"), L(\"Remove this proxy location?\", \"\u0627\u06cc\u0646 \u067e\u0631\u0648\u06a9\u0633\u06cc \u062d\u0630\u0641 \u0634\u0648\u062f\u061f\"), L(\"Delete\", \"\u062d\u0630\u0641\"))) {",
  "          try {",
  "            await api(`/api/proxies/${id}`, { method: \"DELETE\" });",
  "            toast(L(\"Proxy deleted\", \"\u067e\u0631\u0648\u06a9\u0633\u06cc \u062d\u0630\u0641 \u0634\u062f\"));",
  "            render();",
  "          } catch (e) {",
  "            toast(e.message, \"error\");",
  "          }",
  "        }",
  "        return;",
  "      }",
  "      case \"export-backup\": {",
  "        try {",
  "          const data = await api(\"/api/backup\");",
  "          const blob = new Blob([JSON.stringify(data, null, 2)], { type: \"application/json\" });",
  "          const a = document.createElement(\"a\");",
  "          a.href = URL.createObjectURL(blob);",
  "          a.download = `pasarguard-backup-${Math.floor(Date.now() / 1000)}.json`;",
  "          a.click();",
  "          toast(L(\"Backup downloaded!\", \"\u0641\u0627\u06cc\u0644 \u0628\u06a9\u0627\u067e \u062f\u0627\u0646\u0644\u0648\u062f \u0634\u062f!\"));",
  "        } catch (e) {",
  "          toast(e.message, \"error\");",
  "        }",
  "        return;",
  "      }",
  "      case \"import-backup\": {",
  "        const inp = document.getElementById(\"backupFileInput\");",
  "        if (inp) {",
  "          inp.onchange = async () => {",
  "            const file = inp.files && inp.files[0];",
  "            if (!file) return;",
  "            try {",
  "              const txt = await file.text();",
  "              const parsed = JSON.parse(txt);",
  "              const r = await api(\"/api/restore\", { method: \"POST\", body: JSON.stringify(parsed) });",
  "              toast(L(`Restored ${r.users} users & ${r.proxies} proxies!`, `${r.users} \u06a9\u0627\u0631\u0628\u0631 \u0648 ${r.proxies} \u067e\u0631\u0648\u06a9\u0633\u06cc \u0628\u0627\u0632\u06cc\u0627\u0628\u06cc \u0634\u062f!`));",
  "              render();",
  "            } catch (e) {",
  "              toast(e.message, \"error\");",
  "            }",
  "          };",
  "          inp.click();",
  "        }",
  "        return;",
  "      }",
  "      case \"toggle-check\":",
  "        target.classList.toggle(\"on\");",
  "        return;",
  "      case \"download-vip-card\":",
  "        downloadVipCard(id);",
  "        return;",
  "      case \"save-routing\": {",
  "        const gSw = (elId) => !!document.getElementById(elId)?.classList.contains(\"on\");",
  "        const gVal = (elId) => (document.getElementById(elId) || {}).value || \"\";",
  "        try {",
  "          const r = await api(\"/api/settings\", {",
  "            method: \"PATCH\",",
  "            body: JSON.stringify({",
  "              routing: {",
  "                bypassIran: gSw(\"rtIran\"),",
  "                bypassLan: gSw(\"rtLan\"),",
  "                blockQuic: gSw(\"rtQuic\"),",
  "                blockAds: gSw(\"rtAds\"),",
  "                blockMalware: gSw(\"rtMalware\"),",
  "                blockPorn: gSw(\"rtPorn\"),",
  "                remoteDns: gVal(\"rtDnsPreset\"),",
  "                customDirect: gVal(\"rtDirect\"),",
  "                customProxy: gVal(\"rtProxy\"),",
  "                customBlock: gVal(\"rtBlock\")",
  "              },",
  "              chainProxy: {",
  "                enabled: gSw(\"chEnabled\"),",
  "                name: gVal(\"chName\").trim() || \"Static Chain IP\",",
  "                uri: gVal(\"chUri\").trim()",
  "              }",
  "            })",
  "          });",
  "          state.settings = { ...state.settings, ...(r.settings || {}) };",
  "          toast(L(\"Routing & Chain Proxy saved!\", \"\u0642\u0648\u0627\u0646\u06cc\u0646 \u0645\u0633\u06cc\u0631\u06cc\u0627\u0628\u06cc \u0648 \u067e\u0631\u0648\u06a9\u0633\u06cc \u0632\u0646\u062c\u06cc\u0631\u0647\u200c\u0627\u06cc \u0630\u062e\u06cc\u0631\u0647 \u0634\u062f!\"));",
  "          render();",
  "        } catch (e) {",
  "          toast(e.message, \"error\");",
  "        }",
  "        return;",
  "      }",
  "      case \"pick-warp-ep\": {",
  "        const inp = document.getElementById(\"wEndpoint\");",
  "        if (inp) inp.value = target.dataset.ep || \"\";",
  "        return;",
  "      }",
  "      case \"save-warp\": {",
  "        const gVal = (elId) => (document.getElementById(elId) || {}).value || \"\";",
  "        try {",
  "          const r = await api(\"/api/settings\", {",
  "            method: \"PATCH\",",
  "            body: JSON.stringify({",
  "              warp: {",
  "                enabled: true,",
  "                endpoint: gVal(\"wEndpoint\").trim() || \"162.159.192.1:2408\",",
  "                mtu: Number(gVal(\"wMtu\")) || 1280,",
  "                privateKey: gVal(\"wPriv\").trim(),",
  "                publicKey: gVal(\"wPub\").trim() || \"bmXOC+F1FxEMF9dyiK2H5/1SUtzH0JuVo51h2wPfgyo=\",",
  "                reserved: gVal(\"wRes\").trim() || \"0,0,0\",",
  "                addressV4: gVal(\"wV4\").trim() || \"172.16.0.2/32\",",
  "                addressV6: gVal(\"wV6\").trim() || \"2606:4700:110:8a36:df92:102a:9602:fa18/128\",",
  "                noiseCount: gVal(\"wNC\").trim() || \"10-20\",",
  "                noiseSize: gVal(\"wNS\").trim() || \"50-100\",",
  "                noiseDelay: gVal(\"wND\").trim() || \"10-30\",",
  "                amneziaJc: Number(gVal(\"wJc\")) || 4,",
  "                amneziaJmin: Number(gVal(\"wJmin\")) || 40,",
  "                amneziaJmax: Number(gVal(\"wJmax\")) || 70",
  "              }",
  "            })",
  "          });",
  "          state.settings = { ...state.settings, ...(r.settings || {}) };",
  "          toast(L(\"WARP Pro profile saved!\", \"\u062a\u0646\u0638\u06cc\u0645\u0627\u062a \u0648\u0627\u0631\u067e \u067e\u0631\u0648 \u0630\u062e\u06cc\u0631\u0647 \u0634\u062f!\"));",
  "          render();",
  "        } catch (e) {",
  "          toast(e.message, \"error\");",
  "        }",
  "        return;",
  "      }",
  "      case \"download-warp-conf\": {",
  "        try {",
  "          const exp = await api(\"/api/warp/export\");",
  "          const blob = new Blob([exp.amneziaConf || \"\"], { type: \"text/plain;charset=utf-8\" });",
  "          const a = document.createElement(\"a\");",
  "          a.href = URL.createObjectURL(blob);",
  "          a.download = \"pasarguard-amnezia-warp.conf\";",
  "          a.click();",
  "          toast(L(\"Downloaded AmneziaWG .conf!\", \"\u0641\u0627\u06cc\u0644 AmneziaWG \u062f\u0627\u0646\u0644\u0648\u062f \u0634\u062f!\"));",
  "        } catch (e) {",
  "          toast(e.message, \"error\");",
  "        }",
  "        return;",
  "      }",
  "      case \"test-telegram\": {",
  "        const bot = (document.getElementById(\"sTgBot\") || {}).value || \"\";",
  "        const chat = (document.getElementById(\"sTgChat\") || {}).value || \"\";",
  "        try {",
  "          await api(\"/api/telegram/test\", { method: \"POST\", body: JSON.stringify({ telegramBot: bot, telegramChatId: chat }) });",
  "          toast(L(\"Test message sent to Telegram!\", \"\u067e\u06cc\u0627\u0645 \u062a\u0633\u062a \u0628\u0627 \u0645\u0648\u0641\u0642\u06cc\u062a \u0628\u0647 \u062a\u0644\u06af\u0631\u0627\u0645 \u0627\u0631\u0633\u0627\u0644 \u0634\u062f!\"));",
  "        } catch (e) {",
  "          toast(e.message, \"error\");",
  "        }",
  "        return;",
  "      }",
  "      case \"run-sub-sim\": {",
  "        const tok = (document.getElementById(\"simUser\") || {}).value;",
  "        const fmt = (document.getElementById(\"simFmt\") || {}).value || \"v2ray\";",
  "        const out = document.getElementById(\"simOutput\");",
  "        if (!tok) return toast(L(\"Select a user first\", \"\u0627\u0628\u062a\u062f\u0627 \u06cc\u06a9 \u06a9\u0627\u0631\u0628\u0631 \u0627\u0646\u062a\u062e\u0627\u0628 \u06a9\u0646\u06cc\u062f\"), \"error\");",
  "        if (out) out.value = L(\"Loading live subscription...\", \"\u062f\u0631 \u062d\u0627\u0644 \u062f\u0631\u06cc\u0627\u0641\u062a \u062e\u0631\u0648\u062c\u06cc...\");",
  "        try {",
  "          const subBase = `/${state.settings.subPath || \"sub\"}/${tok}/${fmt}`;",
  "          const res = await fetch(subBase, { headers: { accept: \"text/plain\" } });",
  "          let txt = await res.text();",
  "          if (fmt === \"v2ray\") {",
  "            try { txt = atob(txt.trim()); } catch {}",
  "          }",
  "          if (out) out.value = txt;",
  "        } catch (e) {",
  "          if (out) out.value = e.message;",
  "        }",
  "        return;",
  "      }",
  "      case \"copy-sim-out\": {",
  "        const txt = (document.getElementById(\"simOutput\") || {}).value || \"\";",
  "        if (txt) copyText(txt);",
  "        return;",
  "      }",
  "      case \"cleanup-users\": {",
  "        const mode = target.dataset.mode || \"expired\";",
  "        if (await confirmDialog(L(\"Purge users\", \"\u067e\u0627\u06a9\u0633\u0627\u0632\u06cc \u06a9\u0627\u0631\u0628\u0631\u0627\u0646\"), L(`Delete all ${mode} accounts permanently?`, `\u062a\u0645\u0627\u0645 \u062d\u0633\u0627\u0628\u200c\u0647\u0627\u06cc ${mode} \u0628\u0631\u0627\u06cc \u0647\u0645\u06cc\u0634\u0647 \u062d\u0630\u0641 \u0634\u0648\u0646\u062f\u061f`), L(\"Delete\", \"\u062d\u0630\u0641\"))) {",
  "          try {",
  "            const r = await api(\"/api/tools/cleanup\", { method: \"POST\", body: JSON.stringify({ mode }) });",
  "            toast(L(`Removed ${r.removed} account(s)`, `${r.removed} \u062d\u0633\u0627\u0628 \u067e\u0627\u06a9\u0633\u0627\u0632\u06cc \u0634\u062f`));",
  "            render();",
  "          } catch (e) {",
  "            toast(e.message, \"error\");",
  "          }",
  "        }",
  "        return;",
  "      }",
  "      case \"quick-trial\": {",
  "        try {",
  "          const r = await api(\"/api/users/quick-trial\", { method: \"POST\", body: JSON.stringify({ gb: 1, days: 1 }) });",
  "          if (r.user && r.user.subUrl) copyText(r.user.subUrl);",
  "          toast(L(`Trial ${r.user.username} created & Sub copied!`, `\u0627\u06a9\u0627\u0646\u062a \u062a\u0633\u062a ${r.user.username} \u0633\u0627\u062e\u062a\u0647 \u0648 \u0644\u06cc\u0646\u06a9 \u0633\u0627\u0628 \u06a9\u067e\u06cc \u0634\u062f!`));",
  "          render();",
  "        } catch (e) {",
  "          toast(e.message, \"error\");",
  "        }",
  "        return;",
  "      }",
  "      case \"clone-user\": {",
  "        if (!id) return;",
  "        try {",
  "          const r = await api(`/api/users/${id}/clone`, { method: \"POST\", body: JSON.stringify({}) });",
  "          toast(L(`Cloned as ${r.user.username}!`, `\u06a9\u0627\u0631\u0628\u0631 \u062c\u062f\u06cc\u062f ${r.user.username} \u06a9\u067e\u06cc \u0634\u062f!`));",
  "          render();",
  "        } catch (e) {",
  "          toast(e.message, \"error\");",
  "        }",
  "        return;",
  "      }",
  "      case \"export-users-csv\": {",
  "        window.open(\"/api/users/export-csv\", \"_blank\");",
  "        toast(L(\"Exporting users CSV...\", \"\u062f\u0631 \u062d\u0627\u0644 \u062f\u0627\u0646\u0644\u0648\u062f \u0641\u0627\u06cc\u0644 CSV \u06a9\u0627\u0631\u0628\u0631\u0627\u0646...\"));",
  "        return;",
  "      }",
  "      case \"toggle-auto-heal\": {",
  "        try {",
  "          const nextVal = !state.settings.proxyAutoHeal;",
  "          await api(\"/api/settings\", { method: \"PATCH\", body: JSON.stringify({ proxyAutoHeal: nextVal }) });",
  "          state.settings.proxyAutoHeal = nextVal;",
  "          toast(nextVal ? L(\"Background Proxy Auto-Heal enabled\", \"\u062a\u0633\u062a \u062e\u0648\u062f\u06a9\u0627\u0631 \u067e\u0631\u0648\u06a9\u0633\u06cc\u200c\u0647\u0627 \u062f\u0631 \u067e\u0633\u200c\u0632\u0645\u06cc\u0646\u0647 \u0641\u0639\u0627\u0644 \u0634\u062f\") : L(\"Proxy Auto-Heal disabled\", \"\u062a\u0633\u062a \u062e\u0648\u062f\u06a9\u0627\u0631 \u067e\u0631\u0648\u06a9\u0633\u06cc\u200c\u0647\u0627 \u063a\u06cc\u0631\u0641\u0639\u0627\u0644 \u0634\u062f\"));",
  "          render();",
  "        } catch (e) {",
  "          toast(e.message, \"error\");",
  "        }",
  "        return;",
  "      }",
  "      case \"rotate-apikey\": {",
  "        try {",
  "          const r = await api(\"/api/settings/rotate-apikey\", { method: \"POST\", body: JSON.stringify({}) });",
  "          state.settings.apiKey = r.apiKey;",
  "          if (r.apiKey) copyText(r.apiKey);",
  "          toast(L(\"New REST API Key generated & copied!\", \"\u06a9\u0644\u06cc\u062f API \u062c\u062f\u06cc\u062f \u0633\u0627\u062e\u062a\u0647 \u0648 \u06a9\u067e\u06cc \u0634\u062f!\"));",
  "          render();",
  "        } catch (e) {",
  "          toast(e.message, \"error\");",
  "        }",
  "        return;",
  "      }",
  "      case \"clear-apikey\": {",
  "        try {",
  "          await api(\"/api/settings/rotate-apikey\", { method: \"POST\", body: JSON.stringify({ clear: true }) });",
  "          state.settings.apiKey = \"\";",
  "          toast(L(\"API Key revoked\", \"\u06a9\u0644\u06cc\u062f API \u0628\u0627\u0637\u0644 \u0634\u062f\"));",
  "          render();",
  "        } catch (e) {",
  "          toast(e.message, \"error\");",
  "        }",
  "        return;",
  "      }",
  "      case \"ech-preset\": {",
  "        const inp = document.getElementById(\"sEchConfig\");",
  "        if (inp) inp.value = target.dataset.ech || \"aef.ir+https://1.1.1.1/dns-query\";",
  "        toast(L(\"ECH preset selected! Click Save settings.\", \"\u0645\u0642\u062f\u0627\u0631 ECH \u0627\u0646\u062a\u062e\u0627\u0628 \u0634\u062f\u061b \u0631\u0648\u06cc \u0630\u062e\u06cc\u0631\u0647 \u062a\u0646\u0638\u06cc\u0645\u0627\u062a \u0628\u0632\u0646\u06cc\u062f.\"));",
  "        return;",
  "      }",
  "      case \"frag-preset\": {",
  "        const pk = document.getElementById(\"sFragPackets\");",
  "        const ln = document.getElementById(\"sFragLen\");",
  "        const iv = document.getElementById(\"sFragInt\");",
  "        if (pk) pk.value = target.dataset.pk || \"tlshello\";",
  "        if (ln) ln.value = target.dataset.len || \"10-20\";",
  "        if (iv) iv.value = target.dataset.int || \"10-20\";",
  "        toast(L(\"ISP Fragment preset loaded! Click Save settings.\", \"\u067e\u0631\u06cc\u0633\u062a \u0627\u067e\u0631\u0627\u062a\u0648\u0631 \u0627\u0639\u0645\u0627\u0644 \u0634\u062f\u061b \u0631\u0648\u06cc \u0630\u062e\u06cc\u0631\u0647 \u062a\u0646\u0638\u06cc\u0645\u0627\u062a \u0628\u0632\u0646\u06cc\u062f.\"));",
  "        return;",
  "      }",
  "      case \"warp-auto-gen\": {",
  "        toast(L(\"Registering real WARP account on Cloudflare...\", \"\u062f\u0631 \u062d\u0627\u0644 \u0633\u0627\u062e\u062a \u0627\u06a9\u0627\u0646\u062a \u0648\u0627\u0642\u0639\u06cc WARP \u0631\u0648\u06cc \u06a9\u0644\u0648\u062f\u0641\u0644\u0631...\"));",
  "        try {",
  "          const r = await api(\"/api/warp/generate\", { method: \"POST\", body: JSON.stringify({}) });",
  "          state.settings.warp = r.warp;",
  "          toast(L(`Real WARP account ready! Reserved: ${r.warp.reserved}`, `\u0627\u06a9\u0627\u0646\u062a \u0648\u0627\u0642\u0639\u06cc WARP \u0628\u0627 \u0645\u0648\u0641\u0642\u06cc\u062a \u0633\u0627\u062e\u062a\u0647 \u0634\u062f! (${r.warp.reserved})`));",
  "          render();",
  "        } catch (e) {",
  "          toast(e.message, \"error\");",
  "        }",
  "        return;",
  "      }",
  "      case \"run-edge-speed\": {",
  "        const sVal = document.getElementById(\"stSpeedVal\");",
  "        const pVal = document.getElementById(\"stPingVal\");",
  "        const jVal = document.getElementById(\"stJitterVal\");",
  "        const bar = document.getElementById(\"stProgBar\");",
  "        if (sVal) sVal.textContent = \"...\";",
  "        if (pVal) pVal.textContent = \"...\";",
  "        if (jVal) jVal.textContent = \"...\";",
  "        if (bar) bar.style.width = \"15%\";",
  "        try {",
  "          const pings = [];",
  "          for (let i = 0; i < 4; i++) {",
  "            const t0 = performance.now();",
  "            await fetch(\"/health?t=\" + Date.now() + i, { cache: \"no-store\" });",
  "            pings.push(Math.round(performance.now() - t0));",
  "            if (bar) bar.style.width = `${20 + i * 10}%`;",
  "          }",
  "          const avgPing = Math.round(pings.reduce((a, b) => a + b, 0) / pings.length);",
  "          const jitter = Math.max(...pings) - Math.min(...pings);",
  "          if (pVal) pVal.textContent = `${avgPing} ms`;",
  "          if (jVal) jVal.textContent = `${jitter} ms`;",
  "          if (bar) bar.style.width = \"65%\";",
  "          const tStart = performance.now();",
  "          const resp = await fetch(\"/api/speedtest/down?kb=1536&t=\" + Date.now(), { cache: \"no-store\" });",
  "          const buf = await resp.arrayBuffer();",
  "          const sec = Math.max(0.05, (performance.now() - tStart) / 1000);",
  "          const mbps = ((buf.byteLength * 8) / (sec * 1e6)).toFixed(1);",
  "          if (sVal) sVal.textContent = `${mbps} Mbps`;",
  "          if (bar) bar.style.width = \"100%\";",
  "          toast(L(`Edge Speed: ${mbps} Mbps \u00b7 Ping ${avgPing}ms`, `\u0633\u0631\u0639\u062a \u0644\u0628\u0647: ${mbps} \u0645\u06af\u0627\u0628\u06cc\u062a \u00b7 \u067e\u06cc\u0646\u06af ${avgPing}ms`));",
  "        } catch (e) {",
  "          toast(e.message, \"error\");",
  "        }",
  "        return;",
  "      }",
  "      case \"decode-uri\": {",
  "        const raw = (document.getElementById(\"uriDecodeInput\") || {}).value?.trim() || \"\";",
  "        const out = document.getElementById(\"uriDecodeOut\");",
  "        if (!raw) return toast(L(\"Paste a config URI first\", \"\u0627\u0628\u062a\u062f\u0627 \u0644\u06cc\u0646\u06a9 \u06a9\u0627\u0646\u0641\u06cc\u06af \u0631\u0627 \u0648\u0627\u0631\u062f \u06a9\u0646\u06cc\u062f\"), \"error\");",
  "        try {",
  "          let info = {};",
  "          if (raw.startsWith(\"vmess://\")) {",
  "            const j = JSON.parse(atob(raw.slice(8).trim()));",
  "            info = { protocol: \"VMess\", remark: j.ps || \"\u2014\", host: j.add, port: Number(j.port) || 443, sni: j.sni || j.host || j.add, path: j.path || \"/\", fp: j.fp || \"\u2014\" };",
  "          } else if (raw.startsWith(\"vless://\") || raw.startsWith(\"trojan://\")) {",
  "            const proto = raw.startsWith(\"vless://\") ? \"VLESS\" : \"Trojan\";",
  "            const u = new URL(raw.replace(/^(?:vless|trojan):/, \"https:\"));",
  "            const q = u.searchParams;",
  "            info = { protocol: proto, remark: decodeURIComponent((u.hash || \"\").slice(1) || \"\u2014\"), host: u.hostname, port: Number(u.port) || 443, sni: q.get(\"sni\") || \"\u2014\", wsHost: q.get(\"host\") || \"\u2014\", path: q.get(\"path\") || \"/\", fp: q.get(\"fp\") || \"\u2014\" };",
  "          } else {",
  "            throw new Error(\"Unsupported protocol (use vless://, trojan:// or vmess://)\");",
  "          }",
  "          if (out) {",
  "            out.innerHTML = `<div class=\"kv\" style=\"padding:10px;border-radius:10px;border:1px solid var(--border);background:var(--elevated)\">",
  "              <span class=\"k\">Protocol</span><span class=\"v\"><span class=\"chip blue\">${esc(info.protocol)}</span> ${esc(info.remark)}</span>",
  "              <span class=\"k\">Address : Port</span><span class=\"v mono\">${esc(info.host)}:${info.port}</span>",
  "              <span class=\"k\">SNI / WS Host</span><span class=\"v mono\">${esc(info.sni)} ${info.wsHost ? `\u00b7 ${esc(info.wsHost)}` : \"\"}</span>",
  "              <span class=\"k\">Path / FP</span><span class=\"v mono\">${esc(info.path)} \u00b7 ${esc(info.fp)}</span>",
  "              <span class=\"k\">Edge TCP Ping</span><span class=\"v\" id=\"uriPingRes\"><span class=\"chip\">Testing...</span></span>",
  "            </div>`;",
  "          }",
  "          const pr = await api(\"/api/tools/ping-host\", { method: \"POST\", body: JSON.stringify({ host: info.host, port: info.port }) });",
  "          const pEl = document.getElementById(\"uriPingRes\");",
  "          if (pEl) {",
  "            pEl.innerHTML = pr.reachable",
  "              ? `<span class=\"chip green\">\u2714 Online \u00b7 ${pr.ping_ms} ms</span>`",
  "              : `<span class=\"chip red\">\u2716 Unreachable (${esc(pr.error || \"timeout\")})</span>`;",
  "          }",
  "        } catch (e) {",
  "          if (out) out.innerHTML = `<span style=\"color:var(--danger)\">\u2716 ${esc(e.message)}</span>`;",
  "        }",
  "        return;",
  "      }",
  "      default:",
  "        return;",
  "    }",
  "  });",
  "",
  "  document.addEventListener(\"click\", (event) => {",
  "    const copy = event.target.closest(\"[data-copy]\");",
  "    if (copy) copyText(copy.getAttribute(\"data-copy\"));",
  "  });",
  "",
  "  document.addEventListener(\"change\", (event) => {",
  "    if (event.target.id === \"statusFilter\") {",
  "      state.userQuery.status = event.target.value;",
  "      state.userQuery.page = 1;",
  "      render();",
  "    }",
  "    if (event.target.id === \"sortFilter\") {",
  "      state.userQuery.sort = event.target.value;",
  "      render();",
  "    }",
  "  });",
  "",
  "  let searchTimer;",
  "  document.addEventListener(\"input\", (event) => {",
  "    if (event.target.id === \"userSearch\") {",
  "      clearTimeout(searchTimer);",
  "      const value = event.target.value;",
  "      searchTimer = setTimeout(() => {",
  "        state.userQuery.search = value;",
  "        state.userQuery.page = 1;",
  "        render();",
  "      }, 350);",
  "    }",
  "  });",
  "",
  "  window.addEventListener(\"scroll\", () => {",
  "    const bar = document.getElementById(\"topbar\");",
  "    if (bar) bar.classList.toggle(\"scrolled\", window.scrollY > 6);",
  "  });",
  "",
  "  window.addEventListener(\"hashchange\", render);",
  "  if (!location.hash) location.hash = \"#/dashboard\";",
  "  render();",
  "})();",
].join("\n");

// src/index.js
var FAVICON = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><rect width="120" height="120" rx="28" fill="#09090b"/><g transform="translate(10 10)"><defs><linearGradient id="pgLionG" x1="15%" y1="5%" x2="85%" y2="95%"><stop offset="0%" stop-color="#fbbf24"/><stop offset="50%" stop-color="#f59e0b"/><stop offset="100%" stop-color="#d97706"/></linearGradient></defs><path d="M50 4 L62 15 L77 12 L82 26 L94 37 L87 52 L91 67 L77 75 L68 89 L50 96 L32 89 L23 75 L9 67 L13 52 L6 37 L18 26 L23 12 L38 15 Z" fill="url(#pgLionG)"/><path d="M50 22 L66 29 L72 44 L67 60 L58 72 L50 78 L42 72 L33 60 L28 44 L34 29 Z" fill="#0f0f12"/><path d="M24 23 L35 27 L29 36 Z" fill="#0f0f12"/><path d="M76 23 L65 27 L71 36 Z" fill="#0f0f12"/><path d="M50 26 L55 34 L50 40 L45 34 Z" fill="url(#pgLionG)"/><path d="M33 41 L46 45 L43 50 L34 46 Z" fill="url(#pgLionG)"/><path d="M67 41 L54 45 L57 50 L66 46 Z" fill="url(#pgLionG)"/><path d="M47 45 L53 45 L52 55 L57 59 L50 65 L43 59 L48 55 Z" fill="url(#pgLionG)"/><path d="M33 54 L41 56 L39 59 L34 57 Z" fill="url(#pgLionG)"/><path d="M67 54 L59 56 L61 59 L66 57 Z" fill="url(#pgLionG)"/><path d="M41 67 L50 72 L59 67 L56 73 L50 76.5 L44 73 Z" fill="url(#pgLionG)"/></g></svg>`;
var SECURITY_HEADERS = {
  "x-content-type-options": "nosniff",
  "referrer-policy": "no-referrer",
  "x-xss-protection": "0"
};
function withHeaders(response, headers) {
  const out = new Response(response.body, response);
  for (const [key, value] of Object.entries(headers)) out.headers.set(key, value);
  return out;
}
function htmlResponse(body, status = 200) {
  return new Response(body, {
    status,
    headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store", ...SECURITY_HEADERS }
  });
}
function textResponse(body, contentType, extra = {}, status = 200) {
  return new Response(body, {
    status,
    headers: { "content-type": `${contentType}; charset=utf-8`, "cache-control": "no-store", ...SECURITY_HEADERS, ...extra }
  });
}
function userInfoHeader(user) {
  return [
    `upload=${user.upload || 0}`,
    `download=${user.download || 0}`,
    `total=${user.dataLimit || 0}`,
    `expire=${user.expire || 0}`
  ].join("; ");
}
function preferredLang(request, settings) {
  const cookie = getCookie(request, "pg_lang");
  if (cookie === "fa" || cookie === "en") return cookie;
  return settings.language === "fa" ? "fa" : "en";
}
async function handleSubscription({ request, env, url, store, state, token, suffix, origin }) {
  const user = findUserBySubToken(state, token);
  const lang = preferredLang(request, state.settings);
  if (!user) {
    return htmlResponse(renderSubError(state.settings, lang === "fa" ? "\u0627\u06cc\u0646 \u0644\u06cc\u0646\u06a9 \u0627\u0634\u062a\u0631\u0627\u06a9 \u0645\u0639\u062a\u0628\u0631 \u0646\u06cc\u0633\u062a \u06cc\u0627 \u0628\u0627\u0637\u0644 \u0634\u062f\u0647 \u0627\u0633\u062a." : "This subscription link is invalid or has been revoked."), 404);
  }
  const hosts = state.hosts.filter((h) => !h.isDisabled).sort((a, b) => (a.sort || 0) - (b.sort || 0));
  const links = buildLinks(user, hosts, state.settings, url.hostname, state.proxies || []);
  const ua = (request.headers.get("user-agent") || "").toLowerCase();
  const accept = (request.headers.get("accept") || "").toLowerCase();
  const fmtParam = (url.searchParams.get("format") || "").toLowerCase();
  const isClashUa = /clash|stash|mihomo|sing-box|singbox/.test(ua);
  const isBrowser = accept.includes("text/html") && !fmtParam && !isClashUa;
  if (suffix === "clash" || suffix === "clash-meta" || fmtParam === "clash" || (!suffix && !isBrowser && isClashUa)) {
    return textResponse(buildClashSubscription(links, user, state.settings), "text/yaml", {
      "subscription-userinfo": userInfoHeader(user),
      "profile-title": `base64:${b64(`${state.settings.panelName || "PasarGuard"} | ${user.username}`)}`
    });
  }
  if (suffix === "v2ray" || suffix === "sub" || fmtParam === "v2ray" || (!suffix && !isBrowser)) {
    return textResponse(buildV2raySubscription(links), "text/plain", {
      "subscription-userinfo": userInfoHeader(user),
      "profile-title": `base64:${b64(`${state.settings.panelName || "PasarGuard"} | ${user.username}`)}`,
      "profile-update-interval": String(clamp(Number(state.settings.subUpdateHours) || 12, 1, 168)),
      "support-url": state.settings.channelUrl || "https://t.me/tuunnel_net"
    });
  }
  if (suffix === "warp" || fmtParam === "warp") {
    const wOut = buildWarpExports(state.settings, user);
    return textResponse(wOut.amneziaConf, "text/plain", {
      "subscription-userinfo": userInfoHeader(user),
      "content-disposition": `inline; filename="pasarguard-warp-${user.username}.conf"`
    });
  }
  if (suffix === "singbox" || suffix === "sing-box" || fmtParam === "singbox") {
    return textResponse(buildSingboxSubscription(links, user, state.settings), "application/json", {
      "subscription-userinfo": userInfoHeader(user)
    });
  }
  if (suffix === "fragment" || fmtParam === "fragment") {
    return textResponse(buildFragmentJson(links, user, state.settings), "application/json", {
      "subscription-userinfo": userInfoHeader(user)
    });
  }
  if (suffix === "info" || suffix === "json" || fmtParam === "json") {
    return textResponse(
      JSON.stringify(
        {
          username: user.username,
          status: userStatus(user),
          upload: user.upload || 0,
          download: user.download || 0,
          total: user.dataLimit || 0,
          used_traffic: user.usedTraffic || 0,
          expire: user.expire || 0,
          sub_url: `${origin}/${state.settings.subPath || "sub"}/${user.subToken}`,
          links: links.map((l) => ({ protocol: l.protocol, remark: l.remark, uri: l.uri }))
        },
        null,
        2
      ),
      "application/json",
      { "subscription-userinfo": userInfoHeader(user) }
    );
  }
  return htmlResponse(
    renderSubPage({
      user,
      links,
      settings: { ...state.settings, language: lang },
      series: trafficSeries(state.traffic, "24h"),
      subUrl: `${origin}/${state.settings.subPath || "sub"}/${user.subToken}`
    })
  );
}
var src_default = {
  async fetch(request, env, ctx) {
    try {
      const url = new URL(request.url);
      const path = url.pathname.replace(/\/+$/, "") || "/";
      const store = new Store(env);
      const upgrade = (request.headers.get("upgrade") || "").toLowerCase();
      if (upgrade === "websocket") {
        return handleProxy(request, env, ctx, store);
      }
      let state;
      try {
        state = await store.get(url.hostname);
      } catch (error) {
        return textResponse(`Storage error: ${error.message}`, "text/plain", { "cache-control": "no-store" }, 500);
      }
      const session = await getSession(request, state, env);
      const lang = preferredLang(request, state.settings);
      const theme = state.settings.theme === "light" ? "light" : "dark";
      const origin = `${url.protocol}//${url.host}`;
      try {
        if (path === "/favicon.svg") {
          return new Response(FAVICON, { headers: { "content-type": "image/svg+xml", "cache-control": "public, max-age=86400" } });
        }
        if (path === "/health") {
          return textResponse(JSON.stringify({ ok: true, panel: state.settings.panelName, version: state.settings.panelVersion, users: state.users.length }), "application/json");
        }
        if (path.startsWith("/api/")) {
          const response = await handleApi({ request, env, ctx, url, state, store, session, origin });
          return withHeaders(response, { "cache-control": "no-store", ...SECURITY_HEADERS });
        }
        const stealthCfg = state.settings.stealth || {};
        const secretPath = "/" + String(stealthCfg.secretPath || "admin-edge").replace(/^\/+|\/+$/g, "");
        const renderDecoy = async () => {
          if (stealthCfg.decoyMode === "proxy" && stealthCfg.decoyUrl && /^https?:\/\//i.test(stealthCfg.decoyUrl)) {
            try {
              const target = new URL(stealthCfg.decoyUrl);
              const proxied = await fetch(target.origin + url.pathname + url.search, {
                headers: { "user-agent": request.headers.get("user-agent") || "Mozilla/5.0" }
              });
              return new Response(proxied.body, { status: proxied.status, headers: { "content-type": proxied.headers.get("content-type") || "text/html; charset=utf-8" } });
            } catch {}
          }
          return htmlResponse(`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Cloud Telemetry Status</title><style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#0b1120;color:#e2e8f0;font-family:system-ui,-apple-system,sans-serif}.box{max-width:460px;padding:32px;border-radius:16px;background:#111827;border:1px solid #1f2937;text-align:center}.dot{display:inline-block;width:10px;height:10px;border-radius:50%;background:#22c55e;margin-right:8px}h1{font-size:20px;margin:0 0 8px}p{color:#94a3b8;font-size:14px;line-height:1.6;margin:0}</style></head><body><div class="box"><h1><span class="dot"></span>All Systems Operational</h1><p>Edge distribution node <b>${url.hostname}</b> is healthy and serving static telemetry assets normally.</p></div></body></html>`, 200);
        };
        if (stealthCfg.enabled && path === secretPath) {
          if (session) return Response.redirect(`${origin}/`, 302);
          return htmlResponse(renderLogin({ settings: state.settings, lang, theme }));
        }
        if (path === "/login") {
          if (session) return Response.redirect(`${origin}/`, 302);
          if (stealthCfg.enabled) return renderDecoy();
          return htmlResponse(renderLogin({ settings: state.settings, lang, theme }));
        }
        if (path === "/assets/app.js") {
          return new Response(app_client_default, {
            headers: {
              "content-type": "application/javascript; charset=utf-8",
              "cache-control": "public, max-age=300",
              ...SECURITY_HEADERS
            }
          });
        }
        const subPath = (state.settings.subPath || "sub").replace(/[^a-zA-Z0-9_-]/g, "");
        const segments = path.split("/").filter(Boolean);
        const isSubPath = segments[0] === "sub" || segments[0] === subPath;
        if (isSubPath && segments[1]) {
          const token = segments[1];
          const suffix = segments[2] || "";
          return handleSubscription({ request, env, url, store, state, token, suffix, origin });
        }
        if (["/proxy", "/trojan", "/ws", "/vless", "/vless-ws", "/trojan-ws"].includes(path)) {
          return handleProxy(request, env, ctx, store);
        }
        if (path === "/subscribe" && url.searchParams.get("token")) {
          return Response.redirect(`${origin}/sub/${url.searchParams.get("token")}`, 302);
        }
        if (path === "/" || path === "/dashboard" || path === "/dashboard/") {
          if (!session) return stealthCfg.enabled ? renderDecoy() : Response.redirect(`${origin}/login`, 302);
          return htmlResponse(renderDashboardShell({ settings: state.settings, admin: { username: session.admin.username, role: session.admin.role, id: session.admin.id }, lang, theme }));
        }
        if (path.startsWith("/api")) return textResponse(JSON.stringify({ error: "Not found" }), "application/json", {}, 404);
        if (session) {
          return htmlResponse(renderDashboardShell({ settings: state.settings, admin: { username: session.admin.username, role: session.admin.role, id: session.admin.id }, lang, theme }), 200);
        }
        return stealthCfg.enabled ? renderDecoy() : Response.redirect(`${origin}/login`, 302);
      } catch (error) {
        return textResponse(JSON.stringify({ error: error.message }), "application/json", {}, 500);
      }
    } catch (fatal) {
      return new Response("Worker Runtime Error: " + (fatal && fatal.stack ? fatal.stack : String(fatal)), {
        status: 500,
        headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" }
      });
    }
  },
  async scheduled(event, env, ctx) {
    try {
      const store = new Store(env);
      const state = await store.get("");
      const now = nowSec();
      let dirty = false;

      // 1. Per-user automatic traffic reset (daily / weekly / monthly)
      const resetSpans = { daily: 86400, weekly: 7 * 86400, monthly: 30 * 86400 };
      for (const u of (state.users || [])) {
        const span = resetSpans[u.trafficReset];
        if (span && now - (u.lastResetAt || u.createdAt || 0) >= span) {
          u.usedTraffic = 0;
          u.upload = 0;
          u.download = 0;
          u.lastResetAt = now;
          u.warnedQuota = false;
          if (u.status === "limited") u.status = "active";
          dirty = true;
        }
        // 2. Admin Alert Bot: notify once if user >90% quota or <24h expiry
        if (state.settings.telegramBot && state.settings.telegramChatId && userStatus(u, now) === "active") {
          if (u.dataLimit > 0 && u.usedTraffic / u.dataLimit >= 0.9 && !u.warnedQuota) {
            u.warnedQuota = true;
            dirty = true;
            sendTelegramAlert(state, ctx, `📊 <b>Quota Warning (90%+)</b>\nUser: <code>${u.username}</code>\nUsed: ${formatBytes(u.usedTraffic)} / ${formatBytes(u.dataLimit)}`);
          }
          if (u.expire > 0 && u.expire - now > 0 && u.expire - now <= 86400 && !u.warnedExpire) {
            u.warnedExpire = true;
            dirty = true;
            sendTelegramAlert(state, ctx, `⏳ <b>Expiring Soon (&lt;24h)</b>\nUser: <code>${u.username}</code>`);
          }
        }
      }

      // 3. Background External Proxy Auto-Heal (tests up to 6 proxies per tick)
      if (state.settings.proxyAutoHeal && Array.isArray(state.proxies) && state.proxies.length) {
        for (const px of state.proxies.slice(0, 6)) {
          if (now - (px.lastTestAt || 0) < 1800) continue;
          try {
            const parsed = px.host ? { host: px.host, port: px.port } : parseHostPort(String(px.address || "").replace(/^(?:socks5|https?):\/\//i, "").replace(/^[^@]+@/, ""), 443);
            const r = await testExternalProxy({ host: parsed.host, port: parsed.port, username: px.username || "", password: px.password || "", protocol: px.type || px.protocol || "auto" });
            px.working = !!r.working;
            px.status = r.working ? "online" : "offline";
            px.latency = r.working ? r.ping_ms : 0;
            px.ping_ms = px.latency;
            px.lastTestAt = now;
            px.error = r.error || "";
            dirty = true;
          } catch {}
        }
      }

      if (dirty) await store.save(state, ctx);

      // 4. Dedicated Channel Bot scheduled publishing
      const ch = state && state.settings && state.settings.channelBot;
      if (ch && ch.enabled && ch.token && ch.channel && (!ch.nextRunAt || now >= ch.nextRunAt)) {
        const origin = state.settings.lastOrigin || (state.settings.subDomain ? `https://${state.settings.subDomain.replace(/^https?:\/\//, "").replace(/\/+$/, "")}` : "");
        if (origin) await runChannelBotOnce(state, store, ctx, origin);
      }
    } catch {}
  }
};
export {
  src_default as default
};