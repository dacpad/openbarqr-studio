# OpenBarQR Studio

**100% Free, Open-Source & Client-Side QR Code, UPI Payment, 1D Barcode, Bulk Generator, and Private Browser Scanner.**

🌐 **Live:** [openbarqr.dacpad.in](https://openbarqr.dacpad.in)  
📦 **Repo:** [github.com/dacpad/free-bulk-barcode-qr-generator](https://github.com/dacpad/free-bulk-barcode-qr-generator)

---

## Why OpenBarQR Studio?

Most online QR and barcode tools lock codes behind dynamic-QR trials, add watermarks, split 1D/2D tools across separate sites, or upload your data to remote servers. **OpenBarQR Studio** runs 100% inside your browser with zero sign-up, zero tracking, and static codes that never expire.

---

## Features

### 1. Single QR Studio
- **Presets:** Website URL, India UPI Payment (`upi://pay`), Wi-Fi Login, Contact (`vCard 3.0`), and Plain Text.
- **Customization:** Foreground & background color pickers with a live **Scanability Contrast Meter**, Error Correction levels (`L`, `M`, `Q`, `H`), and optional center brand logo.
- **Export:** High-res PNG (`320px`, `512px`, `1024px`), crisp Vector SVG, and Print Sheet.

### 2. Single Barcode Studio
- **Formats:** `CODE 128`, `EAN-13`, `UPC-A`, `CODE 39`, and `ITF-14`.
- **Saved Sheet:** Save barcodes locally in `localStorage` and print them together on an A4 sheet.
- **Export:** PNG & SVG downloads for individual barcodes.

### 3. Bulk Studio
- **All Formats in One Dropdown:** Generate bulk 1D Barcodes (`CODE 128`, `EAN-13`, `CODE 39`, `ITF-14`) or 2D QR Codes.
- **Fast Input:** Paste lists, import `.csv` / `.txt` files, or auto-generate numbered serial ranges (e.g., `SKU-001` to `SKU-200`).
- **Export:** Download all generated codes in a single `.zip` archive or print an A4 label sheet.

### 4. Private Browser Scanner
- **Webcam & Image Upload:** Decode QR codes and 1D barcodes directly in your browser without uploading images to any server.
- **Multi-Engine Local Decoding:** Uses `jsQR`, `@zxing/library`, and the browser's `BarcodeDetector` API.
- **Transparent URL Preview:** Displays decoded text/links before opening and highlights factual technical flags (e.g., unencrypted `http://`, direct IP addresses, `@` redirect tricks, punycode `xn--`, executable downloads, and URL shorteners).

---

## Tech Stack

Zero build tools, zero backend, pure HTML/CSS/Vanilla JS:

- [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator) — QR generation
- [JsBarcode](https://github.com/lindell/JsBarcode) — 1D barcode generation
- [JSZip](https://stuk.github.io/jszip/) — Client-side ZIP packaging
- [jsQR](https://github.com/cozmo/jsQR) + [@zxing/library](https://github.com/zxing-js/library) — Client-side QR & barcode decoding

---

## Project Structure

```text
openbarqr-studio/
├── index.html          # Main entry point & semantic layout
├── README.md           # Project documentation
├── css/
│   ├── tokens.css      # Design tokens (colors, shadows, typography)
│   └── styles.css      # Component styles, dropzones, scanner & print rules
└── js/
    ├── storage.js      # Safe localStorage, toast, clipboard, custom select & accordion helpers
    ├── qr.js           # Single QR studio (URL, UPI, Wi-Fi, vCard, Text, Logo, Contrast meter)
    ├── barcode.js      # Single Barcode studio & saved print sheet
    ├── bulk.js         # Bulk studio (CSV/TXT import, serial generator, ZIP & A4 print)
    ├── scanner.js      # Client-side webcam & image decoder + technical URL flags
    └── app.js          # Navigation & module initialization