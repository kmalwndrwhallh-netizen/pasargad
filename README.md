<div align="center">

<img src="./assets/banner.svg" alt="PasarGuard Edge v4.2 — Quantum Proxy & Edge Panel" width="100%" />

<br/><br/>

[![Telegram Channel](https://img.shields.io/badge/TELEGRAM-@tuunnel__net-0EA5E9?style=for-the-badge&logo=telegram&logoColor=white)](https://t.me/tuunnel_net)
[![Cloudflare Edge](https://img.shields.io/badge/EDGE-WORKERS%20%26%20PAGES-F38020?style=for-the-badge&logo=cloudflare&logoColor=white)](https://workers.cloudflare.com/)
[![Protocols](https://img.shields.io/badge/CORE-VLESS%20%7C%20TROJAN%20%7C%20SOCKS5-6366F1?style=for-the-badge)](#architecture)
[![Anti-DPI](https://img.shields.io/badge/ANTI--DPI-0--RTT%20%2B%20FRAGMENT-A855F7?style=for-the-badge)](#features)
[![Version](https://img.shields.io/badge/RELEASE-v4.2%20PRO-10B981?style=for-the-badge)](#deploy)

<h1>PasarGuard Edge v4.2 — Serverless Multi-Location Proxy Panel</h1>
<p><b>پنل مدیریت حرفه‌ای، پرسرعت و چندلوکیشن پاسارگارد روی لبه کلودفلر — بدون نیاز به VPS</b></p>

<p>
  <a href="#features">⚡ امکانات کلیدی</a> •
  <a href="#architecture">🛰️ معماری شبکه</a> •
  <a href="#deploy">🚀 نصب سریع</a> •
  <a href="#scanner-proxy">🌍 اسکنر و پروکسی</a> •
  <a href="#endpoints">🔗 لینک‌های اشتراک</a>
</p>

</div>

---

<a id="architecture"></a>
## 🛰️ Architecture | معماری و جریان ترافیک

**PasarGuard Edge v4.2** یک موتور کامل مدیریت و تانل شبکه است که در قالب یک فایل یکپارچه و بدون وابستگی (`_worker.js`) روی شبکه جهانی Anycast کلودفلر اجرا می‌شود. از اسکن آی‌پی تمیز و انتخاب لوکیشن خروجی (ProxyIP و SOCKS5) برای هر کاربر گرفته تا خروجی Fragment ضد فیلترینگ، Clash YAML و QR آفلاین — همه‌چیز مستقیماً داخل خود پنل مدیریت می‌شود.

<div align="center">
  <img src="./assets/preview.svg" alt="PasarGuard Edge v4.2 Architecture" width="100%" />
</div>

---

<a id="features"></a>
## ⚡ Flagship Features | امکانات نسل جدید

<table>
  <thead>
    <tr>
      <th width="25%">Feature</th>
      <th width="37%">Capabilities</th>
      <th width="38%" align="right">توضیحات فارسی</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><b>🛰️ Dual-Engine IP Scanner</b></td>
      <td>Hybrid ISP-direct &amp; Edge TCP-443 Clean IP scanner + instant <code>CloudflareSpeedTest</code> paste parser &amp; 1-click config injection.</td>
      <td align="right">اسکنر دوگانه آی‌پی تمیز + تشخیص خودکار خروجی <code>CloudflareSpeedTest</code> و تزریق یک‌کلیک مستقیم داخل کانفیگ همه کاربران</td>
    </tr>
    <tr>
      <td><b>🌍 Multi-Location Proxy Hub</b></td>
      <td>Add unlimited <b>ProxyIP</b> &amp; <b>SOCKS5</b> exits per country (DE, NL, US, SG, etc.), run live TCP ping tests, and hunt fresh proxies via built-in sources.</td>
      <td align="right">مدیریت نامحدود پروکسی‌های <b>ProxyIP</b> و <b>SOCKS5</b> برای کشورهای مختلف، تست پینگ زنده و بخش اختصاصی منابع برداشتن پروکسی تمیز</td>
    </tr>
    <tr>
      <td><b>🎯 Per-User Geo Routing</b></td>
      <td>Assign one or multiple exit locations directly inside the <b>Create / Edit User</b> modal — traffic routes natively via <code>?px=&lt;id&gt;</code>.</td>
      <td align="right">انتخاب مستقیم پروکسی و لوکیشن خروجی هنگام ساخت یا ویرایش هر کاربر؛ ساخت خودکار کانفیگ اختصاصی با پرچم همان کشور</td>
    </tr>
    <tr>
      <td><b>🚀 First-Run Connect Wizard</b></td>
      <td>Interactive 3-step launchpad on first login: scan/add Clean IP, test proxy locations, and issue a working subscription in under 60 seconds.</td>
      <td align="right">ویزارد هوشمند اولین ورود: اسکن آی‌پی تمیز، افزودن به کانفیگ، تست لوکیشن‌ها و ساخت اولین اشتراک فعال در کمتر از یک دقیقه</td>
    </tr>
    <tr>
      <td><b>🛡️ Anti-DPI TLS Fragment</b></td>
      <td>Built-in customizable TLS Fragment generator (<code>tlshello</code>, length &amp; interval) exported ready-to-import on <code>/sub/&lt;token&gt;/fragment</code>.</td>
      <td align="right">تنظیمات کامل Fragment ضد فیلترینگ با خروجی JSON آماده ایمپورت در v2rayNG، v2rayN و Hiddify</td>
    </tr>
    <tr>
      <td><b>⚡ True 0-RTT + SOCKS5 Core</b></td>
      <td>Zero-header Trojan &amp; 0-RTT VLESS WebSocket engine with native RFC-1928 SOCKS5 handshakes and auto ProxyIP failover.</td>
      <td align="right">هسته پرسرعت VLESS و Trojan با <code>0-RTT Early Data</code>، پشتیبانی بومی از SOCKS5 و جایگزینی خودکار در برابر اختلال</td>
    </tr>
    <tr>
      <td><b>💾 1-Click Backup &amp; Restore</b></td>
      <td>Export and restore all users, clean IPs, proxies, hosts, and settings as a single portable JSON snapshot.</td>
      <td align="right">بکاپ‌گیری و بازیابی کامل تمام کاربران، پروکسی‌ها، آی‌پی‌های تمیز و تنظیمات پنل تنها با یک کلیک</td>
    </tr>
    <tr>
      <td><b>📡 Smart Sub &amp; Offline QR</b></td>
      <td>Auto-detects browsers, v2rayNG, v2rayN, Hiddify, Karing, Streisand &amp; Clash Meta with built-in vector SVG QR codes.</td>
      <td align="right">صفحه اشتراک اختصاصی با تشخیص هوشمند کلاینت، خروجی Base64 / Clash / Fragment و تولید آفلاین QR بدون سرویس خارجی</td>
    </tr>
  </tbody>
</table>

---

<a id="deploy"></a>
## 🚀 Quick Deployment | آموزش راه‌اندازی در ۲ دقیقه

### 1. Upload to GitHub | آپلود در مخزن گیت‌هاب
Upload `_worker.js`, `wrangler.toml`, `package.json`, `README.md`, `.gitignore`, and the `assets/` folder directly to the **root** of a **Private** GitHub repository.

### 2. Deploy on Cloudflare | اتصال به کلودفلر
* **Workers:** Go to **Cloudflare Dashboard → Workers & Pages → Create → Continue with GitHub**, select your repo, choose a clean project name, and click **Deploy**.
* **Pages *(Alternative)*:** Choose **Pages → Import an existing Git repository** and deploy directly to `*.pages.dev`.

### 3. Bind KV Database *(Required)* | اتصال دیتابیس KV
1. Open **Storage & Databases → KV** and create a namespace (e.g. `pasarguard-kv`).
2. Inside your Worker/Pages project go to **Settings → Bindings → Add → KV Namespace**:
   * **Variable name:** `KV` *(must be exact uppercase)*
   * **KV namespace:** select the namespace you created.

### 4. Set Admin Credentials | تنظیم رمز عبور امن
Under **Settings → Variables and Secrets**:
* `ADMIN_USER` = your admin username *(default: `admin`)*
* `ADMIN_PASS` = your strong password *(save as **Secret**)*
* `SESSION_SECRET` *(optional)* = 48-char random secret for HMAC-SHA256 sessions

---

<a id="scanner-proxy"></a>
## 🌍 Workflow: Clean IP + Multi-Location Proxy | روش اتصال تضمینی

1. **Login & Launch Wizard:** Open your panel URL — the **Quick Connect Wizard** opens automatically on first entry.
2. **Scan or Add Clean IP:** Click **Auto Scan Clean IPs** (with VPN off) or paste your scanned IPs / pick a Clean Domain, then hit **Add to Config**.
3. **Add Your Locations in Proxy Hub:** Open **Proxy Hub (`پروکسی و لوکیشن`)**, use the built-in **FOFA / Shodan / Censys** queries to grab fresh ProxyIPs or SOCKS5 relays for Germany, Netherlands, USA, Turkey, etc., add them, and run **Test All Ping**.
4. **Assign Locations to Users:** When creating a user, check the countries/proxies you want — their subscription link immediately generates location-tagged, Clean-IP-accelerated configs!

---

<a id="endpoints"></a>
## 🔗 Subscription & API Endpoints | خروجی‌های اشتراک

| Endpoint | Output | Best For |
| :--- | :--- | :--- |
| `/sub/<token>` | Smart Auto (Portal / Base64 / Clash) | Browsers, v2rayNG, v2rayN, Hiddify, Karing, Streisand |
| `/sub/<token>/v2ray` | Base64 Subscription | v2rayNG, v2rayN, Shadowrocket, V2Box |
| `/sub/<token>/clash` | Clash / Mihomo YAML | Clash Verge Rev, Clash Meta, Stash |
| `/sub/<token>/fragment` | Xray Anti-DPI Fragment JSON | Strict DPI networks (v2rayNG / v2rayN / Hiddify) |
| `/sub/<token>/singbox` | Sing-box Full Routing JSON | Sing-box, Nekobox, Hiddify Next, Karing |
| `/sub/<token>/json` | JSON User Metadata | Telegram bots & billing automation |
| `/health` | Live JSON Health Check | Uptime & deployment verification |

---

<div align="center">

<img src="./assets/logo.svg" alt="PasarGuard Logo" width="58" />

<br/>

[![Join Channel](https://img.shields.io/badge/OFFICIAL%20CHANNEL-@tuunnel__net-0EA5E9?style=for-the-badge&logo=telegram&logoColor=white)](https://t.me/tuunnel_net)

<sub>Built for speed, stealth, and full control • <b>PasarGuard Edge v4.2</b></sub>

</div>
