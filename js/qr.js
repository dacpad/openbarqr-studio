window.DacPadQR = (function () {
  'use strict';

  let activeQrPreset = 'url';
  let qrLogoImg = null;
  let lastQrSvgString = '';

  function hexToRgb(hex) {
    const num = parseInt(hex.replace('#', ''), 16);
    return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
  }

  function luminance(r, g, b) {
    const a = [r, g, b].map(v => {
      v /= 255;
      return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * a[0] + 0.7152 * a[1] + 0.0722 * a[2];
  }

  function contrastRatio(hex1, hex2) {
    const l1 = luminance(...hexToRgb(hex1));
    const l2 = luminance(...hexToRgb(hex2));
    return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
  }

  function buildQrCanvas(text, size, fg, bg, ecc, logoImage) {
    const qr = qrcode(0, ecc);
    qr.addData(text);
    qr.make();
    const count = qr.getModuleCount();
    const margin = 2;
    const totalModules = count + margin * 2;
    const cell = size / totalModules;

    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = fg;

    for (let r = 0; r < count; r++) {
      for (let c = 0; c < count; c++) {
        if (qr.isDark(r, c)) {
          ctx.fillRect(
            Math.floor((c + margin) * cell),
            Math.floor((r + margin) * cell),
            Math.ceil(cell),
            Math.ceil(cell)
          );
        }
      }
    }

    if (logoImage) {
      const logoSize = size * 0.22;
      const x = (size - logoSize) / 2;
      const y = (size - logoSize) / 2;
      ctx.fillStyle = bg;
      ctx.fillRect(x - 6, y - 6, logoSize + 12, logoSize + 12);
      ctx.drawImage(logoImage, x, y, logoSize, logoSize);
    }

    let rects = '';
    for (let r = 0; r < count; r++) {
      for (let c = 0; c < count; c++) {
        if (qr.isDark(r, c)) {
          rects += `<rect x="${c + margin}" y="${r + margin}" width="1" height="1" fill="${fg}"/>`;
        }
      }
    }
    const svgStr = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${totalModules} ${totalModules}" shape-rendering="crispEdges"><rect width="${totalModules}" height="${totalModules}" fill="${bg}"/>${rects}</svg>`;
    return { canvas, svgStr };
  }

  function getQrPayload() {
    if (activeQrPreset === 'url') {
      return { text: document.getElementById('qrUrlInput').value.trim() };
    }
    if (activeQrPreset === 'upi') {
      const pa = document.getElementById('upiIdInput').value.trim();
      if (!pa) return { text: '' };
      const pn = document.getElementById('upiNameInput').value.trim() || 'Merchant';
      const am = document.getElementById('upiAmountInput').value.trim();
      const tn = document.getElementById('upiNoteInput').value.trim();
      let uri = `upi://pay?pa=${encodeURIComponent(pa)}&pn=${encodeURIComponent(pn)}&cu=INR`;
      if (am && Number(am) > 0) uri += `&am=${encodeURIComponent(am)}`;
      if (tn) uri += `&tn=${encodeURIComponent(tn)}`;
      return { text: uri };
    }
    if (activeQrPreset === 'wifi') {
      const ssid = document.getElementById('wifiSsidInput').value.trim();
      if (!ssid) return { text: '' };
      const pass = document.getElementById('wifiPassInput').value;
      const enc = document.getElementById('wifiEncInput').value;
      return { text: `WIFI:T:${enc};S:${ssid};P:${pass};;` };
    }
    return { text: document.getElementById('qrTextInput').value.trim() };
  }

  function setQrButtonsEnabled(enabled) {
    ['downloadSingleQrPng', 'downloadSingleQrSvg', 'printSingleQrBtn'].forEach(id => {
      const btn = document.getElementById(id);
      if (btn) btn.disabled = !enabled;
    });
  }

  function renderSingleQr() {
    setQrButtonsEnabled(false);
    const { text: payload } = getQrPayload();
    const fg = document.getElementById('qrFgColor').value;
    const bg = document.getElementById('qrBgColor').value;
    const ecc = document.getElementById('qrEccSelect').value;
    const size = parseInt(document.getElementById('qrSizeSelect').value, 10) || 512;

    document.getElementById('qrFgHex').textContent = fg.toUpperCase();
    document.getElementById('qrBgHex').textContent = bg.toUpperCase();

    const ratio = contrastRatio(fg, bg);
    const badge = document.getElementById('scanabilityBadge');
    if (ratio >= 4.5) {
      badge.className = 'badge badge-mint';
      badge.textContent = `Contrast OK • ${ratio.toFixed(1)}:1`;
    } else {
      badge.className = 'badge badge-peach';
      badge.textContent = `Low Contrast • ${ratio.toFixed(1)}:1`;
    }

    const previewWrap = document.getElementById('singleQrPreview');
    const payloadEl = document.getElementById('singleQrPayloadText');
    previewWrap.innerHTML = '';

    if (!payload) {
      lastQrSvgString = '';
      previewWrap.innerHTML = '<div style="width:220px;height:220px;display:grid;place-items:center;padding:16px;color:var(--muted);font-weight:700;font-size:13.5px;">Type on the left to generate QR</div>';
      payloadEl.textContent = '';
      return;
    }

    try {
      const { canvas, svgStr } = buildQrCanvas(payload, size, fg, bg, ecc, qrLogoImg);
      canvas.style.width = '220px';
      canvas.style.height = '220px';
      previewWrap.appendChild(canvas);
      lastQrSvgString = svgStr;
      setQrButtonsEnabled(true);
      payloadEl.textContent = payload;
    } catch (err) {
      previewWrap.textContent = 'Text too long for selected ECC level.';
    }
  }

  function init() {
    const qrPresetChips = document.querySelectorAll('#qrPresetChips .chip');
    const presetPanels = {
      url: document.getElementById('qrPresetUrl'),
      upi: document.getElementById('qrPresetUpi'),
      wifi: document.getElementById('qrPresetWifi'),
      text: document.getElementById('qrPresetText')
    };

    qrPresetChips.forEach(chip => {
      chip.addEventListener('click', () => {
        qrPresetChips.forEach(c => c.classList.remove('active'));
        chip.classList.add('active');
        activeQrPreset = chip.dataset.preset;
        Object.keys(presetPanels).forEach(k => {
          presetPanels[k].style.display = k === activeQrPreset ? 'block' : 'none';
        });
        renderSingleQr();
      });
    });

    ['qrUrlInput', 'upiIdInput', 'upiNameInput', 'upiAmountInput', 'upiNoteInput',
     'wifiSsidInput', 'wifiPassInput', 'wifiEncInput', 'qrTextInput',
     'qrFgColor', 'qrBgColor', 'qrEccSelect', 'qrSizeSelect'].forEach(id => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener('input', renderSingleQr);
      el.addEventListener('change', renderSingleQr);
    });

    document.getElementById('qrLogoFile').addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;
      document.getElementById('qrLogoFileName').textContent = file.name;
      const reader = new FileReader();
      reader.onload = ev => {
        const img = new Image();
        img.onload = () => { qrLogoImg = img; renderSingleQr(); };
        img.src = ev.target.result;
      };
      reader.readAsDataURL(file);
    });

    document.getElementById('clearQrLogoBtn').addEventListener('click', () => {
      qrLogoImg = null;
      document.getElementById('qrLogoFile').value = '';
      document.getElementById('qrLogoFileName').textContent = 'PNG, JPG or SVG (Max 2MB)';
      renderSingleQr();
    });

    document.getElementById('downloadSingleQrPng').addEventListener('click', () => {
      const canvas = document.querySelector('#singleQrPreview canvas');
      if (!canvas) return;
      const a = document.createElement('a');
      a.download = `dacpad-qr-${Date.now()}.png`;
      a.href = canvas.toDataURL('image/png');
      a.click();
      window.DacPadUtils.showToast('PNG Downloaded');
    });

    document.getElementById('downloadSingleQrSvg').addEventListener('click', () => {
      if (!lastQrSvgString) return;
      const blob = new Blob([lastQrSvgString], { type: 'image/svg+xml' });
      const a = document.createElement('a');
      a.download = `dacpad-qr-${Date.now()}.svg`;
      a.href = URL.createObjectURL(blob);
      a.click();
      window.DacPadUtils.showToast('SVG Downloaded');
    });

    document.getElementById('printSingleQrBtn').addEventListener('click', () => window.print());
    renderSingleQr();
  }

  return { init, buildQrCanvas };
})();
