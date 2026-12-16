<div align="center">

<img src="./assets/banner.svg" alt="PasarGuard Edge v6 Ultra — Serverless Dual-Bot Proxy Panel" width="100%" />

<br/><br/>

[![Telegram Channel](https://img.shields.io/badge/TELEGRAM-@tuunnel__net-0EA5E9?style=for-the-badge&logo=telegram&logoColor=white)](https://t.me/tuunnel_net)
[![Cloudflare Edge](https://img.shields.io/badge/RUNTIME-CLOUDFLARE%20EDGE%20%2B%20CRON-F38020?style=for-the-badge&logo=cloudflare&logoColor=white)](https://workers.cloudflare.com/)
[![Protocols](https://img.shields.io/badge/CORE-VLESS%20%7C%20TROJAN%20%7C%20SOCKS5%20%7C%20HTTP%20%7C%20WARP-6366F1?style=for-the-badge)](#features)
[![Dual Bot](https://img.shields.io/badge/BOTS-CHANNEL%20BOT%20%2B%20ALERT%20BOT-A855F7?style=for-the-badge)](#features)
[![Release](https://img.shields.io/badge/RELEASE-STABLE-10B981?style=for-the-badge)](#deploy)

<h1>PasarGuard Edge</h1>
<p><b>پنل مدیریت و تانل تمام‌عیار کلودفلر با موتور پروکسی خارجی، ربات کانال مستقل و ضد فیلترینگ — بدون نیاز به VPS</b></p>

<p>
  <a href="#features">⚡ امکانات این پنل</a> •
  <a href="#architecture">🛰️ معماری شبکه</a> •
  <a href="#deploy">🚀 راه‌اندازی ۲ دقیقه‌ای</a> •
  <a href="#endpoints">🔗 لینک‌های اشتراک</a>
</p>

</div>

---

<a id="architecture"></a>
## 🛰️ Architecture | معماری شبکه لبه

**PasarGuard Edge** یک هسته یکپارچه (`_worker.js`) روی شبکه جهانی کلودفلر است که علاوه بر تانل پرسرعت VLESS و Trojan، از **پروکسی‌های خارجی HTTP CONNECT، SOCKS5 و ProxyIP** با تشخیص خودکار پروتکل، پینگ و کشور پشتیبانی می‌کند و دو ربات تلگرام کاملاً مستقل (**ربات کانال زمان‌بندی‌شده** + **ربات هشدار ادمین**) را به‌صورت بومی اجرا می‌کند.

<div align="center">
  <img src="./assets/preview.svg" alt="PasarGuard Edge v6 Architecture" width="100%" />
</div>

---

<a id="features"></a>
## ⚡ Flagship Capabilities | امکانات کامل پاسارگارد اج

<table>
  <thead>
    <tr>
      <th width="26%">Module</th>
      <th width="37%">Capabilities</th>
      <th width="37%" align="right">توضیحات فارسی</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><b>🌐 External Proxy Engine</b></td>
      <td>Mandatory live test before save: auto-detects <b>SOCKS5</b>, <b>HTTP CONNECT</b> &amp; <b>ProxyIP</b>, measures ping, discovers Egress IP &amp; Country Flag, plus <b>20x Bulk Proxy Checker</b> &amp; per-proxy user manager.</td>
      <td align="right">مدیریت پروکسی خارجی با تست اتصال اجباری قبل از ذخیره، تشخیص خودکار <b>SOCKS5 / HTTP / ProxyIP</b>، استخراج پینگ، Egress IP و پرچم کشور + <b>تست و ورود گروهی ۲۰تایی</b> و مدیریت کاربران هر پروکسی</td>
    </tr>
    <tr>
      <td><b>📣 Dedicated Channel Bot</b></td>
      <td>Independent Bot Token (completely separate from Admin Alert Bot): auto-creates users on Cloudflare Cron, posts QR + custom HTML caption + Glass Inline Buttons to your channel, auto-replaces previous user, with rollback on failure.</td>
      <td align="right"><b>ربات اختصاصی کانال</b> با توکن کاملاً مجزا از ربات هشدار: ساخت و ارسال خودکار کانفیگ با QR و دکمه‌های شیشه‌ای روی Cron کلودفلر، حذف خودکار کاربر قبلی، انتخاب لوکیشن اختصاصی و پاکسازی در صورت خطای ارسال</td>
    </tr>
    <tr>
      <td><b>🔖 Suggest Resource Hub</b></td>
      <td>Built-in accordion directory of free proxy lists (<code>Free-Proxy-List</code>, <code>ProxyScrape</code>, <code>GeoNode</code>, <code>ProxyDB</code>, etc.), FOFA/Shodan/Censys/Hunter dorks, clients &amp; scanners.</td>
      <td align="right">بخش اختصاصی <b>منابع و پیشنهادها</b> شامل ۸ سایت برتر پروکسی رایگان، کوئری‌های آماده FOFA/Shodan/Censys/Hunter، کلاینت‌ها و اسکنرها</td>
    </tr>
    <tr>
      <td><b>🛰️ First-Run IP Scanner</b></td>
      <td>Launches strictly for fresh installs to scan, fetch, or paste Clean IPs &amp; inject them into configs with one click — stays out of the way for existing admins.</td>
      <td align="right">اسکنر اختصاصی آی‌پی تمیز فقط برای شروع اولیه؛ اسکن هیبریدی + دریافت آنلاین + استخراج خودکار خروجی <code>CloudflareSpeedTest</code></td>
    </tr>
    <tr>
      <td><b>🔗 Chain Proxy &amp; Routing</b></td>
      <td>Chain Cloudflare into any VLESS/Trojan/SOCKS5 for a 100% static IP + Iran/LAN bypass, AdBlock, Malware &amp; QUIC blocker, custom DoH DNS &amp; domain rules.</td>
      <td align="right">پروکسی زنجیره‌ای برای تثبیت آی‌پی ثابت (ترید و هوش مصنوعی) + دور زدن سایت‌های ایران، ضدتبلیغ، مسدودسازی QUIC و DNS امن</td>
    </tr>
    <tr>
      <td><b>⚡ 4-Tier Edge Connection Core + ECH</b></td>
      <td>Simultaneous <code>VLESS 0-RTT</code>, <code>Trojan</code> &amp; <code>Shadowsocks AEAD</code> engine with <code>Promise.any</code> proxy racing (SOCKS5/SOCKS4/HTTP), Cloudflare self-loop bypass, IATA regional relay fallback, binary DNS-over-HTTPS (port 53), TLS <code>ClientHello</code> SNI sniffer &amp; <code>ECH</code> support.</td>
      <td align="right">هسته اتصال ۴ لایه پیشرفته: پشتیبانی هم‌زمان <code>VLESS</code>، <code>Trojan</code> و <code>Shadowsocks AEAD</code>، رقابت موازی پروکسی‌ها (SOCKS5/SOCKS4/HTTP)، دور زدن Self-Loop کلودفلر، فالبک دیتاسنترهای IATA، تبدیل DNS به DoH، استخراج SNI از ClientHello و رمزنگاری <code>ECH</code></td>
    </tr>
    <tr>
      <td><b>🧩 External Config Aggregator &amp; REST API</b></td>
      <td>Merge external VPS configs (<code>VLESS / Reality / Hysteria2 / VMess / TUIC</code>) inside every user's <code>/sub</code> + generate <code>X-API-Key</code> for automated sales bots &amp; scripts.</td>
      <td align="right">ادغام خودکار کانفیگ‌های خارجی (مثل Reality و Hysteria2) داخل لینک ساب همه کاربران + کلید <code>X-API-Key</code> برای اتصال ربات فروش و اسکریپت</td>
    </tr>
    <tr>
      <td><b>⏱️ Auto Traffic Reset &amp; Quick Trial</b></td>
      <td>Per-user daily/weekly/monthly quota auto-reset via Cron, 1-click <b>Quick Trial</b> generator, <b>Clone User</b>, <b>Export CSV</b>, background <b>Proxy Auto-Heal</b> &amp; 90% quota / expiry Telegram alerts.</td>
      <td align="right">ریست خودکار حجم روزانه/هفتگی/ماهانه روی Cron، ساخت تست ۱روزه یک‌کلیک، کپی کاربر، خروجی CSV، تست خودکار پس‌زمینه پروکسی‌ها و هشدار ۹۰٪ حجم/انقضا در تلگرام</td>
    </tr>
    <tr>
      <td><b>🔥 1-Click Auto WARP, Speedtest &amp; URI Decoder</b></td>
      <td>Generates genuine X25519 keys &amp; registers real Cloudflare WARP accounts in 1 click (no wgcf!), Iran ISP Fragment presets (MCI, Irancell, TCI, Shatel), live Edge Speed/Jitter Test &amp; Config URI Decoder.</td>
      <td align="right">ساخت خودکار اکانت واقعی WARP با یک کلیک (بدون نیاز به wgcf!) + پریست ضد فیلترینگ اپراتورهای ایران + تست سرعت و جیتر زنده + آنالیزور کانفیگ</td>
    </tr>
    <tr>
      <td><b>🕵️ Stealth + Admin Alert Bot</b></td>
      <td>Hide <code>/login</code> behind a secret path with a realistic decoy or reverse-proxied website + separate Admin Alert Bot for live login, failed-auth &amp; user-creation alerts.</td>
      <td align="right">حالت مخفی‌سازی پنل با سایت پوششی و آدرس مخفی ورود + ربات هشدار ادمین مجزا برای گزارش لحظه‌ای ورودها و ساخت کاربران</td>
    </tr>
    <tr>
      <td><b>🎴 VIP Card &amp; Edge Toolkit</b></td>
      <td>Downloadable dark-gold <b>VIP QR Cards</b>, live Edge node diagnostics, multi-format subscription inspector, 1-click expired-user purge &amp; full JSON backup/restore.</td>
      <td align="right">تولید کارت VIP اشتراک با QR، عیب‌یابی نود کلودفلر، شبیه‌ساز زنده اشتراک، پاکسازی حساب‌های منقضی و بکاپ کامل JSON</td>
    </tr>
  </tbody>
</table>

---

<a id="deploy"></a>
## 🚀 Quick Deployment | آموزش راه‌اندازی

1. **Upload to GitHub:** Upload `_worker.js`, `wrangler.toml`, `package.json`, `README.md`, `.gitignore`, and `assets/` to the root of a **Private** repository.
2. **Deploy on Cloudflare:** Go to **Workers & Pages → Create → Continue with GitHub**, select your repo, pick a project name, and click **Deploy** (Cloudflare automatically activates the `*/15 * * * *` Cron Trigger from `wrangler.toml` for the Channel Bot).
3. **Bind KV Database *(Required)*:** In **Settings → Bindings → Add → KV Namespace**, set Variable name to exact uppercase `KV` and connect your namespace.
4. **Set Credentials:** In **Settings → Variables and Secrets**, add `ADMIN_USER` (default `admin`) and `ADMIN_PASS` (as **Secret**).

---

<a id="endpoints"></a>
## 🔗 Subscription & API Endpoints | لینک‌های اشتراک

| Endpoint | Output Format | Supported Clients |
| :--- | :--- | :--- |
| `/sub/<token>` | Smart Auto (Portal / Base64 / Clash) | Browsers, v2rayNG, v2rayN, Hiddify, Karing, Streisand |
| `/sub/<token>/v2ray` | Base64 VLESS + Trojan | v2rayNG, v2rayN, Shadowrocket, V2Box |
| `/sub/<token>/clash` | Clash Meta YAML (+ Routing & Chain) | Clash Verge Rev, Mihomo, Stash |
| `/sub/<token>/singbox` | Sing-box JSON (+ Routing & Chain) | Sing-box, Nekobox, Hiddify Next, Karing |
| `/sub/<token>/fragment` | Xray Anti-DPI Fragment JSON | Strict DPI networks (v2rayNG / v2rayN / Hiddify) |
| `/sub/<token>/warp` | AmneziaWG / WireGuard `.conf` | AmneziaWG, WireGuard, Hiddify |
| `/sub/<token>/json` | User Stats & Metadata JSON | Automation & Bots |
| `/health` | Worker Status JSON | Uptime Monitors |

---

<div align="center">

<img src="./assets/logo.svg" alt="PasarGuard Logo" width="56" />

<br/>

[![Join Channel](https://img.shields.io/badge/OFFICIAL%20CHANNEL-@tuunnel__net-0EA5E9?style=for-the-badge&logo=telegram&logoColor=white)](https://t.me/tuunnel_net)

<sub><b>PasarGuard Edge</b> — External Proxy Auto-Detect · Dual Telegram Bots · Zero VPS</sub>

</div>
