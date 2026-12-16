<div align="center">

<img src="./assets/banner.svg" alt="PasarGuard Edge — Quantum Cloudflare Panel" width="100%" />

<br/><br/>

[![Telegram Channel](https://img.shields.io/badge/TELEGRAM-@tuunnel__net-0EA5E9?style=for-the-badge&logo=telegram&logoColor=white)](https://t.me/tuunnel_net)
[![Cloudflare Workers](https://img.shields.io/badge/CLOUDFLARE-WORKERS%20%26%20PAGES-F38020?style=for-the-badge&logo=cloudflare&logoColor=white)](https://workers.cloudflare.com/)
[![Core Protocols](https://img.shields.io/badge/ENGINE-VLESS%20%2B%20TROJAN%200--RTT-6366F1?style=for-the-badge)](#inbounds)
[![Interface](https://img.shields.io/badge/UI-BILINGUAL%20EN%20%2F%20FA-F59E0B?style=for-the-badge)](#features)
[![Zero Dependency](https://img.shields.io/badge/BUILD-SINGLE%20FILE%20EDGE-10B981?style=for-the-badge)](#quick-deploy)

<h2>
  🌌 Serverless VLESS &amp; Trojan 0-RTT Panel on Cloudflare Edge<br/>
  <sub>پنل مدیریت نسل جدید و فضایی پاسارگارد بر بستر کلودفلر — بدون نیاز به VPS</sub>
</h2>

<p>
  <a href="#quick-deploy">🚀 Quick Deploy</a> •
  <a href="#architecture">🛰️ Architecture</a> •
  <a href="#features">✨ Features</a> •
  <a href="#inbounds">⚡ 0-RTT Inbounds</a> •
  <a href="#endpoints">🔗 Subscription API</a> •
  <a href="#troubleshooting">🛠️ Troubleshooting</a>
</p>

</div>

---

<a id="architecture"></a>
## 🛰️ Cosmic Edge Architecture | معماری شبکه لبه

**PasarGuard Edge** runs a complete management dashboard, smart subscription portal, offline ISO-18004 SVG QR engine, and low-latency **VLESS + Trojan WebSocket (0-RTT Early Data)** proxy core inside a single zero-dependency `_worker.js` file directly on Cloudflare's global Anycast network.

**پاسارگارد کلودفلر** تمام امکانات یک پنل مدیریت حرفه‌ای، صفحه اشتراک اختصاصی با QR آفلاین و موتور پرسرعت **VLESS و Trojan با فناوری 0-RTT** را در قالب یک فایل یکپارچه (`_worker.js`) مستقیماً روی لبه شبکه جهانی کلودفلر اجرا می‌کند؛ بدون نیاز به سرور مجازی و با کمترین تاخیر ممکن.

<div align="center">
  <img src="./assets/preview.svg" alt="PasarGuard Edge Data Flow" width="100%" />
</div>

---

<a id="features"></a>
## ✨ Key Capabilities | قابلیت‌های کلیدی

<table>
  <thead>
    <tr>
      <th width="26%">Module</th>
      <th width="37%">English Overview</th>
      <th width="37%" align="right">توضیحات فارسی</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><b>🦁 Golden Lion UI</b></td>
      <td>Obsidian Dark &amp; Crisp Light themes with instant RTL Persian / LTR English switching.</td>
      <td align="right">رابط کاربری اختصاصی پاسارگارد با تم تیره و روشن و پشتیبانی کامل فارسی (راست‌چین) و انگلیسی</td>
    </tr>
    <tr>
      <td><b>⚡ True 0-RTT Engine</b></td>
      <td>Native <code>Sec-WebSocket-Protocol</code> early-data decoding for VLESS &amp; Trojan over WSS.</td>
      <td align="right">پشتیبانی واقعی از <code>0-RTT Early Data</code> برای کاهش شدید پینگ و اتصال لحظه‌ای</td>
    </tr>
    <tr>
      <td><b>🛡️ Auto ProxyIP Failover</b></td>
      <td>Automatic retry through multi-ProxyIP fallback when connecting to Cloudflare-proxied targets.</td>
      <td align="right">تشخیص و عبور هوشمند از سایت‌های کلودفلری با سیستم جایگزین چندگانه ProxyIP</td>
    </tr>
    <tr>
      <td><b>📡 Offline SVG QR Engine</b></td>
      <td>Zero external API calls; crisp vector QR codes generated locally for subscriptions &amp; configs.</td>
      <td align="right">تولید کاملاً آفلاین و فوری بارکد QR بدون وابستگی به هیچ سرویس خارجی</td>
    </tr>
    <tr>
      <td><b>🎯 Smart Sub Router</b></td>
      <td>Serves interactive HTML portal to browsers and Base64 / Clash YAML to proxy apps automatically.</td>
      <td align="right">تشخیص خودکار مرورگر و کلاینت‌های v2rayNG، Hiddify، Streisand، V2Box و Clash</td>
    </tr>
    <tr>
      <td><b>💾 KV &amp; D1 Auto-Sync</b></td>
      <td>Persistent storage via Cloudflare KV or D1 SQLite with write-throttling protection.</td>
      <td align="right">ذخیره‌سازی پایدار در KV یا D1 با مدیریت هوشمند نرخ نوشتن برای جلوگیری از خطای Rate Limit</td>
    </tr>
  </tbody>
</table>

---

<a id="quick-deploy"></a>
## 🚀 Quick Deploy | استقرار سریع روی کلودفلر

### Step 1 — Push to GitHub | آپلود در گیت‌هاب
1. Create a new **Private** repository on GitHub (recommended for security).
2. Extract and upload `_worker.js`, `wrangler.toml`, `package.json`, `README.md`, `.gitignore`, and the `assets/` folder directly to the **repository root**.

### Step 2 — Deploy on Cloudflare Workers | اتصال به کلودفلر
1. Open **[Cloudflare Dashboard](https://dash.cloudflare.com/)** → **Workers & Pages** → **Create** → **Import a repository**.
2. Choose your repository and click **Deploy**. Cloudflare automatically reads `wrangler.toml` and deploys `_worker.js`.

### Step 3 — Bind KV Namespace *(Required)* | اتصال دیتابیس KV
1. Navigate to **Storage & Databases** → **KV** → **Create a namespace** (e.g. `pasarguard-kv`).
2. Open your Worker → **Settings** → **Bindings** → **Add** → **KV Namespace**:
   * **Variable name:** `KV` *(exact uppercase)*
   * **KV namespace:** `pasarguard-kv`

### Step 4 — Configure Admin Secrets | تنظیم اطلاعات ورود مدیر
Go to **Settings** → **Variables and Secrets** and configure:
* `ADMIN_USER` → Your desired username *(default: `admin`)*
* `ADMIN_PASS` → A strong password *(store as **Secret**)*
* `SESSION_SECRET` *(optional)* → Random 48-character secret for HMAC-SHA256 sessions

### Step 5 — Custom Domain & Sync | دامنه شخصی و همگام‌سازی
1. Attach a custom domain under **Settings** → **Domains & Routes** → **Add Custom Domain**.
2. Sign in to the panel → **Inbounds & Hosts** → click **Sync Domain**.

---

<a id="inbounds"></a>
## ⚡ Pre-Configured 0-RTT Inbounds | اینباندهای آماده

| Inbound Profile | Protocol | Path | Transport | Notes |
| :--- | :---: | :--- | :---: | :--- |
| **Fast VLESS (0-RTT)** | `VLESS` | `/vless-ws?ed=2560` | WSS + TLS | Direct Worker / Custom Domain |
| **Fast CDN Clean IP** | `VLESS` | `/vless-ws?ed=2560` | WSS + TLS | Anycast Clean IP + Worker SNI |
| **Fast Trojan (0-RTT)** | `Trojan` | `/trojan-ws?ed=2560` | WSS + TLS | SHA-224 Auth + Zero-Header Relay |

---

<a id="endpoints"></a>
## 🔗 Subscription & Health Endpoints | آدرس‌های اشتراک و وضعیت

| Endpoint | Format | Compatible Clients |
| :--- | :--- | :--- |
| `/sub/<token>` | Smart Auto | Browsers (Portal), v2rayNG, Hiddify, V2Box, Streisand, Clash |
| `/sub/<token>/v2ray` | Base64 Text | v2rayNG, v2rayN, Hiddify, Shadowrocket, Nekoray |
| `/sub/<token>/clash` | Clash / Mihomo YAML | Clash Verge Rev, Mihomo, Stash, Clash Meta |
| `/sub/<token>/json` | JSON Metadata | Telegram bots, billing panels, custom scripts |
| `/health` | JSON Status | Uptime monitors & deployment verification |

---

<details>
<summary><b>⚙️ Environment Variables &amp; Bindings Reference | جدول متغیرهای محیطی (کلیک کنید)</b></summary>
<br/>

| Name | Type | Required | Description |
| :--- | :--- | :---: | :--- |
| `KV` | KV Namespace | **Yes** | Primary storage for users, traffic &amp; settings |
| `DB` | D1 Database | Optional | Auto-migrating SQLite storage (`kv_store` table) |
| `ADMIN_USER` | Text Var | Recommended | Owner username (default: `admin`) |
| `ADMIN_PASS` | Secret | Recommended | Owner password (default: `admin`) |
| `SESSION_SECRET` | Secret | Optional | Custom HMAC-SHA256 signing secret |

</details>

<details>
<summary id="troubleshooting"><b>🛠️ Troubleshooting | عیب‌یابی و رفع مشکلات احتمالی (کلیک کنید)</b></summary>
<br/>

* **Cloudflare Error 1101:** Check live logs via `npx wrangler tail --status error` and verify `_worker.js` is located in the root directory.
* **Users disappear or session logs out:** Verify a KV namespace is bound with the exact variable name **`KV`** under **Settings → Bindings**.
* **Cloudflare-proxied websites don't open through tunnel:** Open **Settings → Connection** inside the panel and set a working **Proxy IP** (supports comma-separated fallback list).
* **Custom domain not reflected in configs:** Open **Inbounds & Hosts** and click **Sync Domain**.

</details>

---

<div align="center">

<img src="./assets/logo.svg" alt="PasarGuard Logo" width="56" />

<br/>

[![Join Channel](https://img.shields.io/badge/JOIN%20OFFICIAL%20CHANNEL-@tuunnel__net-0EA5E9?style=for-the-badge&logo=telegram&logoColor=white)](https://t.me/tuunnel_net)

<sub>Crafted for ultra-low-latency edge networking • Powered by <b>PasarGuard Edge</b></sub>

</div>
