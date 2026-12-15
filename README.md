<div align="center">

<img src="./assets/banner.svg" alt="PasarGuard Edge Panel" width="100%" />

<br/>

[![Creator Channel](https://img.shields.io/badge/Telegram-@tuunnel__net-26A5E4?style=for-the-badge&logo=telegram&logoColor=white)](https://t.me/tuunnel_net)
[![Cloudflare Workers](https://img.shields.io/badge/Cloudflare-Workers%20%26%20Pages-F38020?style=for-the-badge&logo=cloudflare&logoColor=white)](https://workers.cloudflare.com/)
[![Protocols](https://img.shields.io/badge/Protocols-VLESS%20%7C%20Trojan%200--RTT-2563EB?style=for-the-badge)](#fast-connect-inbounds)
[![UI Theme](https://img.shields.io/badge/UI-PasarGuard%20Bilingual%20EN%2FFA-F59E0B?style=for-the-badge)](#key-features)
[![Zero Dependencies](https://img.shields.io/badge/Build-Zero%20Dependencies-22C55E?style=for-the-badge)](#quick-deploy)

<h3>
  Serverless VLESS &amp; Trojan 0-RTT Management Panel on Cloudflare Edge<br/>
  <sub>پنل مدیریت پیشرفته، پرسرعت و بدون نیاز به سرور پاسارگارد بر بستر کلودفلر</sub>
</h3>

[Creator Channel (`@tuunnel_net`)](https://t.me/tuunnel_net) · [Quick Deploy](#quick-deploy) · [Fast-Connect Inbounds](#fast-connect-inbounds) · [Subscription API](#subscription-endpoints) · [Troubleshooting](#troubleshooting)

</div>

---

## Overview | معرفی پروژه

**PasarGuard Edge Panel** brings the complete PasarGuard management experience directly to **Cloudflare Workers** and **Cloudflare Pages** inside a single, zero-dependency `_worker.js` runtime. Designed for maximum speed and reliability, it combines a full Persian/English admin dashboard, an interactive user subscription portal with built-in offline SVG QR codes, and a low-latency **VLESS & Trojan WebSocket (0-RTT Early Data)** tunnel engine.

**پاسارگارد کلودفلر** یک پنل مدیریت کامل و بدون نیاز به سرور مجازی (VPS) است که مستقیماً روی شبکه لبه کلودفلر اجرا می‌شود. این پروژه شامل پنل مدیریت حرفه‌ای با هویت بصری پاسارگارد، صفحه اشتراک اختصاصی کاربران با QR Code آفلاین و هسته پرسرعت **VLESS و Trojan با پشتیبانی از 0-RTT Early Data** در یک فایل واحد (`_worker.js`) است.

<div align="center">
  <img src="./assets/preview.svg" alt="PasarGuard Edge Architecture" width="100%" />
</div>

---

## Key Features | امکانات کلیدی

| Feature | Description | توضیحات فارسی |
| :--- | :--- | :--- |
| **PasarGuard Golden Lion UI** | Authentic obsidian dark & crisp light themes with full RTL Persian and LTR English switching. | رابط کاربری کامل پاسارگارد با نشان شیر طلایی، تم تیره و روشن و پشتیبانی کامل از فارسی و انگلیسی |
| **Clean 0-User Initial State** | Starts with **0 pre-made users** and clean traffic counters so you have full control from the first login. | شروع کاملاً تمیز با **۰ کاربر** تا مدیر پنل از ابتدا کاربران واقعی خود را بسازد |
| **0-RTT Fast-Connect Inbounds** | Pre-configured **Fast VLESS (`?ed=2560`)**, **Anycast Clean IP CDN**, and **Fast Trojan** endpoints. | اینباندهای اختصاصی پرسرعت با فناوری 0-RTT و پشتیبانی از آی‌پی تمیز کلودفلر |
| **1-Click Domain Sync** | Automatically updates all host addresses, SNI, and Host headers to your active Worker or Custom Domain. | همگام‌سازی خودکار تمام اینباندها با دامنه ورکر یا دامنه شخصی تنها با یک کلیک |
| **Built-In Offline QR Codes** | Generates ISO-18004 SVG QR codes locally in the browser for both Subscription URLs and individual configs. | ساخت بارکد QR آفلاین بدون نیاز به سرویس خارجی در پنل ادمین و صفحه اشتراک کاربر |
| **Smart Subscription Router** | Serves HTML Dashboard to browsers and Base64 / Clash YAML directly to proxy clients on `/sub/<token>`. | تشخیص هوشمند مرورگر و کلاینت‌های v2rayNG، Hiddify، Streisand و Clash روی لینک اشتراک |
| **KV & D1 Auto-Persistence** | Supports Cloudflare **KV** (`KV`) and auto-migrating **D1 SQLite** (`DB`) with multi-ProxyIP fallback. | ذخیره‌سازی پایدار در KV یا D1 کلودفلر به همراه سیستم خودکار ProxyIP برای سایت‌های کلودفلری |

---

## Quick Deploy | آموزش نصب و راه‌اندازی سریع

### 1. Upload to GitHub | آپلود در گیت‌هاب
1. Create a **Private** repository on GitHub.
2. Upload all files from this package (`_worker.js`, `wrangler.toml`, `package.json`, `README.md`, and the `assets/` folder) directly to the **root** of your repository.

### 2. Deploy on Cloudflare Workers | اتصال به کلودفلر
1. Open [Cloudflare Dashboard](https://dash.cloudflare.com/) → **Workers & Pages** → **Create** → **Import a repository**.
2. Select your GitHub repository and click **Deploy** *(Cloudflare automatically uses `wrangler.toml` and deploys `_worker.js`)*.

### 3. Bind KV Storage (Required) | اتصال دیتابیس KV
1. Go to **Storage & Databases** → **KV** → **Create a namespace** (e.g. `pasarguard-kv`).
2. Open your Worker → **Settings** → **Bindings** → **Add** → **KV Namespace**:
   * **Variable name:** `KV` *(must be exact)*
   * **KV namespace:** select `pasarguard-kv`

### 4. Set Admin Credentials | تنظیم نام کاربری و رمز عبور
Go to **Settings** → **Variables and Secrets** and add:
* `ADMIN_USER` = your admin username *(default: `admin`)*
* `ADMIN_PASS` = your strong password *(default: `admin`)*

### 5. Attach Custom Domain (Recommended) | اتصال دامنه شخصی
1. Go to **Settings** → **Domains & Routes** → **Add** → **Custom Domain** (e.g. `panel.yourdomain.com`).
2. Log in to your panel, open **Inbounds & Hosts**, and click **Sync Domain**.

---

## Fast-Connect Inbounds | اینباندهای اختصاصی پرسرعت

| Inbound Name | Protocol | Path | Transport | Notes |
| :--- | :---: | :--- | :---: | :--- |
| **Fast VLESS (WS + TLS + 0-RTT)** | `VLESS` | `/vless-ws?ed=2560` | WebSocket + TLS | 0-RTT Early Data via `Sec-WebSocket-Protocol` |
| **Fast CDN Clean IP (VLESS 0-RTT)** | `VLESS` | `/vless-ws?ed=2560` | WebSocket + TLS | Uses Anycast Clean IP (`104.16.132.229`) + Worker SNI |
| **Fast Trojan (WS + TLS + 0-RTT)** | `Trojan` | `/trojan-ws?ed=2560` | WebSocket + TLS | High-speed SHA-224 authenticated Trojan tunnel |

---

## Subscription Endpoints | لینک‌های خروجی اشتراک

| Endpoint | Output Format | Compatible Clients |
| :--- | :--- | :--- |
| `/sub/<token>` | Smart Auto (HTML / V2Ray / Clash) | Browsers, v2rayNG, Hiddify, Streisand, V2Box, Clash |
| `/sub/<token>/v2ray` | Base64 Plain Text | v2rayNG, Hiddify, v2rayN, Shadowrocket, Nekoray |
| `/sub/<token>/clash` | Clash / Mihomo YAML | Clash Verge Rev, Mihomo, Stash, Clash Meta |
| `/sub/<token>/json` | JSON Metadata | Bots, billing panels & custom integrations |

---

## Environment Variables & Bindings | متغیرهای محیطی

| Variable / Binding | Type | Required | Purpose |
| :--- | :--- | :---: | :--- |
| `KV` | KV Namespace | **Yes** | Persistent storage for users, traffic, and settings |
| `DB` | D1 Database | Optional | Auto-initialized SQLite fallback (`kv_store` table) |
| `ADMIN_USER` | Plaintext Var | Recommended | Owner admin login username (default: `admin`) |
| `ADMIN_PASS` | Secret Var | Recommended | Owner admin login password (default: `admin`) |
| `SESSION_SECRET` | Secret Var | Optional | Custom HMAC-SHA256 secret key for session tokens |

---

## Troubleshooting | رفع مشکلات احتمالی

* **Build fails in Cloudflare CI/CD:** Ensure `_worker.js` and `wrangler.toml` are in the **root** of your GitHub repository (not inside a subfolder).
* **Login session expires or users reset:** Make sure a **KV Namespace** with the exact binding name **`KV`** is attached under **Settings → Bindings**.
* **Cloudflare-hosted websites fail to open through tunnel:** Verify **Proxy IP** in **Settings → Connection** is set (default: `proxyip.fxxk.dedyn.io:443`).

---

<div align="center">

<a href="https://t.me/tuunnel_net">
  <img src="https://img.shields.io/badge/Join%20Creator%20Channel-@tuunnel__net-26A5E4?style=for-the-badge&logo=telegram&logoColor=white" alt="Creator Channel @tuunnel_net" />
</a>

<br/>
<sub>Engineered for high-speed edge networking · Powered by <b>PasarGuard</b></sub>

</div>
