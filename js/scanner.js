window.DacPadScanner = (function () {
  'use strict';

  let camStream = null;
  let scanRaf = null;

  function stopCamera() {
    if (scanRaf) cancelAnimationFrame(scanRaf);
    scanRaf = null;
    if (camStream) {
      camStream.getTracks().forEach(t => t.stop());
      camStream = null;
    }
    const video = document.getElementById('scanVideo');
    const ph = document.getElementById('scanPlaceholder');
    if (video) video.style.display = 'none';
    if (ph) ph.style.display = 'block';
  }

  function init() {
    const { showToast, copyText } = window.DacPadUtils;
    const video = document.getElementById('scanVideo');
    const scanCanvas = document.getElementById('scanCanvas');
    const scanCtx = scanCanvas.getContext('2d', { willReadFrequently: true });

    function getTechnicalFlags(raw) {
      const val = raw.trim();
      if (/^upi:\/\//i.test(val)) {
        return { isLink: true, url: val, level: 'neutral', flags: [] };
      }

      const match = val.match(/https?:\/\/[^\s]+/i);
      if (!match) {
        return { isLink: false, url: '', level: 'neutral', flags: [] };
      }

      const urlStr = match[0];
      const flags = [];
      let highRisk = false;

      try {
        const u = new URL(urlStr);
        const host = u.hostname.toLowerCase();

        if (u.protocol === 'http:') {
          flags.push('Not HTTPS (Unencrypted)');
        }
        if (/^\d{1,3}(\.\d{1,3}){3}$/.test(host) || host.includes(':')) {
          flags.push('Direct IP Address');
          highRisk = true;
        }
        if (urlStr.includes('@')) {
          flags.push('@ Redirect Trick');
          highRisk = true;
        }
        if (host.includes('xn--')) {
          flags.push('Punycode Lookalike Domain');
          highRisk = true;
        }
        if (/\.(apk|exe|bat|cmd|msi|scr|dmg)(\?|#|$)/i.test(u.pathname)) {
          flags.push('Executable / App Download');
          highRisk = true;
        }
        if (/^(bit\.ly|tinyurl\.com|t\.co|goo\.gl|ow\.ly|cutt\.ly|rb\.gy|is\.gd|shorturl\.at)$/i.test(host)) {
          flags.push('Shortened URL (Hidden Destination)');
        }

        const level = highRisk || flags.length >= 2 ? 'danger' : flags.length === 1 ? 'caution' : 'neutral';
        return { isLink: true, url: urlStr, level, flags };
      } catch (e) {
        return { isLink: true, url: urlStr, level: 'caution', flags: ['Malformed URL'] };
      }
    }

    function showDecodedResult(text, typeLabel) {
      const box = document.getElementById('scanResultBox');
      const cardTitle = document.getElementById('scanCardTitle');
      const typeEl = document.getElementById('scanResultType');
      const textEl = document.getElementById('scanResultText');
      const disclaimer = document.getElementById('scanDisclaimer');
      const link = document.getElementById('openScanLink');

      document.getElementById('scanResultEmpty').style.display = 'none';
      box.style.display = 'block';
      box.classList.remove('is-caution', 'is-danger');
      textEl.textContent = text;

      const info = getTechnicalFlags(text);

      if (info.level === 'danger') {
        box.classList.add('is-danger');
        cardTitle.innerHTML = '&#9940; Technical Risk Detected';
        cardTitle.style.color = '#DC2626';
        typeEl.style.color = '#991B1B';
        typeEl.textContent = `${typeLabel} • ${info.flags.join(', ')}`;
        disclaimer.textContent = 'Multiple or high-risk URL flags found. Verify carefully before opening.';
      } else if (info.level === 'caution') {
        box.classList.add('is-caution');
        cardTitle.innerHTML = '&#9888;&#65039; Verify Link Before Opening';
        cardTitle.style.color = '#B45309';
        typeEl.style.color = '#92400E';
        typeEl.textContent = `${typeLabel} • ${info.flags.join(', ')}`;
        disclaimer.textContent = 'Technical flag detected. Check the exact domain before opening.';
      } else {
        cardTitle.textContent = 'Decoded Result';
        cardTitle.style.color = '';
        typeEl.style.color = 'var(--body)';
        typeEl.textContent = `${typeLabel} • ${info.isLink ? 'LINK / URI' : 'PLAIN TEXT'}`;
        disclaimer.textContent = info.isLink
          ? 'Preview only — verify the domain yourself before opening.'
          : 'Decoded locally in your browser.';
      }

      if (info.isLink) {
        link.href = info.url;
        link.textContent = info.level === 'neutral' ? 'Open Link' : 'Open Anyway';
        link.style.display = 'inline-flex';
      } else {
        link.style.display = 'none';
      }
    }

    async function decodeImageSource(source, w, h) {
      const maxDim = 900;
      const scale = Math.min(1, maxDim / Math.max(w, h));
      const dw = Math.round(w * scale);
      const dh = Math.round(h * scale);
      const pad = 24;

      scanCanvas.width = dw + pad * 2;
      scanCanvas.height = dh + pad * 2;
      scanCtx.fillStyle = '#FFFFFF';
      scanCtx.fillRect(0, 0, scanCanvas.width, scanCanvas.height);
      scanCtx.drawImage(source, pad, pad, dw, dh);

      const imgData = scanCtx.getImageData(0, 0, scanCanvas.width, scanCanvas.height);
      if (window.jsQR) {
        const qr = jsQR(imgData.data, scanCanvas.width, scanCanvas.height, { inversionAttempts: 'attemptBoth' });
        if (qr && qr.data) return { text: qr.data, type: 'QR CODE' };
      }

      if (window.ZXing && source instanceof HTMLImageElement) {
        try {
          const reader = new ZXing.BrowserMultiFormatReader();
          const result = await reader.decodeFromImageElement(source);
          if (result && result.text) return { text: result.text, type: 'BARCODE / QR' };
        } catch (e) {}
      }

      if ('BarcodeDetector' in window) {
        try {
          const detector = new BarcodeDetector();
          const codes = await detector.detect(scanCanvas);
          if (codes.length > 0) return { text: codes[0].rawValue, type: codes[0].format.toUpperCase() };
        } catch (e) {}
      }
      return null;
    }

    function scanLoop() {
      if (!camStream) return;
      if (video.readyState === video.HAVE_ENOUGH_DATA) {
        decodeImageSource(video, video.videoWidth, video.videoHeight).then(res => {
          if (res) {
            showDecodedResult(res.text, res.type);
            showToast('Code Scanned!');
            stopCamera();
          }
        });
      }
      scanRaf = requestAnimationFrame(scanLoop);
    }

    document.getElementById('startCamBtn').addEventListener('click', async () => {
      try {
        camStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
        video.srcObject = camStream;
        await video.play();
        video.style.display = 'block';
        document.getElementById('scanPlaceholder').style.display = 'none';
        scanLoop();
      } catch (err) {
        showToast('Camera blocked or unavailable — use Image Upload');
      }
    });

    document.getElementById('stopCamBtn').addEventListener('click', stopCamera);

    function decodeImageFile(file) {
      if (!file || !file.type.startsWith('image/')) return;
      document.getElementById('scanImageFileName').textContent = file.name || 'Pasted image';
      const reader = new FileReader();
      reader.onload = ev => {
        const img = new Image();
        img.onload = async () => {
          const res = await decodeImageSource(img, img.width, img.height);
          if (res) {
            showDecodedResult(res.text, res.type);
            showToast('Decoded!');
          } else {
            showToast('No QR or Barcode detected in image');
          }
        };
        img.src = ev.target.result;
      };
      reader.readAsDataURL(file);
    }

    document.getElementById('scanImageInput').addEventListener('change', (e) => {
      decodeImageFile(e.target.files[0]);
    });

    const scanDropzone = document.getElementById('scanDropzone');
    if (scanDropzone) {
      ['dragenter', 'dragover'].forEach(evt => {
        scanDropzone.addEventListener(evt, (e) => {
          e.preventDefault();
          scanDropzone.classList.add('is-dragover');
        });
      });
      ['dragleave', 'drop'].forEach(evt => {
        scanDropzone.addEventListener(evt, (e) => {
          e.preventDefault();
          scanDropzone.classList.remove('is-dragover');
        });
      });
      scanDropzone.addEventListener('drop', (e) => {
        const file = e.dataTransfer && e.dataTransfer.files[0];
        decodeImageFile(file);
      });
    }

    document.addEventListener('paste', (e) => {
      const scannerView = document.getElementById('view-scanner');
      if (!scannerView || !scannerView.classList.contains('active')) return;
      const items = (e.clipboardData && e.clipboardData.items) || [];
      for (const item of items) {
        if (item.type.startsWith('image/')) {
          decodeImageFile(item.getAsFile());
          break;
        }
      }
    });

    document.getElementById('copyScanBtn').addEventListener('click', () => {
      const txt = document.getElementById('scanResultText').textContent;
      if (txt) copyText(txt);
    });
  }

  return { init, stopCamera };
})();
