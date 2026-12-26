# Correos Size & Rate Calc (`es-correos-size`)

**Live App**: https://peterkuo.github.io/es-correos-size/ · **Public Directory**: https://peterkuo.github.io/webApps/

A 100% client-side, offline-capable calculator for **Correos (Spain)** domestic shipments (`ES` region only). Checks package dimensions (`L + W + H ≤ 210 cm` and `120 cm` side limit), volumetric weight (`L × W × H ÷ 6000` at `167 kg/m³`), normalized letter criteria (`≤ 23.5 × 12 × 0.5 cm`, `≤ 20 g`), and compares 2025–2026 retail PVP tariffs across **Carta Ordinaria**, **Carta Certificada**, **Paq Estándar**, and **Paq Premium**.

> **Disclaimer**: For local estimation reference only — not official legal, tax, financial, or postal advice. Covers 2025–2026 domestic Peninsula & Balearic retail office tariffs (IVA included). Canary Islands, Ceuta, Melilla, or online/contract rates may differ; verify at correos.es.

## Features

- **Instant 4-Service Comparison**: Evaluates **Carta Ordinaria**, **Carta Certificada**, **Paq Estándar**, and **Paq Premium** side-by-side for any dimensions and weight, highlighting cheaper compliant alternatives.
- **L+W+H ≤ 210 cm & Máximo Extra Check**: Verifies standard parcel limits (`L+W+H ≤ 210 cm`, max side `≤ 120 cm`), detects **Máximo Extra** (`210–270 cm` / `120–170 cm` with `+35%` surcharge), and checks **Carta** (`≤ 90 cm`, max side `≤ 60 cm`, `≤ 2 kg`) and **Normalizada** (`≤ 5 mm` thick, `≤ 20 g`) rules.
- **Volumetric Weight Gauge**: Automatically computes `(L × W × H) / 6000` for Paq shipments and shows when billed volumetric weight exceeds scale weight.
- **2025 & 2026 Schedule Toggle**: Switch between 2026 (default) and 2025 official Correos retail PVP schedules inside Help (`?`).
- **100% Local & Offline**: Preferences and inputs remain in browser `localStorage` on your device. Zero runtime CDN dependencies.
- **Languages**: Supports Spanish (`es`) and English (`en`) UI per `(A)`-class region-specific Beta rules (`ES`).

## Page views

On the official site, [GoatCounter](https://www.goatcounter.com/help/privacy) counts online page visits under the fixed path `/es-correos-size/`. The request uses a fixed title and a random cache buster. It excludes URL parameters, fragments, user input, and actions. Local previews, offline launches, and downloaded files skip counting.

## Updates and offline use

Browser tabs check for a new release each time you open or reload the page. An installed app keeps a separate copy. Use **? → Check for updates and install** in the installed app to upgrade it.

With the page focused, use `Ctrl+S`, `⌘S`, or **? → Download offline HTML** to save a standalone single-file copy (`offline.html`) that works offline without a server.

For iPhone and iPad, use Safari's Share menu and **Add to Home Screen**. For Android phones and tablets, open Chrome's menu and choose **Install** or **Add to Home screen**.

## Development

Use Node.js 22.15+ or 24+ and Git. Run from the project root:

```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```

## Author and license

I write under the pen name TaiOne, which sounds like Taiwan. If these little tools make your day a bit easier, I hope they'll bring Taiwan a little closer to your heart.

[MIT License](LICENSE) · [Handoff](docs/HANDOFF.md)
