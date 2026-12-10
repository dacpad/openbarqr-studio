<div align="center">

<img src="icon.svg" alt="OpenBarQR Studio Logo" width="72" height="72" />

# OpenBarQR Studio

**100% Free, Open-Source & Client-Side QR Code, UPI Payment, 1D Barcode, Bulk Generator, and Private Browser Scanner.**

No sign-ups. No dynamic-QR paywalls. No server uploads.

<p>
  <a href="https://openbarqr.dacpad.in"><img src="https://img.shields.io/badge/Live_App-openbarqr.dacpad.in-FF6A13?style=for-the-badge" alt="Live Demo" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-CFF1DE?style=for-the-badge&labelColor=17171C" alt="MIT License" /></a>
  <a href="https://openbarqr.dacpad.in"><img src="https://img.shields.io/badge/PWA-Offline_Ready-E4DBFF?style=for-the-badge&labelColor=17171C" alt="PWA Ready" /></a>
  <a href="https://openbarqr.dacpad.in"><img src="https://img.shields.io/badge/Privacy-100%25_Client--Side-17171C?style=for-the-badge" alt="100% Client-Side" /></a>
</p>

[Open Studio](https://openbarqr.dacpad.in) · [Report Bug](https://github.com/dacpad/openbarqr-studio/issues) · [Request Feature](https://github.com/dacpad/openbarqr-studio/issues)

<br />

<img src="preview.png" alt="OpenBarQR Studio Preview" width="100%" />

</div>

---

## Why OpenBarQR Studio?

Most online QR and barcode generators trap users with 7–14 day "free trials," add watermarks, split 1D/2D tools across bloated pages, or upload your data to remote servers. **OpenBarQR Studio** puts everything into one fast, privacy-first web app that runs **100% inside your browser**.

| Feature | Typical QR Websites | OpenBarQR Studio |
| :--- | :---: | :---: |
| **Static Codes Never Expire** | Often locked behind trials | **100% Static & Forever Free** |
| **Sign-up / Login Required** | Yes (for SVG or Bulk) | **Never** |
| **Data Privacy** | Uploaded to server | **Stays on your device** |
| **1D Barcodes + QR + Scanner** | Separate tools | **All-in-One Studio** |
| **India UPI + vCard + Wi-Fi** | Usually paid / fragmented | **Built-in Presets** |
| **Offline PWA Support** | Rare | **Installable App (PWA)** |

---

## Key Features

### 1. Single QR Studio
- **Built-in Presets:** Website URL, **India UPI Payment** (`upi://pay`), Wi-Fi Login, and Plain Text.
- **Scanability & Contrast Meter:** Live WCAG-style contrast ratio check (`Contrast OK` vs `Low Contrast`) so printed codes never fail to scan.
- **Custom Branding:** Foreground/background colors, Error Correction (`L`, `M`, `Q`, `H`), and optional center logo upload.
- **High-Res Export:** Download as **PNG** (`320px`, `512px`, `1024px`), **Vector SVG**, or **Print Sheet**.

### 2. Single Barcode Studio
- **Multi-Format 1D Support:** `CODE 128`, `EAN-13`, `UPC-A`, `CODE 39`, and `ITF-14`.
- **Saved Print Sheet:** Save multiple barcodes locally in `localStorage` and print them together on a clean A4 sheet.
- **Instant Export:** Download individual barcodes in crisp PNG or SVG.

### 3. Bulk Studio
- **Unified Format Dropdown:** Generate bulk 1D Barcodes or 2D QR Codes from one interface.
- **3 Ways to Input Data:** Paste line-by-line, import `.csv` / `.txt` files, or use the **Auto-Generate Numbered Series** (`SKU-001` to `SKU-200`).
- **One-Click Export:** Download all generated codes in a `.zip` archive or print an A4 label grid.

### 4. Private Browser Scanner (Camera + Image)
- **Live Webcam & File Decode:** Scan QR codes and 1D barcodes directly via camera, file upload, **drag & drop**, or **`Ctrl+V` screenshot paste**.
- **Multi-Engine Local Decoding:** Powered by `jsQR`, `@zxing/library`, and the browser's native `BarcodeDetector`.
- **Transparent URL Preview:** Displays raw decoded URLs before opening and flags factual technical risks (unencrypted `http://`, direct IP addresses, `@` redirect tricks, punycode `xn--`, executable downloads, and URL shorteners).

---

## Tech Stack

Zero build tools, zero backend, pure HTML/CSS/Vanilla JS:

- **[qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator)** — Static QR code generation
- **[JsBarcode](https://github.com/lindell/JsBarcode)** — 1D barcode generation
- **[JSZip](https://stuk.github.io/jszip/)** — Client-side ZIP archive export
- **[jsQR](https://github.com/cozmo/jsQR)** & **[@zxing/library](https://github.com/zxing-js/library)** — Local QR & 1D barcode decoding

---

## Project Structure

```text
openbarqr-studio/
├── index.html            # Main entry point, SEO metadata & layout
├── manifest.webmanifest  # PWA manifest for standalone install
├── sw.js                 # Service worker for offline caching
├── icon.svg              # App & PWA vector icon
├── preview.png           # OpenGraph & README preview banner
├── robots.txt            # Search crawler rules
├── sitemap.xml           # Sitemap for search indexing
├── css/
│   ├── tokens.css        # Neo-Brutalist color, shadow & font tokens
│   └── styles.css        # Component styles, responsive grid & print rules
└── js/
    ├── storage.js        # localStorage, toast, clipboard, confirm modal & UI helpers
    ├── qr.js             # Single QR studio (URL, UPI, Wi-Fi, vCard, Text, Logo)
    ├── barcode.js        # Single Barcode studio & saved A4 sheet
    ├── bulk.js           # Bulk generator (CSV/TXT import, serials, ZIP & print)
    ├── scanner.js        # Webcam, drag-drop, Ctrl+V & technical URL flags
    └── app.js            # Navigation, typography polish & PWA registration
```

---

## Run Locally

No `npm install` or bundler needed:

```bash
git clone [https://github.com/dacpad/openbarqr-studio.git](https://github.com/dacpad/openbarqr-studio.git)
cd openbarqr-studio
```

Open with **VS Code Live Server** or run any static server:

```bash
python3 -m http.server 5500
```

Then visit `http://localhost:5500`.

---

## Contributing

Contributions, bug reports, and feature ideas are welcome! Feel free to open an issue or submit a pull request.

## License

This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for details.

---

<div align="center">

Built by **[DacPad](https://dacpad.in)** · If this tool helped you, consider giving it a ⭐ on GitHub!

</div>